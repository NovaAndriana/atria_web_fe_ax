import VoucherIndex from "@/components/pages/user/voucher/VoucherIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Voucher - Atria Furniture",
};

export default async function VoucherPage() {
  await requireAuth();

  return <VoucherIndex />;
}
