"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPromotionCatalog } from "@/lib/api/promo/promo-api";
import { useUser } from "@/lib/api/user/user-hooks";
import { useTranslations } from "next-intl";
import { useStoreStore } from "@/stores/store";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Link from "next/link";

const LazySlickSlider = dynamic(() => import("./SlickSlider"), {
  ssr: false,
});

export default function CatalogsSection() {
  const t = useTranslations();
  const { selectedStore } = useStoreStore();
  const { data: user } = useUser();
  const { data: session } = useSession();

  const { data: catalogs, isLoading } = useQuery({
    queryKey: ["home-promo-catalog", selectedStore.no, user?.id, session?.user],
    queryFn: () =>
      getPromotionCatalog({
        isUser: !!user?.id && !!session?.user,
        storeNo: selectedStore.no.toString(),
      }),
    enabled: !!selectedStore.no,
  });

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-sm" />;
  }

  if (!catalogs || catalogs.length === 0) return null;

  return (
    <div className="w-full flex flex-col gap-8">
      {catalogs.map((catalog: any) => {
        return (
          <div
            key={catalog.mpd_uuid}
            className="w-full flex flex-col items-start"
          >
            <div className="w-full flex items-center gap-3 justify-between">
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2 md:mb-6 text-center lg:text-left px-4 md:px-0">
                {catalog.mpd_name}
              </h2>

              <Button variant="ghost">
                <Link
                  href={`/promo-detail/${catalog.mpd_uuid}`}
                  className="text-sm font-medium"
                >
                  {t("Pages.home.recommendedProducts.loadMore")}
                </Link>
              </Button>
            </div>
            <div className="mt-4 w-full">
              <LazySlickSlider
                promoDataId={catalog.mpd_uuid}
                coverImage={catalog.mpd_cover_image_url}
                products={catalog.mpd_promo_product_list}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
