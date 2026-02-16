"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { getPromotionTabs } from "@/lib/api/promo/promo-api";
import { useStoreStore } from "@/stores/store";
import { cn } from "@/lib/utils";

const TabSkeleton = () => (
  <div className="flex-1 px-6 py-4 bg-gray-50">
    <div className="h-4 bg-gray-200 rounded animate-pulse mx-auto w-20"></div>
  </div>
);

const ItemSkeleton = () => (
  <Card className="group shadow-none border-none p-0 transition-colors rounded-none aspect-square">
    <CardContent className="p-0 size-full relative overflow-hidden">
      <div className="w-full h-full bg-gray-200 animate-pulse"></div>
    </CardContent>
  </Card>
);

export default function PromoTabsSection() {
  const [activeTab, setActiveTab] = useState(0);
  const { selectedStore } = useStoreStore();
  const t = useTranslations();

  const { data: promoTabsData, isLoading } = useQuery({
    queryKey: ["home-promo-tabs", selectedStore?.no],
    queryFn: () =>
      getPromotionTabs({ storeNo: selectedStore?.no.toString() ?? "0" }),
    enabled: !!selectedStore?.no,
  });

  const mappedPromoTabs = {
    "SPECIAL PROMO": t("Pages.home.promoTabs.specialPromo"),
    "NEW PRODUCT": t("Pages.home.promoTabs.newest"),
    "CASHBACK PRODOCT": t("Pages.home.promoTabs.bundlingSale"),
  };

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="flex bg-muted/30 border-b border-border">
          {[1, 2, 3].map((_, index) => (
            <TabSkeleton key={index} />
          ))}
        </div>

        <div className="bg-gray-50 rounded-b-sm">
          <div className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <ItemSkeleton key={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!promoTabsData || promoTabsData.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex bg-muted/30 border-b border-border">
        {promoTabsData?.map((tab: any, index: any) => {
          const tabName =
            mappedPromoTabs[tab[0] as keyof typeof mappedPromoTabs];
          return (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`
                flex-1 px-6 py-4 text-[10px] md:text-sm font-medium transition-colors duration-200
                flex items-center justify-center space-x-2 border-b-2
                ${
                  activeTab === index
                    ? "bg-background text-foreground border-primary"
                    : "text-muted-foreground hover:text-foreground border-transparent bg-gray-50 hover:bg-gray-100"
                }
              `}
            >
              <span>{tabName ?? tab[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-gray-50 rounded-b-sm">
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {promoTabsData?.[activeTab][1].items.map((item: any, idx: any) => (
              <Link
                href={item.isClickable ? `/promo-detail/${item.id}` : "#"}
                key={idx}
                className={cn(
                  "block",
                  item.isClickable
                    ? "cursor-pointer"
                    : "cursor-not-allowed pointer-events-none"
                )}
                aria-disabled={!item.isClickable}
              >
                <Card
                  key={idx}
                  className={cn(
                    "group shadow-none border-none p-0 transition-colors rounded-none aspect-square"
                  )}
                >
                  <CardContent className="p-0 size-full relative overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.id}
                      height={300}
                      width={300}
                      loading="lazy"
                      className={cn(
                        "w-full h-full object-cover",
                        item.isClickable &&
                          "group-hover:scale-105 transition-transform duration-300" // Only apply hover effect if clickable
                      )}
                    />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
