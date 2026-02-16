import { checkMembershipStatus } from "@/lib/api/membership/membership-actions";
import MembershipRegisterIndex from "@/components/pages/membership/register/MembershipRegisterIndex";
import MembershipRegisterPayment from "@/components/pages/membership/register/MembershipRegisterPayment";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Membership Register - Atria Furniture",
};

export default async function MembershipRegisterPage() {
  const status = await checkMembershipStatus();

  if (status === "ACTIVE") {
    redirect("/membership");
  }

  if (status === "PENDING_PAYMENT") {
    return <MembershipRegisterPayment />;
  }

  return <MembershipRegisterIndex />;
}
