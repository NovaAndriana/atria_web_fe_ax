import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const areArraysEqual = (a: number[], b: number[]): boolean => {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort((x, y) => x - y);
  const sortedB = [...b].sort((x, y) => x - y);
  return sortedA.every((value, index) => value === sortedB[index]);
};

interface SelectedVouchersStore {
  selectedVoucherIds: number[];
  addVoucher: (voucherId: number) => void;
  removeVoucher: (voucherId: number) => void;
  resetVouchers: () => void;
  syncVouchers: (serverValidatedIds: number[]) => void;
}

export const useSelectedVouchersStore = create<SelectedVouchersStore>()(
  persist(
    (set, get) => ({
      selectedVoucherIds: [],
      addVoucher: (voucherId) =>
        set({ selectedVoucherIds: [...get().selectedVoucherIds, voucherId] }),
      removeVoucher: (voucherId) =>
        set({
          selectedVoucherIds: get().selectedVoucherIds.filter(
            (id) => id !== voucherId
          ),
        }),
      syncVouchers: (serverValidatedIds: number[]) => {
        const currentIds = get().selectedVoucherIds;

        if (!areArraysEqual(currentIds, serverValidatedIds)) {
          set({ selectedVoucherIds: serverValidatedIds });
        }
      },
      resetVouchers: () => set({ selectedVoucherIds: [] }),
    }),
    {
      name: "selected-vouchers-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
