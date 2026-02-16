import { z } from "zod";

export const commissionTransactionItemSchema = z.object({
  mor_order_uuid: z.string(),
  mor_reseller_uuid: z.string(),
  mor_reseller_name: z.string().nullable(),
  mor_total_amount: z.number(),
  mor_created_date: z.string(),
  mor_product_name: z.string(),
  mor_product_price: z.number(),
  mor_product_sku: z.string(),
  mor_total_amount_commission: z.number(),
});

export type CommissionTransactionItem = z.infer<
  typeof commissionTransactionItemSchema
>;

export const commissionTransactionResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    transaction: z.array(commissionTransactionItemSchema),
  }),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  length: z.number(),
});

export const payoutItemSchema = z.object({
  mwr_uuid: z.string(),
  mwr_reseller_uuid: z.string(),
  mwr_amount: z.number(),
  mwr_bank_name: z.string(),
  mwr_account_name: z.string(),
  mwr_status: z.enum(["pending", "completed", "failed", "APPROVE", "REJECT"]),
  mwr_created_date: z.string(),
  mwr_account_number: z.string().optional(),
});

export type PayoutItem = z.infer<typeof payoutItemSchema>;

export const payoutHistoryResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    transaction: z.array(payoutItemSchema),
  }),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  length: z.number(),
});

export const payoutRequestSchema = z.object({
  reseller_uuid: z.string(),
  amount: z.number(),
  bank_name: z.string(),
  account_name: z.string(),
  account_number: z.string(),
});

export type PayoutRequest = z.infer<typeof payoutRequestSchema>;

export const walletBalanceSchema = z.object({
  mrw_balance: z.number(),
});

export const walletBalanceResponseSchema = z.object({
  message: z.string(),
  data: walletBalanceSchema,
});

export type WalletBalance = z.infer<typeof walletBalanceSchema>;
