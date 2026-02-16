import PaymentIndex from "@/components/pages/checkout/PaymentIndex";
import { atriaApiClientServer } from "@/lib/api/atria-api-server";
import { requireAuth } from "@/lib/auth/actions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const getOrderPaymentStatus = async (orderId: string) => {
  const response = (await atriaApiClientServer.web
    .get(`order/payment/status/${orderId}`)
    .json()) as any;
  return response.data;
};

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id: string }>;
}) {
  await requireAuth("/checkout");

  const { order_id } = await searchParams;

  if (!order_id || order_id === "") {
    redirect("/");
  }

  const orderStatus = await getOrderPaymentStatus(order_id);

  return (
    <PaymentIndex
      orderId={order_id}
      orderStatusNumber={orderStatus?.orderStatus ?? 0}
    />
  );
}
