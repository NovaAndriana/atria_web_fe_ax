"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { getFlashSale } from "@/lib/api/promo/promo-api";
import { useUser } from "@/lib/api/user/user-hooks";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/components/pages/products/ProductCard";
import FlashSaleCountdown from "./FlashSaleCountdown";
import { generateCloudfrontUrl, generateProductsDetailLink } from "@/utils/url";
import { useStoreStore } from "@/stores/store";

function FlashSaleSkeletonCard() {
  return (
    <div className="bg-white rounded-sm border border-gray-100 p-3 space-y-3">
      <Skeleton className="w-full aspect-square rounded-sm" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

function FlashSaleLoadingSkeleton() {
  return (
    <div className="w-full flex justify-center py-6 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-7xl">
        <div className="w-full rounded-sm border border-gray-200 bg-white p-4 md:p-6">
          <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
            <Skeleton className="w-12 h-12 md:w-[60px] md:h-[30px] rounded" />
            <Skeleton className="h-6 w-36 md:w-48" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <FlashSaleSkeletonCard key={idx} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FlashSaleSection() {
  const { data: user } = useUser();
  const { data: session } = useSession();
  const { selectedStore } = useStoreStore();

  const {
    data: flashSaleData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["promo-flash-sale", user, session, selectedStore?.no],
    queryFn: () =>
      getFlashSale({
        isUser: !!user?.id && !!session?.user,
        storeNo: selectedStore?.no?.toString(),
      }),
    enabled: !!selectedStore?.no,
    refetchInterval: 60 * 1000,
  });

  if (isLoading) {
    return <FlashSaleLoadingSkeleton />;
  }

  if (
    error ||
    !flashSaleData ||
    !flashSaleData.products?.length ||
    !flashSaleData.isEligible
  ) {
    return null;
  }

  const isFlashSaleEnded =
    flashSaleData?.endDate && new Date() > new Date(flashSaleData.endDate);

  return (
    <div className="w-full flex justify-center py-6 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-7xl">
        <div className="w-full rounded-sm bg-white relative overflow-hidden">
          {isFlashSaleEnded && (
            <div className="absolute inset-0 bg-gray-50/50 pointer-events-none" />
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10 bg-sunshine px-5 py-4">
            <div className="flex items-center gap-3">
              <Image
                src={generateCloudfrontUrl(
                  "/web-assets/images/flash-sale-large.png"
                )}
                width={48}
                height={48}
                alt="Flash Sale"
                className="object-contain w-10 h-10 md:w-12 md:h-12"
                priority
              />
              <div>
                <h2 className="text-lg md:text-xl font-semibold text-gray-900">
                  Flash Sale
                </h2>
              </div>
              {!isFlashSaleEnded && flashSaleData?.endDate && (
                <div className="flex items-center gap-2">
                  <FlashSaleCountdown targetDate={flashSaleData.endDate} />
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto self-end sm:self-center">
              {flashSaleData?.promoId && (
                <Link
                  href={`/promo-detail/${flashSaleData.promoId}`}
                  className="text-sm font-semibold text-gray-600 hover:text-gray-800 transition-colors whitespace-nowrap"
                >
                  Lihat Semua
                </Link>
              )}
            </div>
          </div>

          <div className="px-4 pt-6 md:pt-8 relative z-10 bg-gray-50">
            <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-thin">
              {flashSaleData.products.map((product: any, idx: number) => {
                const linkTo = generateProductsDetailLink({
                  name: product.mp_product_name,
                  storeNo: product.mp_product_store_no,
                  sku: product.mp_product_sku,
                });
                return (
                  <div
                    key={`${product.mp_product_id}`}
                    className={`relative transition-all duration-300 w-48 md:w-56 flex-shrink-0 ${
                      isFlashSaleEnded ? "pointer-events-none" : ""
                    }`}
                  >
                    <ProductCard
                      isReseller={true}
                      product={product}
                      linkTo={linkTo}
                      isPromoDetail
                    />

                    {isFlashSaleEnded && (
                      <div className="absolute inset-0 bg-black/30 rounded-sm flex items-center justify-center backdrop-blur-sm">
                        <div className="bg-white/95 px-4 py-2 rounded-full shadow-md">
                          <span className="text-sm font-semibold text-gray-700">
                            Sale Ended
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
