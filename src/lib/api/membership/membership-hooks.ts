import { useQuery } from "@tanstack/react-query";
import { getMembershipInfo } from "./membership-api";
import { useSession } from "next-auth/react";

const membershipKeys = {
  all: ["membership"] as const,
  info: () => [...membershipKeys.all, "info"] as const,
};

export function useMembershipInfo() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: membershipKeys.info(),
    queryFn: getMembershipInfo,
    enabled: !!session,
  });
}
