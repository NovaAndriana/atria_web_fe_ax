import ProductSearchList from "@/components/pages/products/ProductSearchList";
import { Button } from "@/components/ui/button";
import { getTranslations } from "next-intl/server";
import { CircleX } from "lucide-react";
import Link from "next/link";

export const generateMetadata = async ({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) => {
  const resolvedSearchParams = await searchParams;

  return {
    title: `${
      resolvedSearchParams?.q
        ? `Mencari ${resolvedSearchParams?.q || "Produck"}`
        : "Search"
    } | Atria E-Commerce | Belanja Furniture Premium Online`,
  };
};

function SearchResults({
  searchParams,
  tl,
}: {
  searchParams: { q?: string };
  tl: any;
}) {
  const searchQuery = searchParams.q || "";

  if (!searchQuery) {
    return (
      <div className="w-full h-[calc(100vh-150px)] flex flex-col items-center justify-center overflow-x-hidden px-5 md:px-12">
        <div className="w-full max-w-7xl flex flex-col items-center justify-center">
          <CircleX className="w-10 h-10 text-gray-400" />
          <h1 className="text-2xl font-semibold text-foreground mt-4">
            {tl("noResults")}
          </h1>
          <p className="text-sm text-gray-500 mt-2 text-center max-w-md">
            {tl("noResultsDescription")}
          </p>
          <Link href="/">
            <Button variant="default_black" className="mt-4">
              {tl("backToHome")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center overflow-x-hidden px-5 md:px-12">
      <div
        id="product-search"
        className="w-full flex justify-center py-8 md:py-14"
      >
        <div className="w-full max-w-7xl">
          <ProductSearchList searchQuery={searchQuery} />
        </div>
      </div>
    </div>
  );
}

export default async function ProductSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const tl = await getTranslations("Pages.products.search");

  return <SearchResults searchParams={resolvedSearchParams} tl={tl} />;
}
