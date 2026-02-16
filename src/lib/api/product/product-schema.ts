export type TProduct = {
  // identity
  mp_product_id: string;
  mp_product_uuid?: string;

  // core
  mp_product_store_no: string;
  mp_product_store_name: string;
  mp_product_sku: string;
  mp_product_description: string;
  mp_product_price: number;
  mp_product_discount_percentage: number;
  mp_product_discount_price: number;
  mp_product_name: string;
  mp_product_brand: string;
  mp_product_category: string;
  mp_product_division: string;
  mp_product_group: string;
  mp_product_image_url: string;

  // enrichment
  mp_overall_rating: number;
  mp_total_review_amount: number;
  mp_sold_monthly: number;
  mp_quantity: number;
  mp_variant_list: any[];

  // wishlist
  mp_is_wishlist: boolean;
  mp_wishlist_id: string | null;

  // cashback/points
  mp_is_product_cashback: boolean;
  mp_point_calculation: number;

  // preorder

  mp_is_preorder: boolean;

  // promo metadata
  mp_is_promo_eligible_for_store: boolean;
  mp_is_eligible_for_promo: boolean;
  mp_is_price_promo: boolean;
  mp_promo_name: string | null;
  mp_promo_price: number | null;
  mp_promo_price_percentage?: number | null;
  mp_promo_quantity?: number | null;

  // flash sale (label only)
  mp_is_flash_sale: boolean;

  mp_product_reseller_percentage?: number | null;
  mp_product_reseller_amount?: number | null;

};

export type TProductSearchResult = {
  mp_product_uuid: string;
  mp_product_sku: string;
  mp_product_name: string;
  mp_product_image_url: string;
  mp_product_store_no: string;
  mp_product_store_name: string;
  mp_product_category: string;
  mp_product_division: string;
  mp_product_group: string;
  mp_product_price: number;
  mp_product_discount_price: number;
  mp_product_discount_percentage: number;
  mp_product_color: string;
  mp_quantity: number;
  mp_variant_list: any[];
};

type TBankInstallment = {
  mbi_plan_id: number;
  mbi_id: string;
  mbi_bank_list_id: string;
  mbi_bank_account_number: string;
  mbi_interest_rate: number;
  mbi_min_amount: number;
  mbi_max_amount: number;
  mbi_created_date: string;
  mbi_updated_at: string;
  mbi_type: "DEFAULT" | "ZERO";
  mbi_name: string;
  mbi_total_tenure: number;
  mbi_image_url: string | null;
  mst_bank_list: {
    mbl_midtrans_name: string;
  };
};

export type TProductDetail = {
  mp_is_eligible_for_promo: boolean;
  mp_is_promo: boolean;
  mp_preorder_start_date: Date;
  mp_preorder_end_date: Date;
  mp_promo_name: string;
  mp_wishlist_id: number;
  mp_avg_star_rating: number;
  mp_is_product_cashback: boolean;
  mp_total_review_amount: number;
  mp_flash_sale_end_date: Date;
  mp_is_flash_sale: boolean;
  mp_is_available: boolean;
  mp_is_wishlist: boolean;
  mp_is_preorder: boolean;
  mp_product_name: string;
  mp_product_store_name: string;
  mp_product_store_no: string;
  mp_product_sku: string;
  mp_product_description: string;
  mp_product_price: number;
  mp_product_discount_percentage: number;
  mp_product_discount_price: number;
  mp_product_size: string;
  mp_product_installment_price: number;
  mp_product_sales_code: string;
  mp_product_type: string;
  mp_product_color: string;
  mp_product_finishing_touch: string;
  mp_product_carton_size: string;
  mp_product_search_description: string;
  mp_product_category: string;
  mp_product_division: string;
  mp_product_group: string;
  mp_product_item_category_code: string;
  mp_product_division_code: string;
  mp_product_group_code: string;
  mp_product_image_urls: string[];
  mp_product_row_number: string;
  mp_product_weight: number;
  mp_variant_list: any[];
  mp_quantity: number;
  mp_point_calculation: number;
  mp_product_info: null;
  mp_is_eligible_for_installment: boolean;
  mp_bank_installments_default: TBankInstallment[];
  mp_bank_installments_zero: TBankInstallment[];
  mp_bank_installments_default_max_tenure: number;
  mp_bank_installments_zero_max_tenure: number;
  mp_bank_installments_default_estimated_monthly_fee: number;
  mp_bank_installments_zero_estimated_monthly_fee: number;
};

export type TProductsWithPagination<T> = {
  data: T;
  success: boolean;
  message: string;
  pagination: {
    hasNextPage: boolean;
    nextCursor: number | undefined;
    currentPage: number;
    totalPages: number;
    totalRecords: number;
  };
};
