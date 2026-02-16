"use client";

import { TProduct } from "@/lib/api/product/product-schema";
import ProductCard from "../../products/ProductCard";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { generateProductsDetailLink } from "@/utils/url";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useStoreStore } from "@/stores/store";

type TProductPage = {
  data: TProduct[];
  pagination: {
    hasNextPage: boolean;
    nextCursor?: number;
  };
};

export default function RecommendedProductsSection() {
  const { data: userSession } = useSession();
  const { selectedStore } = useStoreStore();
  const tl = useTranslations();

  const {
    data: recommendedProducts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isError,
  } = useInfiniteQuery<TProductPage, Error>({
    queryKey: [
      "home-recommended-products-section",
      userSession?.user?.id,
      selectedStore?.no,
    ],
    queryFn: async ({ pageParam = 1 }) => {
      const storePart =
        selectedStore?.no && selectedStore.no > 0
          ? `&storeNo=${selectedStore.no}`
          : "";
      const userPart = userSession?.user?.id
        ? `&userId=${userSession.user.id}`
        : "";

      const res = (await atriaApiClient.web.public
        .get(
          `product/home-recommendation?limit=20&cursor=${pageParam}${userPart}${storePart}`
        )
        .json()) as any;

      return {
        data: res.data as TProduct[],
        pagination: res.pagination,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
  });

  const isMaxPage = recommendedProducts?.pageParams.length
    ? recommendedProducts.pageParams.length > 8
    : false;

  const products = recommendedProducts?.pages.flatMap((p) => p.data) ?? [];

  return (
    <div className="w-full flex flex-col items-start px-4 md:px-0">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2 md:mb-6 text-center lg:text-left">
        {tl("Pages.home.recommendedProducts.title")}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4 w-full">
        {products.map((product, idx) => (
          <ProductCard
            isReseller={true}
            key={`${
              product.mp_product_id ||
              product.mp_product_uuid ||
              product.mp_product_sku
            }-${idx}`}
            product={product}
            linkTo={generateProductsDetailLink({
              name: product.mp_product_name,
              storeNo: product.mp_product_store_no,
              sku: product.mp_product_sku,
            })}
          />
        ))}
      </div>

      <div className="w-full flex flex-col items-center gap-5 justify-center mt-8">
        {isFetchingNextPage && <Spinner />}

        {!isFetchingNextPage && hasNextPage && !isMaxPage && (
          <Button
            onClick={() => fetchNextPage()}
            variant="outline_black"
            className="px-6 h-10 w-auto shadow-sm text-sm rounded-full"
          >
            {tl("Pages.userDashboard.recommendedProducts.loadMore")}
          </Button>
        )}

        {!hasNextPage && !isFetchingNextPage && products.length > 0 && (
          <p className="text-gray-500">Kamu telah melihat semua produk!</p>
        )}

        {isError && (
          <p className="text-red-500 bg-red-50 px-2 py-1 rounded-sm text-sm">
            Tidak bisa memuat produk, mohon coba lagi nanti.
          </p>
        )}
      </div>
    </div>
  );
}
