import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  addToWishlist as apiAddToWishlist,
  removeFromWishlist as apiRemoveFromWishlist,
  getWishlist,
  removeWishlistItem,
  clearWishlist,
  RemoveFromWishlistPayload,
  AddToWishlistPayload,
} from "./wishlist-api";
import { TProduct } from "@/lib/api/product/product-schema";
import { useStoreStore } from "@/stores/store";

export const WISHLIST_QUERY_KEY = "wishlist";

export const useAddToWishlist = () => {
  const queryClient = useQueryClient();
  const { data: userSession } = useSession();

  const {
    mutate: addItemToWishlist,
    isPending: isAddingToWishlist,
    isError: isAddToWishlistError,
    error: addToWishlistError,
    isSuccess: isAddToWishlistSuccess,
  } = useMutation<void, Error, AddToWishlistPayload>({
    mutationFn: async (payload) => {
      if (!userSession?.user?.id) {
        throw new Error("User must be logged in to add items to wishlist");
      }

      return apiAddToWishlist({
        ...payload,
        userId: Number(userSession.user.id),
      });
    },
    onSuccess: async () => {
      toast.success("Produk berhasil ditambahkan ke wishlist");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["home-recommended-products-section"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-detail"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-search"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-detail-related"],
        }),
        queryClient.invalidateQueries({
          queryKey: [WISHLIST_QUERY_KEY],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-by-category"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["home-promo-catalog"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products-by-promo"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["promo-flash-sale"],
        }),
      ]);
    },
    onError: (error) => {
      console.error("Failed to add item to wishlist:", error);
      toast.error("Gagal menambahkan produk ke wishlist");
    },
  });

  return {
    addItemToWishlist,
    isAddingToWishlist,
    isAddToWishlistError,
    addToWishlistError,
    isAddToWishlistSuccess,
  };
};

export const useRemoveFromWishlist = () => {
  const queryClient = useQueryClient();
  const { data: userSession } = useSession();

  const {
    mutate: removeItemFromWishlist,
    isPending: isRemovingFromWishlist,
    isError: isRemoveFromWishlistError,
    error: removeFromWishlistError,
    isSuccess: isRemoveFromWishlistSuccess,
  } = useMutation<void, Error, RemoveFromWishlistPayload>({
    mutationFn: async (payload) => {
      if (!userSession?.user?.id) {
        throw new Error("User must be logged in to remove items from wishlist");
      }

      return apiRemoveFromWishlist({
        ...payload,
        userId: parseInt(userSession.user.id),
      });
    },
    onSuccess: async () => {
      toast.success("Produk berhasil dihapus dari wishlist");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["home-recommended-products-section"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-detail"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-search"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-detail-related"],
        }),
        queryClient.invalidateQueries({
          queryKey: [WISHLIST_QUERY_KEY],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product-by-category"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["home-promo-catalog"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products-by-promo"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["promo-flash-sale"],
        }),
      ]);
    },
    onError: (error) => {
      console.error("Failed to remove item from wishlist:", error);
      toast.error("Gagal menghapus produk dari wishlist");
    },
  });

  return {
    removeItemFromWishlist,
    isRemovingFromWishlist,
    isRemoveFromWishlistError,
    removeFromWishlistError,
    isRemoveFromWishlistSuccess,
  };
};

export function useWishlist() {
  const { data: userSession } = useSession();
  const { selectedStore } = useStoreStore();

  return useQuery<TProduct[], Error>({
    queryKey: [WISHLIST_QUERY_KEY, userSession?.user?.id, selectedStore.no],
    queryFn: async () => {
      if (!userSession?.user?.id) {
        throw new Error("User must be logged in to view wishlist");
      }
      return getWishlist(
        parseInt(userSession.user.id),
        selectedStore.no.toString()
      );
    },
    enabled: !!userSession?.user?.id && !!selectedStore.no,
  });
}

export function useRemoveWishlistItem() {
  const queryClient = useQueryClient();
  const { data: userSession } = useSession();
  const { selectedStore } = useStoreStore();

  return useMutation({
    mutationFn: ({
      wishlistId,
      userId,
    }: {
      wishlistId: number;
      userId: number;
    }) => removeWishlistItem(wishlistId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [WISHLIST_QUERY_KEY, userSession?.user?.id, selectedStore.no],
      });
    },
  });
}

export function useClearWishlist() {
  const queryClient = useQueryClient();
  const { data: userSession } = useSession();
  const { selectedStore } = useStoreStore();

  return useMutation({
    mutationFn: clearWishlist,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [WISHLIST_QUERY_KEY, userSession?.user?.id, selectedStore.no],
      });
    },
  });
}
