import PromoDetailIndex from "@/components/pages/promo-detail/PromoDetailIndex";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Promo Detail - Atria Furniture",
};

export default async function PromoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PromoDetailIndex promoId={id} />;
}
