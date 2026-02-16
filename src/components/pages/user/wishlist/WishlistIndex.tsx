"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useWishlist } from "@/lib/api/user/wishlist/wishlist-hooks";
import { Skeleton } from "@/components/ui/skeleton";
import WishlistProductCard from "./WishlistProductCard";
import { useUser } from "@/lib/api/user/user-hooks";
import { useRouter } from "next/navigation";

export default function WishlistIndex() {
  const t = useTranslations();
  const { data: wishlistItems, isLoading, error } = useWishlist();
  const { data: user } = useUser();
  const router = useRouter();

  if (error) {
    return (
      <Card className="shadow-none border-gray-200 p-12">
        <CardContent className="p-0 text-center">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Heart className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {t("Pages.wishlist.errorTitle")}
          </h3>
          <p className="text-gray-600 mb-6">
            {t("Pages.wishlist.errorDescription")}
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-sunshine hover:bg-sunshine/80 text-black"
          >
            {t("Pages.wishlist.retryButton")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="md:text-2xl text-lg font-semibold md:font-semibold">
          {t("Pages.wishlist.title")}
        </h1>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-xs md:text-sm text-gray-600">
            {t("Pages.wishlist.results", {
              filtered: wishlistItems?.length || 0,
              total: wishlistItems?.length || 0,
            })}
          </p>
        </div>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-96 w-full" />
          ))}
        </div>
      ) : (wishlistItems?.length || 0) === 0 ? (
        /* Empty State */
        <Card className="shadow-none border-gray-200 p-12">
          <CardContent className="p-0 text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Heart className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("Pages.wishlist.emptyTitle")}
            </h3>
            <p className="text-gray-600 mb-6">
              {t("Pages.wishlist.emptyDescription")}
            </p>
            <Button
              onClick={() => router.push("/")}
              className="bg-sunshine hover:bg-sunshine/80 text-black"
            >
              {t("Pages.wishlist.startShopping")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Wishlist Items */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4">
            {wishlistItems?.map((item, idx) => (
              <WishlistProductCard
                key={`${item.mp_product_sku}-${idx}`}
                item={item}
                user={user}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
