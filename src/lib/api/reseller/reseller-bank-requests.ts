// src/lib/api/reseller/reseller-bank-requests.ts
import { atriaApiClient } from "@/lib/api/atria-api-client";

export type BankAccount = {
  id: string;
  bank_name: string;
  account_number: string;
  account_name: string;
};

export type CreateBankAccountPayload = {
  bank_name: string;        // kirim NAMA bank ke BE
  account_number: string;
  account_name: string;
};

// GET /reseller/list-bank-account?reseller_uuid=...
export async function fetchBankAccountsRequest(
  resellerUUID: string
): Promise<BankAccount[]> {
  const res = await atriaApiClient.web
    .get("reseller/list-bank-account", { searchParams: { reseller_uuid: resellerUUID } })
    .json<{ data: BankAccount[] }>();
  return res?.data ?? [];
}

// POST /reseller/create-bank-account
export async function createBankAccountRequest(
  payload: CreateBankAccountPayload & { reseller_uuid: string }
): Promise<BankAccount> {
  const res = await atriaApiClient.web
    .post("reseller/create-bank-account", { json: payload })
    .json<{ data: BankAccount }>();
  return res.data;
}

// DELETE /reseller/delete-bank-account/:id
export async function deleteBankAccountRequest(id: string): Promise<void> {
  await atriaApiClient.web.delete(`reseller/delete-bank-account/${id}`);
}
