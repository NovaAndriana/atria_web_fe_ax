"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllCarousel } from "./carousel-api";

// Query keys
export const carouselKeys = {
  all: ["carousel"] as const,
  list: () => [...carouselKeys.all, "list"] as const,
};

/**
 * Hook to fetch all carousel data
 */
export function useCarousel(enabled = true) {
  return useQuery({
    queryKey: carouselKeys.list(),
    queryFn: getAllCarousel,
    enabled: enabled,
  });
}
