export type Voucher = {
  mv_id: number;
  mv_uuid: string;
  mv_created_date: string;
  mv_expired_date: string;
  mv_updated_date: string;
  mv_voucher_name: string;
  mv_voucher_description: string;
  mv_voucher_discount: string | null;
  mv_voucher_discount_price: string;
  mv_voucher_code: string;
  mv_voucher_type: string;
  mv_voucher_shipping_id: string | null;
  mv_voucher_use_limit: number;
  mv_voucher_show: string;
  mv_voucher_status: string;
  mv_used_by: string | null;
  mv_used_order_uuid: string | null;
  mv_is_used: boolean;
  mv_store_uuid: string;
  mv_claim_by: string;
  mv_ticket_type: string;
  mv_is_combine: boolean;
  mv_min_apply_discount: number;
  mv_voucher_category_id: string;
  mv_max_apply_discount: number;
};

export type ApplicableVoucher = Voucher & {
  mv_is_eligible: boolean;
  mv_not_eligible_type: string;
  mv_is_selected: boolean;
  mv_is_used: boolean;
  mv_amount_left_to_apply: number;
};

export type VoucherList = Voucher[];
export type ApplicableVoucherList = ApplicableVoucher[];
export type ApplicableVoucherListResponse = {
  totalAmount: number;
  validatedVouchers: ApplicableVoucherList;
};
