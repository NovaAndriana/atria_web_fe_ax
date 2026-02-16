import { ResellerTransactionIndex } from "@/components/pages/reseller/transaction/ResellerTransactionIndex";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reseller Transaction - Atria Furniture",
};
export default function ResellerCatalogPage() {
  return (
    <main>
      <ResellerTransactionIndex />
    </main>
  );
}
