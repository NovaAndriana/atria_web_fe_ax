import ProductList from "@/components/pages/products/ProductList";

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ category: string[] }>;
}) => {
  const { category } = await params;
  const [divisionName, categoryName, groupName] = category;

  return {
    title: `${
      groupName || categoryName || divisionName || "Category"
    } | Atria E-Commerce | Belanja Furniture Premium Online`,
  };
};

export default async function ProductsCategoryPage({
  params,
}: {
  params: Promise<{ category: string[] }>;
}) {
  const { category } = await params;
  const [divisionName, categoryName, groupName] = category;

  return (
    <div className="w-full min-h-screen flex flex-col items-center overflow-x-hidden5 px-5 md:px-12">
      <div
        id="product-list"
        className="w-full flex justify-center py-8 md:py-14"
      >
        <div className="w-full max-w-7xl">
          <ProductList
            divisionName={divisionName}
            categoryName={categoryName}
            groupName={groupName}
          />
        </div>
      </div>
    </div>
  );
}
