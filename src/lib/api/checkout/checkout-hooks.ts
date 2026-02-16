import { useQuery } from "@tanstack/react-query";
import {
  getStoreShipmentMethods,
  getCheckoutItems,
  getBankInstallmentOptions,
} from "./checkout-api";
import { getCheckoutSummary } from "./checkout-api";
import {
  CheckoutItemsResponse,
  CheckoutSummaryResponse,
} from "./checkout-schema";

export const checkoutKeys = {
  all: ["checkout"] as const,
  items: () => [...checkoutKeys.all, "items"] as const,
  addresses: () => [...checkoutKeys.all, "addresses"] as const,
  paymentMethods: () => [...checkoutKeys.all, "paymentMethods"] as const,
  vouchers: (subtotal?: number) =>
    [...checkoutKeys.all, "vouchers", subtotal] as const,
  installments: (amount?: number) =>
    [...checkoutKeys.all, "installments", amount] as const,
  shipmentMethods: (weight?: number, destination?: string) =>
    [...checkoutKeys.all, "shipmentMethods", weight, destination] as const,
  storeShipmentMethods: (userAddressId: string) =>
    [...checkoutKeys.all, "storeShipmentMethods", userAddressId] as const,
  installmentOptions: (totalPrice: number) =>
    [...checkoutKeys.all, "installmentOptions", totalPrice] as const,
};

// Hook to fetch store-specific shipment methods
export const useStoreShipmentMethods = (
  {
    userAddressId,
  }: {
    userAddressId: string;
  },
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: checkoutKeys.storeShipmentMethods(userAddressId),
    queryFn: () =>
      getStoreShipmentMethods({
        userAddressId,
      }),
    enabled: options?.enabled,
  });
};

export const checkoutSummaryKeys = {
  all: ["checkoutSummary"] as const,
};

export const useCheckoutSummary = (
  {
    selectedVoucherIds,
    selectedShipmentDetail,
    pointsToRedeem,
  }: {
    selectedVoucherIds: number[];
    selectedShipmentDetail: any;
    pointsToRedeem?: number;
  },
  options?: { enabled?: boolean }
) => {
  return useQuery<CheckoutSummaryResponse>({
    queryKey: [
      ...checkoutSummaryKeys.all,
      selectedVoucherIds,
      selectedShipmentDetail,
      pointsToRedeem,
    ],
    queryFn: ({ signal }) =>
      getCheckoutSummary(
        { selectedVoucherIds, selectedShipmentDetail, pointsToRedeem },
        { signal }
      ),
    enabled: options?.enabled,
    refetchOnWindowFocus: true,
  });
};

const normalizeCheckoutItems = (checkoutItems: CheckoutItemsResponse) => {
  if (!checkoutItems || !checkoutItems.stores) {
    return {
      totalItems: 0,
      totalPrice: 0,
      stores: [],
    };
  }

  const normalizedStores =
    checkoutItems.stores?.map((store) => ({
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

  return {
    totalItems: checkoutItems.totalItems,
    totalPrice: checkoutItems.totalPrice,
    stores: normalizedStores,
  };
};

export const useCheckoutItems = () => {
  return useQuery({
    queryKey: checkoutKeys.items(),
    queryFn: () => getCheckoutItems(),
    select: normalizeCheckoutItems,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
};

export const useBankInstallmentOptions = (
  totalPrice: number,
  isEnabled: boolean
) => {
  return useQuery({
    queryKey: checkoutKeys.installmentOptions(totalPrice),
    queryFn: () => getBankInstallmentOptions(totalPrice),
    enabled: isEnabled && totalPrice > 0,
  });
};
