// src/lib/api/reseller/bank-accounts.form.ts
import { z } from "zod";

export const createResellerBankAccountForm = z.object({
  bank_code: z.string().min(1),
  account_number: z.string().min(6),
  account_holder_name: z.string().min(2),
  is_default: z.boolean().optional(), // FE-only
});

export type TCreateResellerBankAccountForm = z.infer<
  typeof createResellerBankAccountForm
>;
