import { atriaApiClient } from "../../atria-api-client";
import { OrderDetailList, PendingPaymentList } from "./pending-payment-schema";

export async function getPendingPayments(): Promise<PendingPaymentList> {
  const res = (await atriaApiClient.web.get("order/pending/all").json()) as any;
  return res.data;
}

export async function getOrderDetail(orderId: string, type: string): Promise<OrderDetailList> {
  const res = (await atriaApiClient.web.get(`order/detail?orderId=${orderId}&type=${type}`).json()) as any;
  return res.data;
}
