import { useQuery } from "@tanstack/react-query";
import { getOrderDetail, getPendingPayments } from "./pending-payment-api";
import { OrderDetailList, PendingPaymentList } from "./pending-payment-schema";

export const PENDING_PAYMENTS_QUERY_KEY = "pendingPayments";
export const ORDER_DETAIL_QUERY_KEY = "orderDetail";

export function usePendingPayments() {
  return useQuery<PendingPaymentList, Error>({
    queryKey: [PENDING_PAYMENTS_QUERY_KEY],
    queryFn: getPendingPayments,
  });
}

export function useOrderDetail(orderId: string, type: string) {
  return useQuery<OrderDetailList, Error>({
    queryKey: [ORDER_DETAIL_QUERY_KEY, orderId, type],
    queryFn: () => getOrderDetail(orderId, type),
  }); 
}
