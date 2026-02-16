import { atriaApiClient } from "../../atria-api-client";
import { PurchaseHistory } from "./purchase-history-schema";

export async function getPurchaseHistory(): Promise<PurchaseHistory> {
  const res = (await atriaApiClient.web.get(`order/history/all`).json()) as any;
  return res.data;
}

export async function confirmingPurchase(orderId: number): Promise<any> {
  const res = (await atriaApiClient.web.post(`order/confirming/${orderId}`).json()) as any;
  return res;
}

export async function refundingPurchase(orderId: number, images: File[], video: File | null, reason: string): Promise<any> {
  const formData = new FormData();
  formData.append('reason', reason);
  images.forEach((image, index) => {
    formData.append(`image_${index}`, image);
  });
  if (video) {
    formData.append('video', video);
  }
  const res = (await atriaApiClient.web.post(`order/request-refund/${orderId}`, {
    body: formData,
  }).json()) as any;
  return res;
}

export async function givePurchaseReview(orderId: number, images: File[], video: File | null, review: string, star: string): Promise<any> {
  const formData = new FormData();
  formData.append('review', review);
  formData.append('star', star);
  images.forEach((image, index) => {
    formData.append(`image_${index}`, image);
  });
  if (video) {
    formData.append('video', video);
  }
  const res = (await atriaApiClient.web.post(`order/review/${orderId}`, {
    body: formData,
  }).json()) as any;
  return res;
}