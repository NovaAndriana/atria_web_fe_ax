import ResellerCatalogIndex from "@/components/pages/reseller/catalog/ResellerCatalogIndex";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reseller Catalog - Atria Furniture",
};

export default function ResellerCatalogPage() {
  return <ResellerCatalogIndex />;
}
