"use client";

import { atriaApiClient } from "@/lib/api/atria-api-client";
import { useQuery } from "@tanstack/react-query";
import ProductCard from "../ProductCard";
import { TProduct } from "@/lib/api/product/product-schema";
import { generateProductsDetailLink } from "@/utils/url";
import { Package } from "lucide-react";
import ProductGridSkeleton from "../ProductGridSkeleton";
import { useTranslations } from "next-intl";
import { useUser } from "@/lib/api/user/user-hooks";

export default function RelatedProducts({
  storeNo,
  sku,
  category,
}: {
  storeNo: string;
  sku: string;
  category: string;
}) {
  const tl = useTranslations();
  const { data: user } = useUser();

  const { data: relatedProducts, isLoading } = useQuery({
    queryKey: ["product-detail-related", storeNo, sku, category, user?.id],
    queryFn: async () => {
      const res = (await atriaApiClient.web.public
        .get(
          `product/detail/${storeNo}/${sku}/${category}/related${
            user ? `?userId=${user.id}` : ""
          }`
        )
        .json()) as any;
      return res.data as TProduct[];
    },
    refetchOnMount: false,
  });

  const productsToShow: TProduct[] = relatedProducts || [];

  return (
    <div className="px-4 md:px-0 w-full">
      <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-6">
        {tl("Pages.productDetail.relatedProducts.title")}
      </h2>

      {isLoading ? (
        <ProductGridSkeleton className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-5" />
      ) : productsToShow.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4">
          {productsToShow.map((product, idx) => (
            <ProductCard
              isReseller={true}
              key={`${
                product.mp_product_uuid ?? product.mp_product_sku
              }-${idx}`}
              product={product}
              linkTo={generateProductsDetailLink({
                name: product.mp_product_name,
                storeNo: product.mp_product_store_no,
                sku: product.mp_product_sku,
              })}
              isCompact
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-12">
          <Package className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground">
            {tl("Pages.productDetail.relatedProducts.noProductsTitle")}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground/80">
            {tl("Pages.productDetail.relatedProducts.noProductsDescription")}
          </p>
        </div>
      )}
    </div>
  );
}
