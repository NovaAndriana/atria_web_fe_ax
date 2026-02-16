import CheckoutIndex from "@/components/pages/checkout/CheckoutIndex";
import { requireFilledCart } from "@/lib/api/cart/cart-actions";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout - Atria Furniture",
  description: "Checkout item di keranjang Anda untuk menyelesaikan pembelian.",
};

export default async function CheckoutPage() {
  await requireAuth("/cart");
  await requireFilledCart();

  return (
    <div className="w-full flex flex-col items-center px-4 md:px-12 bg-white">
      <div className="w-full max-w-7xl py-6 flex flex-col">
        <CheckoutIndex />
      </div>
    </div>
  );
}
