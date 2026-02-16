import {
  TCart,
  TCartGuestAddBody,
  TCartUserAddBody,
  TUpdateQuantityPayload,
  TCartSummary,
  TUpdateSelectionPayload,
  TSelectAllPayload,
} from "./cart-schema";
import { atriaApiClient } from "../atria-api-client";

export async function getGuestCart(guestId: number): Promise<TCart | null> {
  const res = (await atriaApiClient.web
    .public(`cart/guest/${guestId}`)
    .json()) as any;
  return res.data ?? { totalItems: 0, totalPrice: 0, items: [] };
}

export async function removeFromGuestCart(itemId: number): Promise<void> {
  await atriaApiClient.web.public.delete(`cart/guest/remove/${itemId}`);
}

export async function updateGuestCartQuantity(
  payload: TUpdateQuantityPayload
): Promise<void> {
  await atriaApiClient.web.public.patch(`cart/guest/update-quantity`, {
    json: payload,
  });
}

export async function addToGuestCart(
  newItemData: TCartGuestAddBody
): Promise<void> {
  await atriaApiClient.web.public.post("cart/guest/add", {
    json: newItemData,
  });
}

export async function getUserCart(): Promise<TCart> {
  const res = (await atriaApiClient.web.get("cart/user").json()) as any;
  return res.data ?? { totalItems: 0, totalPrice: 0, items: [] };
}

export async function removeFromUserCart(itemId: number): Promise<void> {
  await atriaApiClient.web.delete(`cart/user/remove/${itemId}`);
}

export async function updateUserCartQuantity(
  payload: TUpdateQuantityPayload
): Promise<void> {
  await atriaApiClient.web.patch(`cart/user/update-quantity`, {
    json: payload,
  });
}

export async function addToUserCart(
  newItemData: TCartUserAddBody
): Promise<void> {
  await atriaApiClient.web.post("cart/user/add", {
    json: newItemData,
  });
}

export async function getCartSummary({
  selectedVoucherIds,
  pointsToRedeem,
}: {
  selectedVoucherIds: number[];
  pointsToRedeem: number;
}): Promise<TCartSummary> {
  const res = (await atriaApiClient.web
    .post("cart/summary", {
      json: { selectedVoucherIds, pointsToRedeem },
    })
    .json()) as any;
  return res.data;
}

export async function clearUserCart(): Promise<void> {
  await atriaApiClient.web.delete(`cart/user/clear`);
}

export async function clearGuestCart(guestId: number): Promise<void> {
  await atriaApiClient.web.delete(`cart/guest/clear/${guestId}`);
}

// Cart Selection API Functions
export async function updateItemSelection(
  payload: TUpdateSelectionPayload
): Promise<void> {
  await atriaApiClient.web.patch(`cart/selection/item/${payload.itemId}`, {
    json: { selected: payload.selected },
  });
}

export async function selectAllItems(
  payload: TSelectAllPayload
): Promise<void> {
  await atriaApiClient.web.post("cart/selection/select-all", {
    json: payload,
  });
}
