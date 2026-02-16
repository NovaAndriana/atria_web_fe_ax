"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllNaviCategory } from "./category-api";

// Query keys
export const categoryKeys = {
  all: ["category"] as const,
  naviList: () => [...categoryKeys.all, "navi"] as const,
};

/**
 * Hook to fetch all navigation categories
 */
export function useNaviCategories(enabled = true) {
  return useQuery({
    queryKey: categoryKeys.naviList(),
    queryFn: getAllNaviCategory,
    enabled: enabled,
  });
}
