import AddressIndex from "@/components/pages/user/address/AddressIndex";
import { requireAuth } from "@/lib/auth/actions";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Alamat - Atria Furniture",
};

export default async function UserAddressPage() {
  await requireAuth();
  return <AddressIndex />;
}
