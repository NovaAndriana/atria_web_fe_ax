import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface PointsState {
  pointsToRedeem: string;
  setPointsToRedeem: (points: string) => void;
  clearPointsToRedeem: () => void;
}

export const usePointsStore = create(
  persist<PointsState>(
    (set) => ({
      pointsToRedeem: "",
      setPointsToRedeem: (points) => set({ pointsToRedeem: points }),
      clearPointsToRedeem: () => set({ pointsToRedeem: "" }),
    }),
    {
      name: "points-to-redeem-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
