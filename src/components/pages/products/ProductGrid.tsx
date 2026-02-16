"use client";

import React from "react";
import { TProduct } from "@/lib/api/product/product-schema";
import { generateProductsDetailLink } from "@/utils/url";
import { Button } from "@/components/ui/button";
import { Frown } from "lucide-react";
import ProductGridSkeleton from "./ProductGridSkeleton";
import ProductCard from "./ProductCard";

type ProductGridProps = {
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  products: TProduct[];
  refetch: () => void;
  skeletonClassName?: string;
};

export default function ProductGrid({
  isLoading,
  isError,
  products,
  refetch,
  skeletonClassName,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductGridSkeleton className={skeletonClassName} />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 min-h-[35rem]">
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
      <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed rounded-sm">
        <Frown className="w-16 h-16 text-gray-500 mb-4" />
        <h3 className="text-xl font-semibold">No Products Found</h3>
        <p className="mt-2 text-sm text-gray-500">
          Try adjusting your filters or check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2 md:gap-4">
      {products.map((product, idx) => (
        <ProductCard
          isReseller={true}
          key={`${product.mp_product_uuid ?? product.mp_product_sku}-${idx}`}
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
  );
}
