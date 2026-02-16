export type TCartItem = {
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
};

export type TStore = {
  store_no: string;
  store_name: string | null;
  store_address: string | null;
  store_total_items: number;
  store_total_price: number;
  items: TCartItem[];
};

export type TCart = {
  allSelected: boolean;
  totalItems: number;
  totalPrice: number;
  grouped: {
    stores: TStore[];
  };
  flat: {
    items: TCartItem[];
  };
};

export type TGuestCart = {
  allSelected: boolean;
  totalItems: number;
  totalPrice: number;
  grouped: {
    stores: TStore[];
  };
  flat: {
    items: TCartItem[];
  };
};

export type TCartGuestParams = {
  guestId: string;
};

export type TCartGuestAddBody = {
  guestId: number;
  name: string;
  price: number;
  quantity: number;
  storeNo: number;
  imageUrl: string;
  sku: number;
  installmentId?: string;
};

export type TCartUserAddBody = {
  userId: number;
  name: string;
  price: number;
  quantity: number;
  storeNo: number;
  imageUrl: string;
  sku: number;
  installment?: string;
  resellerUuid?: string;
};

export type TUpdateQuantityPayload = {
  itemId: number;
  quantity: number;
};

export type TUpdateQuantityContext = {
  previousCart: TCart | undefined;
};

export type TAddItemPayload = {
  sku: number;
  name: string;
  imageUrl: string;
  price: number;
  priceDiscounted: number;
  discountPercentage: number;
  quantity: number;
  storeNo: number;
  installment?: {
    type: string;
    code: string;
    id?: string;
  };
  category?: string;
  division?: string;
  group?: string;
  resellerUuid?: string;
};

export type TNormalizedCartItem = {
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
  installmentId?: string;
  preorderStartDate?: Date | null;
  preorderEndDate?: Date | null;
  selected: boolean;
  totalPrice: number;
};

export type TNormalizedStore = {
  storeNo: string;
  storeName: string | null;
  storeAddress: string | null;
  totalItems: number;
  totalPrice: number;
  items: TNormalizedCartItem[];
};

export type TNormalizedCart = {
  allSelected: boolean;
  items: TNormalizedCartItem[];
  totalItems: number;
  totalPrice: number;
  stores: TNormalizedStore[];
  flatItems: TNormalizedCartItem[];
};

export type TCartSummary = {
  totalItemsPrice: number;
  totalItemsSelected: number;
  totalItemsDiscountPrice: number;
  totalPrice: number;
  totalDiscountAmount: number;
  totalCouponAmount: number;
  totalPointsAmount: number;
  totalPointsEarned: number;
  totalRedeemablePoints: number;
  totalCashbackPointsEarned: number;
  totalCashbackCouponEarned: number;
  isPointsEarned: boolean;
};

// Cart Selection Types
export type TUpdateSelectionPayload = {
  itemId: number;
  selected: boolean;
};

export type TSelectAllPayload = {
  selected: boolean;
};
