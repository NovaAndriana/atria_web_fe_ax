import OrderDetailIndex from "@/components/pages/order/OrderDetailIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Details - Atria Furniture",
};

export default async function OrderDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; type?: string }>;
}) {
  await requireAuth();

  const { orderId, type } = await searchParams;

  // Validate required query parameters
  if (!orderId || !type) {
    redirect("/user/pending-payment");
  }

  return <OrderDetailIndex orderId={orderId} type={type} />;
}
