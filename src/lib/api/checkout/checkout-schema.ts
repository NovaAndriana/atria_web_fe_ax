// Request payload for calculating checkout summary
export interface CheckoutSummaryRequest {
  // Cart items information
  cartItems: {
    id: number;
    sku: number;
    name: string;
    price: number;
    quantity: number;
    storeNo: number;
    installmentId?: string;
  }[];

  // Address and shipping information
  addressId?: string;
  storeShipmentSelections?: Record<string, string>; // storeNo -> shipmentMethodId

  // Discount and payment information
  isUsingPoints?: boolean;
  appliedVoucherIds?: string[];
  paymentType?: "regular" | "installment";
  selectedInstallmentId?: string;

  // User information
  isMember?: boolean;
  availablePoints?: number;
}

// Response interface for checkout summary calculation
export interface CheckoutSummaryResponse {
  totalItemsDiscountPrice: number;
  totalItemsPrice: number;
  totalItemsSelected: number;
  totalPrice: number;
  totalCouponAmount: number;
  totalDiscountAmount: number;
  totalPointsAmount: number;
  totalPointsEarned: number;
  totalRedeemablePoints: number;
  totalCashbackCouponEarned: number;
  totalCashbackPointsEarned: number;
  isPointsEarned: boolean;
  totalShippingFee: number;
  totalShippingInsuranceFee: number;
  totalShippingVat: number;
  totalShippingAllFee: number;
}

// Supporting interfaces
export interface DeliveryFee {
  storeNo: number;
  storeName: string;
  methodId: string;
  methodName: string;
  price: number;
}

export interface InstallmentDetails {
  planId: string;
  bankName: string;
  tenure: number;
  monthlyAmount: number;
  totalAmount: number;
  interestRate: number;
  processingFee: number;
}

export interface AppliedVoucher {
  id: string;
  code: string;
  title: string;
  type: "fixed" | "percentage";
  discountAmount: number;
}

export interface ValidationMessage {
  type: "error" | "warning" | "info";
  message: string;
}

export interface NormalizedCheckoutItem {
  id: number;
  cartId: number;
  sku: number;
  name: string;
  imageUrl: string;
  price: number;
  priceDiscounted: number;
  discountPercentage: number;
  quantity: number;
  storeNo: number;
  storeName?: string;
}

export interface NormalizedCheckoutStore {
  storeNo: string;
  storeName: string | null;
  storeAddress: string | null;
  totalItems: number;
  totalPrice: number;
  items: NormalizedCheckoutItem[];
}

export interface CheckoutItem {
  id: number;
  user_id: number;
  cart_id: number;
  is_selected: boolean;
  name: string;
  price: number;
  quantity: number;
  store_no: number;
  price_discounted: number;
  discount_percentage: number;
  image_url: string;
  sku: number | null;
  created_at: Date | null;
  updated_at: Date | null;
  installment_id?: string;
  preorder_start_date?: Date | null;
  preorder_end_date?: Date | null;
  selected?: boolean; // Add selection state
  total_price: number;
}

export interface CheckoutStore {
  store_no: string;
  store_name: string | null;
  store_address: string | null;
  store_total_items: number;
  store_total_price: number;
  items: CheckoutItem[];
}
export interface CheckoutItemsResponse {
  stores: CheckoutStore[];
  totalItems: number;
  totalPrice: number;
}

export type CheckoutBankInstallmentOption = {
  bank: {
    mbl_id: number;
    mbl_bank_name?: string;
    mbl_midtrans_bank_code?: string;
    mbl_image_url?: string;
  };
  tenors: Array<{
    mbi_id: number;
    mbi_mbl_id: number;
    mbi_name: string;
    mbi_image_url: string;
    mbi_total_tenure: number;
    mst_bank_list: {
      mbl_id: number;
      mbl_bank_code: string | null;
      mbl_bank_name: string;
      mbl_midtrans_bank_code: string;
      mbl_image_url: string;
      status: string;
      mbl_created_at: string;
      mbl_updated_at: string;
    };
    mbi_estimated_montly_rate: number;
  }>;
};
