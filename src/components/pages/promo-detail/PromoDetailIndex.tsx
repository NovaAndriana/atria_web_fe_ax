"use client";

import { getProductsByPromo } from "@/lib/api/product/product-api";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useStoreStore } from "@/stores/store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Store } from "lucide-react";
import Image from "next/image";
import PromoProductGrid from "./PromoProductGrid";
import FlashSaleHeader from "./FlashSaleHeader";
import ProductPagination from "../products/ProductPagination";

type TFilters = {
  productName: string;
  sortBy: string;
  priceRange: [number, number];
  inStock: boolean;
  minRating: number;
  limit: number;
};

const INITIAL_FILTERS = {
  limit: 15,
};

export default function PromoDetailIndex({ promoId }: { promoId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations();
  const pathname = usePathname();
  const { selectedStore } = useStoreStore();

  const [currentPage, setCurrentPage] = useState(
    () => Number(searchParams.get("page")) || 1
  );
  const searchFilters = useMemo(() => {
    return {
      limit: Number(searchParams.get("limit")) || INITIAL_FILTERS.limit,
    };
  }, [searchParams]);

  const [sortBy] = useState(() => searchParams.get("sort") || "featured");

  const {
    data: promoData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "products-by-promo",
      promoId,
      currentPage,
      sortBy,
      searchFilters.limit,
      selectedStore?.no,
    ],
    queryFn: () =>
      getProductsByPromo({
        promoId,
        cursor: currentPage.toString(),
        limit: searchFilters.limit.toString(),
        storeNo: selectedStore?.no,
      }),
  });

  const { data } = promoData || {};
  const promoDetail = data?.promoDetail;
  const flashSaleInfo = promoDetail?.flashSaleInfo;

  const currentItemCount = data?.products.length || 0;
  const pagination = promoData?.pagination;
  const totalPages = pagination?.totalPages || 1;
  const totalProducts = pagination?.totalRecords || 0;

  const handleFilterChange = useCallback(
    (newFilters: Partial<TFilters>) => {
      const params = new URLSearchParams(searchParams.toString());
      const updatedFilters = { ...searchFilters, ...newFilters };

      params.set("limit", String(updatedFilters.limit));

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchFilters, pathname, router, searchParams]
  );

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const newPage = Number(params.get("page")) || 1;
    if (newPage !== currentPage) {
      setCurrentPage(newPage);
    }
  }, [searchParams, currentPage]);

  const handleCountdownComplete = () => {
    refetch();
  };

  const onPageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.replace(`${pathname}?${params.toString()}`, { scroll: true });
  };

  if (isLoading || isFetching) {
    return (
      <div className="w-full min-h-screen flex flex-col items-center bg-white">
        <div className="w-full max-w-7xl flex flex-col items-start">
          {/* Flash Sale Header Skeleton OR Regular Promotion Header Skeleton */}
          <div className="w-full">
            {/* This could be either FlashSaleHeader or regular promotion header */}
            <div className="px-5 md:px-12 w-full bg-white flex flex-col-reverse md:flex-row items-start md:items-center gap-12 justify-between py-8 md:py-12">
              <div className="max-w-3xl flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <Skeleton className="w-24 h-4" />
                </div>
                <Skeleton className="w-full max-w-2xl h-12 md:h-16 mb-4" />
              </div>
              {/* Banner image skeleton */}
              <div className="relative w-full md:w-1/4 h-28 md:h-56">
                <Skeleton className="w-full h-full rounded-sm" />
              </div>
            </div>
          </div>

          {/* Description skeleton */}
          <div className="px-5 md:px-12 pb-8 w-full text-center">
            <Skeleton className="w-3/4 max-w-2xl h-6 mx-auto mb-2" />
            <Skeleton className="w-1/2 max-w-xl h-6 mx-auto" />
          </div>

          {/* Products section */}
          <div className="px-5 md:px-12 pb-8 bg-white w-full">
            {/* Products count and filters skeleton */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-3">
                <Skeleton className="w-48 h-4" />
              </div>
            </div>

            {/* Product grid skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: searchFilters.limit }).map((_, index) => (
                <div key={index} className="space-y-3">
                  <Skeleton className="aspect-square rounded-sm" />
                  <div className="space-y-2">
                    <Skeleton className="w-full h-4" />
                    <Skeleton className="w-3/4 h-4" />
                    <Skeleton className="w-1/2 h-5" />
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination skeleton */}
            <div className="flex justify-center mt-12">
              <div className="flex items-center gap-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="w-8 h-8" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!promoData || promoData?.data?.products?.length === 0) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center overflow-x-hidden px-5 md:px-12 py-8 md:py-12 gap-6">
        <Store className="w-16 h-16 text-gray-400" />
        <div className="text-center max-w-md space-y-2">
          <h2 className="text-2xl font-semibold text-gray-900">
            {t("Pages.promoDetail.promoNotAvailableInStore")}
          </h2>
          <p className="text-gray-600">Promo ini tidak tersedia</p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          {t("Pages.promoDetail.backToHome")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-white">
      <div className="w-full max-w-7xl flex flex-col items-start">
        {flashSaleInfo ? (
          <FlashSaleHeader
            flashSaleInfo={flashSaleInfo}
            onCountdownComplete={handleCountdownComplete}
          />
        ) : (
          <div className="px-5 md:px-12 w-full bg-white flex flex-col-reverse md:flex-row items-start md:items-center gap-12 justify-between">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-slate-600 text-sm font-medium">
                  Produk Promosi
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-slate-900 mb-4">
                {promoDetail?.mpd_name || "Special Promotion"}
              </h1>
            </div>
            {promoDetail?.mpd_banner_image_url && (
              <div className="relative w-full md:w-1/4 h-28 md:h-56 overflow-hidden">
                <Image
                  src={promoDetail.mpd_banner_image_url}
                  alt={promoDetail.mpd_name || "Promotion banner"}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            )}
          </div>
        )}

        {promoDetail?.mpd_description && (
          <div className="px-5 md:px-12 pb-8 text-center text-lg text-slate-700">
            {promoDetail.mpd_description}
          </div>
        )}

        <div className="px-5 md:px-12 pb-8 bg-white w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <p className="text-sm text-gray-600">
                {t("Pages.promoDetail.showing")}
                <span className="font-semibold text-gray-900 mx-1">
                  {currentItemCount}
                </span>
                dari
                <span className="font-semibold text-gray-900 mx-1">
                  {totalProducts}
                </span>
                {t("Pages.promoDetail.products")}
              </p>
            </div>
          </div>

          <PromoProductGrid
            isLoading={isLoading}
            isError={isError}
            error={error}
            products={data?.products || ([] as any)}
            refetch={refetch}
          />

          <ProductPagination
            className="mt-12"
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            limit={searchFilters.limit}
            onLimitChange={(limit) => handleFilterChange({ limit })}
          />
        </div>
      </div>
    </div>
  );
}
