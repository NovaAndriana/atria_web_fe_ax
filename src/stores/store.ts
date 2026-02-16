"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface StoreState {
  selectedStore: { name: string; no: number };
  setSelectedStore: (store: { name: string; no: number }) => void;
}

export const useStoreStore = create<StoreState>()(
  persist(
    (set) => ({
      selectedStore: { name: "", no: 0 },
      setSelectedStore: (store) => set({ selectedStore: store }),
    }),
    {
      name: "store-list-state",
    }
  )
);
