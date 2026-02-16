"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { getInfiniteProducts } from "./product-api";

// Query keys
export const productKeys = {
  all: ["product"] as const,
  infinite: (storeNo: string | null) =>
    [...productKeys.all, "infinite", storeNo] as const,
};

/**
 * Hook for infinite product loading
 */
export function useInfiniteProducts(storeNo: string | null, enabled = true) {
  return useInfiniteQuery({
    queryKey: productKeys.infinite(storeNo),
    queryFn: ({ pageParam = 1 }) =>
      getInfiniteProducts({
        page: pageParam,
        limit: 15,
        storeNo: storeNo || "null",
      }),
    enabled: !!storeNo && storeNo !== "null" && enabled,
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.page + 1 : undefined;
    },
  });
}
