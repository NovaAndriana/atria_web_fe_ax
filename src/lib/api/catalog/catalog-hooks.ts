"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchAllCatalog } from "./catalog-api";

// Query keys
export const catalogKeys = {
  all: ["catalog"] as const,
  byStore: (storeUuid: string | null) =>
    [...catalogKeys.all, "store", storeUuid] as const,
};

/**
 * Hook to fetch all catalogs for a specific store
 */
export function useCatalog(storeUuid: string | null, enabled = true) {
  return useQuery({
    queryKey: catalogKeys.byStore(storeUuid),
    queryFn: () => fetchAllCatalog(storeUuid),
    enabled: enabled,
  });
}
