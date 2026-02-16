import ResellersIndex from "@/components/pages/reseller/ResellersIndex";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affiliate - Atria Furniture",
};

export default function ResellerPage() {
  return (
    <div>
      <ResellersIndex />
    </div>
  );
}
