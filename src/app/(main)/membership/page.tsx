import MembershipIndex from "@/components/pages/membership/MembershipIndex";
import { requireAuth, requireMembership } from "@/lib/auth/actions";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Membership - Atria Furniture",
};

export default async function MembershipPage() {
  await requireAuth();
  await requireMembership();

  return <MembershipIndex />;
}
