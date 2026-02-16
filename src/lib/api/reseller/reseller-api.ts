import { atriaApiClient } from "../atria-api-client";
import {
  ResellerData,
  CreateResellerRequest,
  ResellerRequestStatus,
  PaginationParams,
  PaginatedData,
} from "./reseller-schema";
import {
  TFetchCatalogQuery,
  TFetchCatalogResponse,
} from "./reseller-catalog-schema";
import {
  commissionTransactionResponseSchema,
  payoutHistoryResponseSchema,
  walletBalanceResponseSchema,
  CommissionTransactionItem,
  PayoutItem,
  PayoutRequest,
  WalletBalance,
} from "./reseller-transaction-schema";

/**
 * Fetch reseller data by user UUID
 */
export async function fetchReseller(
  userUuid: string
): Promise<ResellerData | null> {
  try {
    const response = (await atriaApiClient.web
      .get(`reseller/fetch-reseller?user_uuid=${userUuid}`)
      .json()) as { data: ResellerData };

    return response.data;
  } catch {
    // If reseller not found (400 error), return null
    return null;
  }
}

/**
 * Create a new reseller request
 */
export async function createReseller(
  payload: CreateResellerRequest
): Promise<string> {
  const response = (await atriaApiClient.web
    .post("reseller/create-reseller", {
      json: payload,
    })
    .json()) as { message: string };

  return (
    response.message ||
    "Permintaan menjadi reseller berhasil dikirim. Mohon tunggu review Admin."
  );
}

/**
 * Check if user has already requested to become a reseller
 */
export async function checkResellerRequest(
  userUuid: string
): Promise<ResellerRequestStatus> {
  try {
    const response = (await atriaApiClient.web
      .get("reseller/is-register", {
        searchParams: { user_uuid: userUuid },
      })
      .json()) as any;

    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function checkResellerStatus(
  userUuid: string
): Promise<ResellerRequestStatus> {
  const res = await atriaApiClient.web
    .get("reseller/is-register", { searchParams: { user_uuid: userUuid } })
    .json<any>();

  // res.data bentuknya: { status: "found" | "already" | "not_yet", message: string, data?: {...} }
  const p = res?.data;
  if (!p || !p.status) throw new Error("Invalid reseller/is-register response");

  if (p.status === "found") {
    return { status: "found", message: p.message, data: p.data };
  }
  if (p.status === "already") {
    return { status: "already", message: p.message };
  }
  return { status: "not_yet", message: p.message };
}
/**
 * Fetch reseller catalog with pagination
 */
export async function fetchAllResellerCatalogs(
  resellerUuid: string,
  params: PaginationParams = {}
): Promise<PaginatedData<TFetchCatalogResponse[0]>> {
  const { page = 1, limit = 10 } = params;

  const response = (await atriaApiClient.web
    .get("reseller/catalog/fetch-all", {
      searchParams: {
        reseller_uuid: resellerUuid,
        page: page.toString(),
        limit: limit.toString(),
      },
    })
    .json()) as {
    data: { catalog: TFetchCatalogResponse };
    total: number;
  };

  const catalog = response.data.catalog;

  return {
    data: catalog,
    total: response.total,
    page,
    limit,
    hasMore: catalog.length === limit,
  };
}

export async function fetchResellerCatalog(
  query: TFetchCatalogQuery
): Promise<TFetchCatalogResponse> {
  const response = (await atriaApiClient.web
    .get("reseller/catalog/fetch-all", {
      searchParams: {
        ...query,
      },
    })
    .json()) as { data?: { catalog?: TFetchCatalogResponse } };

  return response?.data?.catalog ?? [];
}

/**
 * Share a product to catalog
 */
export async function shareCatalog(
  resellerUuid: string,
  sku: string,
  storeId: string
): Promise<string> {
  const response = (await atriaApiClient.web
    .post("reseller/catalog/create", {
      json: {
        reseller_uuid: resellerUuid,
        sku,
        store_id: storeId,
      },
    })
    .json()) as {
    message: string;
    data: { url: string };
  };
  const originalUrl = response.data.url;

  const params = new URLSearchParams(originalUrl);

  const skuParam = params.get("sku");
  const storeIdParam = params.get("storeId");
  const resellerIdParam = params.get("resellerId");

  const finalUrl = `${process.env.NEXT_PUBLIC_ATRIA_FRONTEND_URL}/products/p/${storeIdParam}/${skuParam}?reseller_uuid=${resellerIdParam}`;

  return finalUrl;
}

/**
 * Delete catalog item
 */
export async function deleteCatalog(payload: {
  reseller_uuid: string;
  store_id: string;
  sku: string;
}): Promise<void> {
  await atriaApiClient.web.delete("reseller/catalog/delete", {
    searchParams: payload,
  });
}

/**
 * Fetch wallet balance
 */
export async function fetchWalletBalance(
  resellerUuid: string
): Promise<WalletBalance> {
  const response = await atriaApiClient.web
    .get("reseller/wallet/balance", {
      searchParams: { reseller_uuid: resellerUuid },
    })
    .json();

  const validatedData = walletBalanceResponseSchema.parse(response);
  return validatedData.data;
}

/**
 * Fetch commission transactions with pagination
 */
export async function fetchCommissionTransactions(
  resellerUuid: string,
  params: PaginationParams = {}
): Promise<PaginatedData<CommissionTransactionItem>> {
  const { page = 1, limit = 30 } = params;

  const response = await atriaApiClient.web
    .get("reseller/fetch-all-transaction", {
      searchParams: {
        reseller_uuid: resellerUuid,
        page: page.toString(),
        limit: limit.toString(),
      },
    })
    .json();

  const validatedData = commissionTransactionResponseSchema.parse(response);

  return {
    data: validatedData.data.transaction,
    total: validatedData.total,
    page: validatedData.page,
    limit: validatedData.limit,
    hasMore: validatedData.length === validatedData.limit,
  };
}

/**
 * Fetch payout history with pagination
 */
// utils kecil
const toTime = (s?: string | null) => {
  if (!s) return 0;
  const t = new Date(s).getTime();
  return Number.isFinite(t) ? t : 0;
};

type PayoutItemWithLast = PayoutItem & { lastActivityAt: string | null };

export async function fetchPayoutHistory(
  resellerUuid: string,
  params: PaginationParams = {}
): Promise<PaginatedData<PayoutItemWithLast>> {
  const { page = 1, limit = 10 } = params;

  const response = await atriaApiClient.web
    .get("reseller/payout/fetch", {
      searchParams: {
        reseller_uuid: resellerUuid,
        page: String(page),
        limit: String(limit),
        sort_by: "mwr_created_date",
        sort_dir: "desc",
      },
    })
    .json();

  const validated = payoutHistoryResponseSchema.parse(response);

  const rawItems: any[] = validated?.data?.transaction ?? [];

  const items: PayoutItemWithLast[] = rawItems
    .map((it) => ({
      ...it,
      lastActivityAt:
        it.mwr_updated_date ??
        it.updated_at ??
        it.updatedAt ??
        it.mwr_created_date ??
        it.created_at ??
        it.createdAt ??
        null,
    }))
    .sort((a, b) => toTime(b.lastActivityAt) - toTime(a.lastActivityAt));

  // BE tidak kirim total -> gunakan perkiraan agar infinite scroll tetap jalan
  const hasMore = items.length === limit;
  const computedTotal = (page - 1) * limit + items.length;

  return {
    data: items,
    total: computedTotal, // <- supaya sesuai tipe PaginatedData<number>
    page,
    limit,
    hasMore, // <- penentu next page
  };
}

/**
 * Request payout
 */
// asumsi atriaApiClient.web adalah ky instance
export async function requestPayout(payload: PayoutRequest): Promise<string> {
  try {
    // 1) panggil tanpa .json() supaya kita kontrol parsing sendiri
    const res = await atriaApiClient.web.post("reseller/payout/create", {
      json: payload,
    });

    // 2) baca raw body
    const text = await res.text();

    // 3) kalau gagal tapi throwHttpErrors=false, handle sendiri (jaga-jaga)
    if (!res.ok) {
      const msg = text?.trim() || `{"error":"HTTP ${res.status}"}`;
      throw new Error(msg);
    }

    // 4) sukses → coba parse json, fallback text
    try {
      const json = text ? JSON.parse(text) : {};
      return json.message ?? text;
    } catch {
      return text;
    }
  } catch (err: any) {
    // ky akan melempar HTTPError bila throwHttpErrors=true
    const r = err?.response;
    if (r) {
      let raw = "";
      try {
        raw = (await r.text())?.trim();
      } catch {}
      throw new Error(raw || `{"error":"HTTP ${r.status}"}`);
    }
    throw err;
  }
}
