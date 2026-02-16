"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createReseller,
  fetchReseller,
  checkResellerRequest,
  fetchAllResellerCatalogs,
  shareCatalog,
  deleteCatalog,
  fetchResellerCatalog,
} from "./reseller-api";
import { CreateResellerRequest } from "./reseller-schema";
import {
  TFetchCatalogQuery,
  TFetchCatalogResponse,
} from "./reseller-catalog-schema";

export const resellerKeys = {
  all: ["reseller"] as const,
  lists: () => [...resellerKeys.all, "list"] as const,
  list: (params: any) => [...resellerKeys.lists(), params] as const,
  details: () => [...resellerKeys.all, "detail"] as const,
  detail: (id: string) => [...resellerKeys.details(), id] as const,
  check: (id: string) => [...resellerKeys.all, "check", id] as const,
  catalogs: () => [...resellerKeys.all, "catalogs"] as const,
  catalog: (id: string, params: any) =>
    [...resellerKeys.catalogs(), id, params] as const,
};

// ---- helper: pilih semua query katalog milik reseller tertentu ----
const catalogsOf = (resellerUuid: string) => ({
  predicate: (q: any) => {
    const k = q.queryKey as unknown as unknown[];
    return (
      Array.isArray(k) &&
      k[0] === "reseller" &&
      k[1] === "catalogs" &&
      k[2] === resellerUuid
    );
  },
});

export function useReseller(userUuid: string) {
  return useQuery({
    queryKey: resellerKeys.detail(userUuid),
    queryFn: () => fetchReseller(userUuid),
    enabled: !!userUuid,
  });
}

export function useResellerUUID(userUuid: string | undefined) {
  const { data: resellerData } = useReseller(userUuid || "");
  return resellerData?.uuid ?? null;
}

export function useCheckResellerRequest(userUuid: string) {
  return useQuery({
    queryKey: resellerKeys.check(userUuid),
    queryFn: () => checkResellerRequest(userUuid),
    enabled: !!userUuid,
  });
}

export function useCreateReseller() {
  const queryClient = useQueryClient();

  return useMutation<string, Error, CreateResellerRequest>({
    mutationFn: createReseller,
    onSuccess: (data, variables) => {
      toast.success(data);
      queryClient.invalidateQueries({
        queryKey: resellerKeys.detail(variables.user_id),
      });
      queryClient.invalidateQueries({
        queryKey: resellerKeys.check(variables.user_id),
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useFetchAllResellerCatalogs(
  resellerUuid: string,
  params: { page?: number; limit?: number } = {}
) {
  return useInfiniteQuery({
    queryKey: resellerKeys.catalog(resellerUuid, params),
    queryFn: ({ pageParam = 1 }) =>
      fetchAllResellerCatalogs(resellerUuid, { ...params, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
  });
}

export const useFetchResellerCatalog = (query: TFetchCatalogQuery) => {
  return useInfiniteQuery<
    TFetchCatalogResponse,
    Error,
    TFetchCatalogResponse,
    ReturnType<typeof resellerKeys.catalog>,
    string
  >({
    queryKey: resellerKeys.catalog(query.reseller_uuid, query),
    queryFn: ({ pageParam = "1" }) =>
      fetchResellerCatalog({ ...query, page: pageParam }),
    enabled: !!query.reseller_uuid,
    initialPageParam: "1",
    getNextPageParam: (lastPage, allPages) => {
      const lp: any = lastPage as any;

      // Jika response berbentuk array, lanjut selama masih ada item
      if (Array.isArray(lp)) {
        return lp.length ? String(allPages.length + 1) : undefined;
      }

      // Jika ada pola { hasMore, page }
      if (typeof lp?.hasMore === "boolean") {
        if (!lp.hasMore) return undefined;
        if (typeof lp.page === "number") return String(lp.page + 1);
        if (typeof lp.page === "string") return String(Number(lp.page) + 1);
        return String(allPages.length + 1);
      }

      // Fallback umum
      return String(allPages.length + 1);
    },
  });
};

export function useShareCatalog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: {
      resellerUuid: string;
      sku: string;
      storeId: string;
    }) =>
      shareCatalog(variables.resellerUuid, variables.sku, variables.storeId),
    onSuccess: (_res, vars) => {
      toast.success("Successfully shared to catalog");
      queryClient.invalidateQueries(catalogsOf(vars.resellerUuid));
    },
  });
}

// ---- helper: buang item dgn SKU dari berbagai bentuk response (array / {items} / {data} / infinite) ----
// const removeBySku = (data: any, sku: string): any => {
//   const notSku = (it: any) => it?.product_sku !== sku && it?.sku !== sku && it?.id !== sku;

//   if (!data) return data;

//   // infinite query shape
//   if (data.pages && Array.isArray(data.pages)) {
//     return { ...data, pages: data.pages.map((p: any) => removeBySku(p, sku)) };
//   }

//   // array of items
//   if (Array.isArray(data)) return data.filter(notSku);

//   // common container shapes
//   if (typeof data === "object") {
//     const out: any = { ...data };
//     if (Array.isArray(out.items)) out.items = out.items.filter(notSku);
//     if (Array.isArray(out.data)) out.data = out.data.filter(notSku);
//     if (Array.isArray(out.rows)) out.rows = out.rows.filter(notSku);
//     if (Array.isArray(out.records)) out.records = out.records.filter(notSku);
//     if (out.result) out.result = removeBySku(out.result, sku);
//     if (out.list) out.list = removeBySku(out.list, sku);
//     return out;
//   }

//   return data;
// };

// ---- DELETE: optimistic + hard refetch endpoint fetch-all ----
type DeleteVars = { reseller_uuid: string; store_id: string; sku: string };

export function useDeleteCatalog(limitAfterDelete = 5) {
  const qc = useQueryClient();

  // helper: filter item by SKU dari berbagai bentuk data
  const removeBySku = (data: any, sku: string): any => {
    const notSku = (it: any) =>
      it?.product_sku !== sku && it?.sku !== sku && it?.id !== sku;

    if (!data) return data;

    if (data.pages && Array.isArray(data.pages)) {
      return {
        ...data,
        pages: data.pages.map((p: any) => removeBySku(p, sku)),
      };
    }
    if (Array.isArray(data)) return data.filter(notSku);

    if (typeof data === "object") {
      const out: any = { ...data };
      if (Array.isArray(out.items)) out.items = out.items.filter(notSku);
      if (Array.isArray(out.data)) out.data = out.data.filter(notSku);
      return out;
    }
    return data;
  };

  const catalogsOf = (resellerUuid: string) => ({
    predicate: (q: any) => {
      const k = q.queryKey as unknown as unknown[];
      return (
        Array.isArray(k) &&
        k[0] === "reseller" &&
        k[1] === "catalogs" &&
        k[2] === resellerUuid
      );
    },
  });

  return useMutation({
    mutationFn: (vars: DeleteVars) => deleteCatalog(vars),

    // 1) Optimistic remove
    onMutate: async (vars) => {
      const pred = catalogsOf(vars.reseller_uuid).predicate;
      await qc.cancelQueries({ predicate: pred });

      const snapshots = qc.getQueriesData({ predicate: pred });
      qc.setQueriesData({ predicate: pred }, (old: any) =>
        removeBySku(old, vars.sku)
      );

      return { snapshots, pred };
    },

    // 2) Rollback kalau gagal
    onError: (_e, _vars, ctx) => {
      ctx?.snapshots?.forEach(([key, data]: any) => qc.setQueryData(key, data));
      toast.error("Gagal menghapus item.");
    },

    // 3) Hard refetch endpoint + tulis ke cache
    onSuccess: async (_res, vars, ctx) => {
      try {
        // PANGGIL ULANG API seperti yang kamu mau:
        const fresh = await fetchAllResellerCatalogs(vars.reseller_uuid, {
          page: 1,
          limit: limitAfterDelete,
        });

        // Key LIST yang dipakai useInfiniteQuery kamu ketika fetch-all (samakan paramnya!)
        const listKey = resellerKeys.catalog(vars.reseller_uuid, {
          limit: limitAfterDelete,
        });

        // Tulis hasil ke cache useInfiniteQuery (1 halaman pertama)
        qc.setQueryData(listKey, {
          pages: [fresh],
          pageParams: [1],
        });

        // Selain itu, kalau ada variasi key lain (mis. filter berbeda), refetch semuanya
        await qc.refetchQueries({
          predicate: ctx?.pred ?? catalogsOf(vars.reseller_uuid).predicate,
        });

        toast.success("Item dihapus.");
      } catch {
        // Kalau refetch manual gagal, minimal invalidate semua
        await qc.invalidateQueries({
          predicate: ctx?.pred ?? catalogsOf(vars.reseller_uuid).predicate,
        });
      }
    },
  });
}
