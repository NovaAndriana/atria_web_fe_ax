import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getApplicableVouchers,
  getCoupons,
  getVouchers,
  selectVoucher,
} from "./voucher-api";
import { VoucherList } from "./voucher-schema";

export const VOUCHERS_QUERY_KEY = "vouchers";

export function useVouchers() {
  return useQuery<VoucherList, Error>({
    queryKey: [VOUCHERS_QUERY_KEY],
    queryFn: getVouchers,
  });
}

export function useCoupons() {
  return useQuery<VoucherList, Error>({
    queryKey: [VOUCHERS_QUERY_KEY, "coupons"],
    queryFn: getCoupons,
  });
}

export function useApplicableVouchers(
  {
    selectedVoucherIds,
  }: {
    selectedVoucherIds: number[];
  },
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: [
      VOUCHERS_QUERY_KEY,
      "applicable",
      ...selectedVoucherIds.join(",").split(","),
    ],
    queryFn: () =>
      getApplicableVouchers({
        selectedVoucherIds: selectedVoucherIds,
      }),
    enabled: options?.enabled ?? false,
    placeholderData: keepPreviousData,
  });
}

export function useSelectVoucher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { voucherId: number; isSelected: boolean }) =>
      selectVoucher(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [VOUCHERS_QUERY_KEY, "applicable"],
      });
      queryClient.invalidateQueries({ queryKey: ["cart-summary"] });
    },
  });
}
