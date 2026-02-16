import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useMemo } from "react";
import { useGuestSession } from "@/providers/GuestSessionProvider";
import {
  getGuestCart,
  getUserCart,
  addToGuestCart,
  addToUserCart,
  removeFromGuestCart,
  removeFromUserCart,
  updateGuestCartQuantity,
  updateUserCartQuantity,
  getCartSummary,
  updateItemSelection,
  selectAllItems,
  clearUserCart,
  clearGuestCart,
} from "@/lib/api/cart/cart-api";
import {
  TNormalizedCart,
  TAddItemPayload,
  TNormalizedCartItem,
  TNormalizedStore,
  TUpdateQuantityPayload,
  TCart,
  TUpdateSelectionPayload,
  TSelectAllPayload,
} from "@/lib/api/cart/cart-schema";

const normalizeCart = (cart: TCart): TNormalizedCart => {
  if (!cart || (!cart.grouped?.stores && !cart.flat?.items)) {
    return {
      allSelected: false,
      items: [],
      totalItems: 0,
      totalPrice: 0,
      stores: [],
      flatItems: [],
    };
  }

  const normalizedStores: TNormalizedStore[] =
    cart.grouped?.stores?.map((store) => ({
      storeNo: store.store_no,
      storeName: store.store_name,
      storeAddress: store.store_address,
      totalItems: store.store_total_items,
      totalPrice: store.store_total_price,
      items: store.items.map((item) => ({
        id: item.cart_id,
        cartId: item.cart_id,
        sku: item.sku || 0,
        name: item.name,
        imageUrl: item.image_url,
        price: item.price,
        quantity: item.quantity,
        storeNo: item.store_no,
        storeName: store.store_name || `Store ${item.store_no}`,
        priceDiscounted: item.price_discounted,
        discountPercentage: item.discount_percentage,
        installmentId: item.installment_id,
        preorderStartDate: item.preorder_start_date,
        preorderEndDate: item.preorder_end_date,
        selected: item.is_selected,
        totalPrice: item.total_price,
      })),
    })) || [];

  // Normalize flat data for navbar cart button
  const normalizedFlatItems: TNormalizedCartItem[] =
    cart.flat?.items?.map((item) => ({
      id: item.cart_id,
      cartId: item.cart_id,
      sku: item.sku || 0,
      name: item.name,
      imageUrl: item.image_url,
      price: item.price,
      priceDiscounted: item.price_discounted,
      discountPercentage: item.discount_percentage,
      quantity: item.quantity,
      storeNo: item.store_no,
      storeName: `Store ${item.store_no}`,
      installmentId: item.installment_id,
      preorderStartDate: item.preorder_start_date,
      preorderEndDate: item.preorder_end_date,
      selected: item.is_selected,
      totalPrice: item.total_price,
    })) || [];

  const legacyItems = normalizedFlatItems;

  return {
    allSelected: cart.allSelected,
    items: legacyItems,
    totalItems: cart.totalItems,
    totalPrice: cart.totalPrice,
    stores: normalizedStores,
    flatItems: normalizedFlatItems,
  };
};

export const useCart = () => {
  const queryClient = useQueryClient();
  const { data: userSession, status: sessionStatus } = useSession();
  const { guestInfo, isGuestInfoLoading } = useGuestSession();

  const { sessionType, sessionId, isSessionLoading } = useMemo(() => {
    const isLoading = sessionStatus === "loading" || isGuestInfoLoading;
    if (isLoading)
      return {
        sessionType: "loading",
        sessionId: null,
        isSessionLoading: true,
      };
    if (sessionStatus === "authenticated" && userSession?.user?.id) {
      return {
        sessionType: "user",
        sessionId: userSession.user.id,
        isSessionLoading: false,
      };
    }
    if (sessionStatus === "unauthenticated" && guestInfo?.mug_id) {
      return {
        sessionType: "guest",
        sessionId: guestInfo.mug_id,
        isSessionLoading: false,
      };
    }
    return { sessionType: "none", sessionId: null, isSessionLoading: false };
  }, [sessionStatus, userSession, guestInfo, isGuestInfoLoading]);

  const queryKey = ["cart", sessionType, sessionId];
  const isEnabled =
    !!sessionId && (sessionType === "user" || sessionType === "guest");

  const {
    data: cart,
    isLoading,
    isFetching,
    isRefetching,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: async () => {
      if (sessionType === "user") return getUserCart();
      if (sessionType === "guest") return getGuestCart(Number(sessionId));
      throw new Error("Invalid session for cart fetching.");
    },
    select: (data) => normalizeCart(data as TCart),
    enabled: isEnabled,
    refetchOnWindowFocus: true,
  });

  type MutationContext = { previousCart: TNormalizedCart | undefined };

  const {
    mutate: addItem,
    isPending: isAddingItem,
    isError: isAddItemError,
    error: addItemError,
  } = useMutation<void, Error, TAddItemPayload, MutationContext>({
    mutationFn: (itemData) => {
      if (!sessionId) return Promise.reject(new Error("No active session."));
      if (sessionType === "user") {
        return addToUserCart({
          ...itemData,
          installment: itemData.installment
            ? JSON.stringify(itemData.installment)
            : "",
          userId: Number(sessionId),
          resellerUuid: itemData.resellerUuid,
        });
      } else {
        return addToGuestCart({
          ...itemData,
          guestId: Number(sessionId),
        });
      }
    },
    onMutate: async (itemToAdd) => {
      await queryClient.cancelQueries({ queryKey });
      const previousCart = queryClient.getQueryData<TNormalizedCart>(queryKey);
      queryClient.setQueryData<TNormalizedCart>(queryKey, (oldCart) => {
        const newCart = oldCart
          ? {
              ...oldCart,
              items: [...(oldCart.items || [])],
              stores: [...(oldCart.stores || [])],
              flatItems: [...(oldCart.flatItems || [])],
            }
          : {
              allSelected: false,
              items: [],
              totalItems: 0,
              totalPrice: 0,
              stores: [],
              flatItems: [],
            };

        const existingItemIndex = newCart.items.findIndex(
          (item) => item.sku === itemToAdd.sku
        );

        const optimisticItem: TNormalizedCartItem = {
          ...itemToAdd,
          id: Date.now(),
          cartId: Date.now(),
          selected: true,
          discountPercentage: itemToAdd.discountPercentage,
          priceDiscounted: itemToAdd.priceDiscounted,
          totalPrice: itemToAdd.price * itemToAdd.quantity,
        };

        if (existingItemIndex > -1) {
          const item = newCart.items[existingItemIndex];
          newCart.items[existingItemIndex] = {
            ...item,
            quantity: item.quantity + itemToAdd.quantity,
            totalPrice: item.totalPrice + optimisticItem.totalPrice,
          };
        } else {
          newCart.items.push(optimisticItem);
        }

        const existingFlatItemIndex = newCart.flatItems.findIndex(
          (item) => item.sku === itemToAdd.sku
        );

        if (existingFlatItemIndex > -1) {
          const item = newCart.flatItems[existingFlatItemIndex];
          newCart.flatItems[existingFlatItemIndex] = {
            ...item,
            quantity: item.quantity + itemToAdd.quantity,
            totalPrice: item.totalPrice + optimisticItem.totalPrice,
          };
        } else {
          newCart.flatItems.push(optimisticItem);
        }

        newCart.totalItems = newCart.items.reduce(
          (total, item) => total + item.quantity,
          0
        );
        newCart.totalPrice = newCart.items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
        return newCart;
      });
      return { previousCart };
    },
    onError: async (err, newItem, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(queryKey, context.previousCart);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const { mutate: clearCart, isPending: isClearingCart } = useMutation<
    void,
    Error,
    void,
    MutationContext
  >({
    mutationFn: () => {
      if (sessionType === "user") return clearUserCart();
      if (sessionType === "guest") return clearGuestCart(Number(sessionId));
      return Promise.reject(new Error("No active session."));
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previousCart = queryClient.getQueryData<TNormalizedCart>(queryKey);
      queryClient.setQueryData<TNormalizedCart>(queryKey, (oldCart) => {
        return {
          ...oldCart,
          items: [],
          flatItems: [],
          stores: [],
          allSelected: false,
          totalItems: 0,
          totalPrice: 0,
        };
      });
      return { previousCart };
    },
    onError: (err, vars, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(queryKey, context.previousCart);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  // ADDED: isError and error states for removeItem
  const {
    mutate: removeItem,
    isPending: isRemovingItem,
    variables: removingItemId,
    isError: isRemoveItemError,
    error: removeItemError,
  } = useMutation<void, Error, number, MutationContext>({
    mutationFn: (itemId) => {
      if (sessionType === "user") return removeFromUserCart(itemId);
      if (sessionType === "guest") return removeFromGuestCart(itemId);
      return Promise.reject(new Error("No active session."));
    },
    onMutate: async (itemIdToRemove) => {
      await queryClient.cancelQueries({ queryKey });
      const previousCart = queryClient.getQueryData<TNormalizedCart>(queryKey);
      queryClient.setQueryData<TNormalizedCart>(queryKey, (oldCart) => {
        if (!oldCart) return undefined;

        const itemToRemove = oldCart.items?.find(
          (item) => item.id === itemIdToRemove
        );
        if (!itemToRemove) return oldCart;

        const newCart = {
          ...oldCart,
          items: [...(oldCart.items || [])],
          stores: [...(oldCart.stores || [])],
          flatItems: [...(oldCart.flatItems || [])],
        };

        // Remove from items (legacy support)
        newCart.items = newCart.items.filter(
          (item) => item.id !== itemIdToRemove
        );

        // Remove from flatItems
        newCart.flatItems = newCart.flatItems.filter(
          (item) => item.id !== itemIdToRemove
        );

        // Remove from stores structure
        newCart.stores = newCart.stores.map((store) => {
          // Ensure store.items exists and is an array
          if (!store.items || !Array.isArray(store.items)) {
            return store;
          }

          const updatedItems = store.items.filter(
            (item) => item.id !== itemIdToRemove
          );

          // If this store had the item, update store totals
          if (updatedItems.length !== store.items.length) {
            const removedItem = store.items.find(
              (item) => item.id === itemIdToRemove
            );
            if (removedItem) {
              return {
                ...store,
                items: updatedItems,
                totalItems: store.totalItems - removedItem.quantity,
                totalPrice:
                  store.totalPrice - removedItem.price * removedItem.quantity,
              };
            }
          }

          return {
            ...store,
            items: updatedItems,
          };
        });

        // Update overall totals
        newCart.totalItems = oldCart.totalItems - itemToRemove.quantity;
        newCart.totalPrice =
          oldCart.totalPrice - itemToRemove.price * itemToRemove.quantity;

        return newCart;
      });
      return { previousCart };
    },
    onSuccess: () => {
      toast.success("Produk berhasil dihapus.");
    },
    onError: (err, vars, context) => {
      console.error(err);
      toast.error("Gagal menghapus produk.");
      if (context?.previousCart)
        queryClient.setQueryData(queryKey, context.previousCart);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const {
    mutate: updateItemQuantity,
    isPending: isUpdatingQuantity,
    isError: isUpdateQuantityError,
    error: updateQuantityError,
  } = useMutation<void, Error, TUpdateQuantityPayload, MutationContext>({
    mutationFn: (updateData) => {
      if (sessionType === "user") return updateUserCartQuantity(updateData);
      if (sessionType === "guest") return updateGuestCartQuantity(updateData);
      return Promise.reject(new Error("No active session."));
    },
    onMutate: async ({ itemId, quantity }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousCart = queryClient.getQueryData<TNormalizedCart>(queryKey);
      queryClient.setQueryData<TNormalizedCart>(queryKey, (oldCart) => {
        if (!oldCart) return undefined;

        const itemToUpdate = (oldCart.items || []).find(
          (item) => item.id === itemId
        );
        if (!itemToUpdate) return oldCart;

        const quantityDifference = quantity - itemToUpdate.quantity;
        const priceDifference = quantityDifference * itemToUpdate.price;

        if (quantity <= 0) {
          return {
            ...oldCart,
            items: (oldCart.items || []).filter((item) => item.id !== itemId),
            flatItems: (oldCart.flatItems || []).filter(
              (item) => item.id !== itemId
            ),
            totalItems: oldCart.totalItems + quantityDifference,
            totalPrice: oldCart.totalPrice + priceDifference,
          };
        }

        return {
          ...oldCart,
          items: (oldCart.items || []).map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
          flatItems: (oldCart.flatItems || []).map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
          totalItems: oldCart.totalItems + quantityDifference,
          totalPrice: oldCart.totalPrice + priceDifference,
        };
      });
      return { previousCart };
    },
    onError: (err, vars, context) => {
      toast.error("Gagal mengubah jumlah produk.");
      if (context?.previousCart)
        queryClient.setQueryData(queryKey, context.previousCart);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["cart-summary"] });
    },
  });

  return {
    // Data
    cart,
    stores: cart?.stores ?? [],
    flatItems: cart?.flatItems ?? [],
    sessionType,
    sessionId,
    isCartEnabled: isEnabled,

    // Loading States
    isLoading: isSessionLoading || (isEnabled && isLoading),
    isFetching,
    isAddingItem,
    isRemovingItem,
    isUpdatingQuantity,
    isRefetching,
    isClearingCart,

    // Error States
    error, // The main query error
    isAddItemError,
    addItemError,
    isRemoveItemError,
    removeItemError,
    isUpdateQuantityError,
    updateQuantityError,

    // Mutation-specific variables
    removingItemId,

    // Actions
    refetch,
    addItem,
    removeItem,
    updateItemQuantity,
    clearCart,
  };
};

export const useCartSummary = ({
  selectedVoucherIds,
  pointsToRedeem,
  enabled = true,
}: {
  selectedVoucherIds: number[];
  enabled?: boolean;
  pointsToRedeem: number;
}) => {
  return useQuery({
    queryKey: ["cart-summary", selectedVoucherIds.join(","), pointsToRedeem],
    queryFn: () => getCartSummary({ selectedVoucherIds, pointsToRedeem }),
    enabled,
    refetchOnWindowFocus: true,
  });
};

export const useUpdateItemSelection = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TUpdateSelectionPayload) =>
      updateItemSelection(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["cart-summary"] });
    },
    onError: (error) => {
      toast.error("Gagal memilih produk.");
      console.error("Failed to update item selection:", error);
    },
  });
};

export const useSelectAllItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TSelectAllPayload) => selectAllItems(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["cart-summary"] });
    },
    onError: (error) => {
      toast.error("Gagal memilih semua produk.");
      console.error("Failed to select all items:", error);
    },
  });
};
