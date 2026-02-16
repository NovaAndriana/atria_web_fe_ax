import {
  object,
  string,
  number,
  nullable,
  InferOutput,
  optional,
} from "valibot";

// Base reseller data schema
export const resellerDataSchema = object({
  reseller_name: string(),
  uuid: string(),
  reseller_tier: string(),
});

// Reseller fetch response schema
export const resellerFetchResponseSchema = object({
  status: string(), // "found" | "requested" | "not_found" | "error"
  message: string(),
  data: optional(resellerDataSchema),
});

// Catalog item schema
export const catalogItemSchema = object({
  uuid: string(),
  reseller_name: string(),
  product_name: string(),
  product_image: string(),
  commission: string(),
  commission_percent: number(),
  share_url: string(),
  product_price_discount: string(),
  product_price: string(),
  product_sku: string(),
  reseller_uuid: string(),
  product_store_no: string(),
  product_division: string(),
  product_category: string(),
  product_group: string(),
});

// Commission transaction schema
export const commissionTransactionSchema = object({
  mor_order_uuid: string(),
  mor_reseller_uuid: string(),
  mor_reseller_name: nullable(string()),
  mor_total_amount: number(),
  mor_created_date: string(),
  mor_product_name: string(),
  mor_product_price: number(),
  mor_product_sku: string(),
  mor_total_amount_commission: number(),
});

// Payout item schema
export const payoutItemSchema = object({
  mwr_uuid: string(),
  mwr_reseller_uuid: string(),
  mwr_amount: number(),
  mwr_bank_name: string(),
  mwr_account_name: string(),
  mwr_status: string(), // "pending" | "completed" | "failed" | "APPROVE" | "REJECT"
  mwr_created_date: string(),
  mwr_account_number: optional(string()),
});

// Payout request payload schema
export const payoutRequestPayloadSchema = object({
  reseller_uuid: string(),
  amount: number(),
  bank_name: string(),
  account_name: string(),
  account_number: string(),
});

// Create reseller request schema
export const createResellerRequestSchema = object({
  user_id: string(),
  name_reseller: string(),
});

// Wallet balance response schema
export const walletBalanceResponseSchema = object({
  mrw_balance: number(),
});

// API response wrappers - removed as they cause TypeScript generic issues
// These can be defined inline where needed if required

// Type exports
export type ResellerData = InferOutput<typeof resellerDataSchema>;
export type ResellerFetchResponse = InferOutput<
  typeof resellerFetchResponseSchema
>;
export type CatalogItem = InferOutput<typeof catalogItemSchema>;
export type CommissionTransaction = InferOutput<
  typeof commissionTransactionSchema
>;
export type PayoutItem = InferOutput<typeof payoutItemSchema>;
export type PayoutRequestPayload = InferOutput<
  typeof payoutRequestPayloadSchema
>;
export type CreateResellerRequest = InferOutput<
  typeof createResellerRequestSchema
>;
export type WalletBalanceResponse = InferOutput<
  typeof walletBalanceResponseSchema
>;

// Status types
export type ResellerStatus = "found" | "requested" | "not_found" | "error";
export type PayoutStatus =
  | "pending"
  | "completed"
  | "failed"
  | "APPROVE"
  | "REJECT";
export type ResellerRequestStatus =
  | { status: "not_yet"; message: string }
  | { status: "already"; message: string }
  | {
      status: "found";
      message: string;
      data: {
        reseller_name: string;
        uuid: string;
        reseller_tier: string;
      };
    };

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
