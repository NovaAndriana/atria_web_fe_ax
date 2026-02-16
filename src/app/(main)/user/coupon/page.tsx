import VoucherCouponIndex from "@/components/pages/user/coupon/CouponIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Coupon - Atria Furniture",
};

export default async function VoucherPage() {
  await requireAuth();

  return <VoucherCouponIndex />;
}
