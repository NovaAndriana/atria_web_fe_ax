import WishlistIndex from "@/components/pages/user/wishlist/WishlistIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wishlist - Atria Furniture",
};

export default async function WishlistPage() {
  await requireAuth();

  return <WishlistIndex />;
}
