import ProductsDetailIndex from "@/components/pages/products/detail/ProductsDetailIndex";
import { unslugify } from "@/utils/string";

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ detail: string[] }>;
}) => {
  const { detail } = await params;
  const [_, __, name] = detail;

  return {
    title: `${unslugify(name) || "-"} | Atria Furniture`,
  };
};

export default async function ProductsDetailPage({
  params,
}: {
  params: Promise<{ detail: string[] }>;
}) {
  const { detail } = await params;
  const [storeNo, sku] = detail;

  return (
    <div className="w-full min-h-screen flex flex-col items-center overflow-x-hidden">
      <div className="w-full max-w-7xl md:py-14">
        <ProductsDetailIndex sku={sku} storeNo={storeNo} />
      </div>
    </div>
  );
}
