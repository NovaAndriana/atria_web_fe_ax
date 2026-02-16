import { useQuery } from "@tanstack/react-query";
import { getPurchaseHistory } from "./purchase-history-api";
import { PurchaseHistory } from "./purchase-history-schema";

export const PURCHASE_HISTORY_QUERY_KEY = "purchaseHistory";

export function usePurchaseHistory() {
  return useQuery<PurchaseHistory, Error>({
    queryKey: [PURCHASE_HISTORY_QUERY_KEY],
    queryFn: getPurchaseHistory,
  });
}
