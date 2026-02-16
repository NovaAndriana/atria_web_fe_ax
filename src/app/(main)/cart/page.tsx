import CartIndex from "@/components/pages/cart/CartIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Keranjang - Atria Furniture",
  description: "Kelola item di keranjang Anda sebelum checkout.",
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  await requireAuth("/login");

  return (
    <div className="w-full flex flex-col items-center px-4 md:px-12">
      <div className="w-full max-w-7xl py-8 md:py-14 flex flex-col">
        <CartIndex />
      </div>
    </div>
  );
}
