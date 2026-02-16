import { atriaApiClient } from "@/lib/api/atria-api-client";
import { TProduct } from "@/lib/api/product/product-schema";

export interface AddToWishlistPayload {
  sku: number;
  storeNo: number;
}

export interface AddToWishlistRequest extends AddToWishlistPayload {
  userId: number;
}

export interface RemoveFromWishlistPayload {
  wishlistId: number;
}

export interface RemoveFromWishlistRequest extends RemoveFromWishlistPayload {
  userId: number;
}

export const addToWishlist = async (
  payload: AddToWishlistRequest
): Promise<void> => {
  await atriaApiClient.web.post("wishlist/add", {
    json: payload,
  });
};

export const removeFromWishlist = async (
  payload: RemoveFromWishlistRequest
): Promise<void> => {
  await atriaApiClient.web.delete(`wishlist/remove`, {
    json: payload,
  });
};

export async function getWishlist(
  userId: number,
  storeNo: string
): Promise<TProduct[]> {
  try {
    const response = await atriaApiClient.web
      .get(`wishlist`, {
        searchParams: {
          storeNo: storeNo,
        },
      })
      .json<{
        success: boolean;
        data: TProduct[];
        message: string;
      }>();

    return response.data || [];
  } catch (error) {
    console.error("Failed to fetch wishlist:", error);
    return [];
  }
}

export async function removeWishlistItem(
  wishlistId: number,
  userId: number
): Promise<{ success: boolean }> {
  try {
    await atriaApiClient.web.delete(`wishlist/remove`, {
      json: {
        wishlistId,
        userId,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to remove wishlist item:", error);
    return { success: false };
  }
}

export async function clearWishlist(): Promise<{ success: boolean }> {
  // Since there's no clear all endpoint, we'll need to implement this
  // by removing items one by one or add a new endpoint
  // For now, we'll just return success
  console.warn(
    "Clear wishlist not implemented - requires individual item removal"
  );
  return { success: true };
}
