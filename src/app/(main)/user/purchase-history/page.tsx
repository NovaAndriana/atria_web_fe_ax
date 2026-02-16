import PurchaseHistoryIndex from "@/components/pages/user/purchase-history/PurchaseHistoryIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Purchase History - Atria Furniture",
};

export default async function PurchaseHistoryPage() {
  await requireAuth();

  return <PurchaseHistoryIndex />;
}
