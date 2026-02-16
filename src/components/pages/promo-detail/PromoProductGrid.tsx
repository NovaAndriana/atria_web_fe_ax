"use client";

import React from "react";
import { TProduct } from "@/lib/api/product/product-schema";
import { generateProductsDetailLink } from "@/utils/url";
import { Button } from "@/components/ui/button";
import { CircleX, Frown } from "lucide-react";
import ProductGridSkeleton from "../products/ProductGridSkeleton";
import ProductCard from "../products/ProductCard";

type ProductGridProps = {
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  products: (TProduct & {
    mp_is_eligible?: boolean;
    mp_is_eligible_for_promo?: boolean;
  })[];
  refetch: () => void;
};

export default function PromoProductGrid({
  isLoading,
  isError,
  products,
  refetch,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductGridSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 min-h-[35rem] w-full">
        <h3 className="text-xl font-semibold text-gray-800">
          Oops! Ada Kesalahan
        </h3>
        <p className="mt-2 text-sm text-gray-600 max-w-sm">
          {"Kita tidak bisa menampilkan produk untuk saat ini"}
        </p>
        <Button onClick={() => refetch()} className="mt-6" variant="outline">
          Coba Lagi
        </Button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed rounded-sm w-full">
        <CircleX className="w-16 h-16 text-gray-500 mb-4" />
        <h3 className="text-xl font-semibold">
          Tidak ada produk yang ditemukan
        </h3>
        <p className="mt-2 text-sm text-gray-500">Coba lagi sesaat</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 w-full">
      {products.map((product, idx) => {
        return (
          <ProductCard
            isReseller={true}
            key={`${product.mp_product_uuid ?? product.mp_product_sku}-${idx}`}
            product={product}
            linkTo={generateProductsDetailLink({
              name: product.mp_product_name,
              storeNo: product.mp_product_store_no,
              sku: product.mp_product_sku,
            })}
            isPromoDetail
            isCompact
          />
        );
      })}
    </div>
  );
}
