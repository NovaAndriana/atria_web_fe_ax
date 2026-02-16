import { atriaApiClient } from "../atria-api-client";
import { TCatalogItem } from "./catalog-schema";

/**
 * Fetch all catalogs for a specific store
 */
export async function fetchAllCatalog(
  storeUuid: string | null
): Promise<TCatalogItem[]> {
  const response = (await atriaApiClient.web.public
    .get("catalogs/fetch-all-catalog", {
      searchParams: {
        storeUuid: storeUuid || "null",
      },
    })
    .json()) as {
    status: number;
    data: TCatalogItem[];
  };

  return response.data || [];
}
