// src/lib/api/reseller/reseller-bank-hooks.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchBankAccountsRequest,
  createBankAccountRequest,
  deleteBankAccountRequest,
} from "./reseller-bank-requests";
import {
  getDefaultBankId,
  setDefaultBankId,
  clearDefaultBankId,
} from "@/lib/utils";

export type BankAccount = {
  id: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  is_default?: boolean; // FE-only
};

const qk = {
  bankAccounts: (rid: string) => ["reseller-bank-accounts", rid] as const,
};

function markDefault(list: BankAccount[], defaultId: string | null) {
  return (list ?? []).map((a) => ({ ...a, is_default: !!defaultId && a.id === defaultId }));
}

export function useResellerBankAccounts(resellerUUID: string) {
  return useQuery({
    queryKey: qk.bankAccounts(resellerUUID),
    queryFn: () => fetchBankAccountsRequest(resellerUUID),
    select: (data: BankAccount[]) => {
      const def = getDefaultBankId(resellerUUID);
      const withFlag = markDefault(data || [], def);
      return withFlag.sort((a, b) => Number(b.is_default) - Number(a.is_default));
    },
    enabled: Boolean(resellerUUID),
  });
}

export function useCreateResellerBankAccount(resellerUUID: string) {
  const qc = useQueryClient();
  return useMutation({
    // ⬇️ Kirim reseller_uuid ke BE (default TIDAK dikirim)
    mutationFn: (p: {
      bank_name: string;
      account_number: string;
      account_name: string;
      is_default?: boolean; // FE-only
    }) =>
      createBankAccountRequest({
        bank_name: p.bank_name,
        account_number: p.account_number,
        account_name: p.account_name,
        reseller_uuid: resellerUUID, // <-- ini yang diminta TS
      }),
    onSuccess: async (_created, variables) => {
      // refresh list dari server
      await qc.invalidateQueries({ queryKey: qk.bankAccounts(resellerUUID) });

      // set default di FE jika dicentang / rekening pertama
      const wantDefault = variables?.is_default === true;
      if (wantDefault) {
        const list =
          qc.getQueryData<BankAccount[]>(qk.bankAccounts(resellerUUID)) ?? [];
        const match = list.find(
          (a) =>
            a.account_number === variables.account_number &&
            a.bank_name === variables.bank_name
        );
        if (match) {
          setDefaultBankId(resellerUUID, match.id);
          qc.setQueryData<BankAccount[]>(
            qk.bankAccounts(resellerUUID),
            markDefault(list, match.id).sort(
              (a, b) => Number(b.is_default) - Number(a.is_default)
            )
          );
        }
      }
    },
  });
}

export function useDeleteResellerBankAccount(resellerUUID: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBankAccountRequest(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: qk.bankAccounts(resellerUUID) });
      const prev = qc.getQueryData<BankAccount[]>(qk.bankAccounts(resellerUUID));
      qc.setQueryData<BankAccount[]>(
        qk.bankAccounts(resellerUUID),
        (old = []) => old.filter((a) => a.id !== id)
      );
      return { prev, id };
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk.bankAccounts(resellerUUID), ctx.prev);
    },
    onSuccess: async (_ok, id) => {
      if (getDefaultBankId(resellerUUID) === id) clearDefaultBankId(resellerUUID);
      await qc.invalidateQueries({ queryKey: qk.bankAccounts(resellerUUID) });
    },
  });
}
