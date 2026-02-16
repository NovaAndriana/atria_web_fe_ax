// src/lib/api/reseller/use-reseller-status.ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { checkResellerStatus } from "./reseller-api";
import type { ResellerRequestStatus } from "./reseller-schema";

export const resellerKeys = {
  root: ["reseller"] as const,
  check: (id: string) => [...resellerKeys.root, "check", id] as const,
};

type DerivedStatus = {
  raw?: ResellerRequestStatus;
  isReseller: boolean;
  isPending: boolean;
  isNotYet: boolean;
  resellerUuid?: string;
};

export function useResellerStatus(userUuid?: string) {
  return useQuery<ResellerRequestStatus, Error, DerivedStatus>({
    queryKey: userUuid ? resellerKeys.check(userUuid) : ["reseller", "check", "noop"],
    queryFn: () => checkResellerStatus(userUuid!),
    enabled: !!userUuid,
    staleTime: 5 * 60 * 1000,
    select: (raw) => ({
      raw,
      isReseller: raw.status === "found",
      isPending: raw.status === "already",
      isNotYet: raw.status === "not_yet",
      resellerUuid: raw.status === "found" ? raw.data.uuid : undefined,
    }),
  });
}
