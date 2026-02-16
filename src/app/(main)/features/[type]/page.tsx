import FeaturesIndex from "@/components/pages/features/FeaturesIndex";
import { atriaApiClientServer } from "@/lib/api/atria-api-server";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Penawaran - Atria Furniture",
};

const getFeature = async (type: string) => {
  const res = (await atriaApiClientServer.web.public
    .get(`promo/features/${type}`)
    .json()) as any;

  return res.data;
};

export default async function FeaturesPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const features = await getFeature(type);

  if (!features || features.length === 0) {
    redirect("/");
  }

  return <FeaturesIndex features={features} />;
}
