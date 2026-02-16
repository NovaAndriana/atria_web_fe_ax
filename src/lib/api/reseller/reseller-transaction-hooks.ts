"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchWalletBalance,
  fetchCommissionTransactions,
  fetchPayoutHistory,
  requestPayout,
} from "./reseller-api";
import { PayoutRequest } from "./reseller-transaction-schema";

export const resellerTransactionKeys = {
  all: ["reseller-transaction"] as const,
  walletBalance: (id: string) =>
    [...resellerTransactionKeys.all, "wallet-balance", id] as const,
  commissionTransactions: (id: string, params: any) =>
    [
      ...resellerTransactionKeys.all,
      "commission-transactions",
      id,
      params,
    ] as const,
  payoutHistory: (id: string, params: any) =>
    [...resellerTransactionKeys.all, "payout-history", id, params] as const,
};

export function useWalletBalance(resellerUuid: string) {
  return useQuery({
    queryKey: resellerTransactionKeys.walletBalance(resellerUuid),
    queryFn: () => fetchWalletBalance(resellerUuid),
    enabled: !!resellerUuid,
  });
}

export function useCommissionTransactions(
  resellerUuid: string,
  params: { page?: number; limit?: number } = {}
) {
  return useInfiniteQuery({
    queryKey: resellerTransactionKeys.commissionTransactions(
      resellerUuid,
      params
    ),
    queryFn: ({ pageParam = 1 }) =>
      fetchCommissionTransactions(resellerUuid, { ...params, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    enabled: !!resellerUuid,
  });
}

export function usePayoutHistory(
  resellerUuid: string,
  params: { page?: number; limit?: number } = {}
) {
  return useInfiniteQuery({
    queryKey: resellerTransactionKeys.payoutHistory(resellerUuid, params),
    queryFn: ({ pageParam = 1 }) =>
      fetchPayoutHistory(resellerUuid, { ...params, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    enabled: !!resellerUuid,
  });
}

export function useRequestPayout() {
  const queryClient = useQueryClient();

  return useMutation<string, Error, PayoutRequest>({
    mutationFn: requestPayout,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: resellerTransactionKeys.payoutHistory(
          variables.reseller_uuid,
          {}
        ),
      });
      queryClient.invalidateQueries({
        queryKey: resellerTransactionKeys.walletBalance(
          variables.reseller_uuid
        ),
      });
    },
  });
}
