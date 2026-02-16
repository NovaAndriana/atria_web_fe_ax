import PendingPaymentIndex from "@/components/pages/user/pending-payment/PendingPaymentIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pending Payment - Atria Furniture",
};

export default async function PendingPaymentPage() {
  await requireAuth();

  return <PendingPaymentIndex />;
}
