import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RiStarSFill } from "react-icons/ri";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { FaStore } from "react-icons/fa6";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TProduct } from "@/lib/api/product/product-schema";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useAddToWishlist,
  useRemoveFromWishlist,
} from "@/lib/api/user/wishlist/wishlist-hooks";
import { useTranslations } from "next-intl";
import { decimalToPercent } from "@/utils/number";
import { Clock } from "lucide-react";
import { generateCloudfrontUrl } from "@/utils/url";

import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useResellerUUID } from "@/lib/api/reseller/reseller-hooks";

const formatPrice = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

export default function ProductCard({
  product,
  linkTo,
  className,
  style,
  isCompact = false,
  isPromoDetail = false,
}: {
  product: TProduct;
  linkTo: string;
  className?: string;
  style?: React.CSSProperties;
  isCompact?: boolean;
  isPromoDetail?: boolean;
  isReseller?: boolean;
}) {
  const tl = useTranslations();
  const { data: userSession, status } = useSession();
  const router = useRouter();

  const { addItemToWishlist, isAddingToWishlist } = useAddToWishlist();
  const { removeItemFromWishlist, isRemovingFromWishlist } =
    useRemoveFromWishlist();

  const [imageSrc, setImageSrc] = useState(product.mp_product_image_url);

  // 🔹 info membership & reseller
  const { data: membershipInfo } = useMembershipInfo();
  const userUUID = membershipInfo?.mmi_user_uuid;
  const resellerUUID = useResellerUUID(userUUID);
  const isResellerUser = Boolean(resellerUUID); 

  const id =
    product.mp_product_id ?? product.mp_product_uuid ?? product.mp_product_sku;
  const price = product.mp_product_price;
  const discountPrice = product.mp_product_discount_price ?? 0;
  const title = product.mp_product_name;
  const rating = product.mp_overall_rating;
  const productSold = product.mp_sold_monthly ?? 0;
  const storeName = product.mp_product_store_name;
  const storeNo = product.mp_product_store_no;
  const sku = product.mp_product_sku;

  const isPreorder = product.mp_is_preorder;
  const isFlashSale = product.mp_is_flash_sale;
  const isWishlist = product.mp_is_wishlist;
  const wishlistId = product.mp_wishlist_id;
  const isProductCashback = product.mp_is_product_cashback;
  const pointCalculation = product.mp_point_calculation;
  const isPromoEligibleForStore =
    product.mp_is_promo_eligible_for_store ?? false;

  const percentage =
    product.mp_promo_price_percentage ||
    product.mp_product_discount_percentage ||
    0;

  const isSoldOut = product.mp_quantity === 0;
  const hasDiscount = (discountPrice ?? 0) > 0 && (discountPrice ?? 0) < price;

  const isUserSessionValid = userSession && status === "authenticated";
  const isWishlistLoading = isAddingToWishlist || isRemovingFromWishlist;
  const isLoggedIn = status === "authenticated";

  // =============== LOGIC KOMISI ===============
  const rawCommissionRate =
    typeof product.mp_product_reseller_percentage === "number"
      ? product.mp_product_reseller_percentage
      : null;

  const rawCommissionAmount =
    typeof product.mp_product_reseller_amount === "number"
      ? product.mp_product_reseller_amount
      : null;

  const basePrice = hasDiscount ? discountPrice : price;

  let commissionAmount: number | null = null;

  if (rawCommissionRate !== null && rawCommissionRate > 0) {
    commissionAmount =
      basePrice > 0 ? Math.round(basePrice * (rawCommissionRate / 100)) : null;
  } else if (rawCommissionAmount !== null && rawCommissionAmount > 0) {
    commissionAmount = rawCommissionAmount;
  } else {
    commissionAmount = basePrice > 0 ? Math.round(basePrice * 0.2) : null;
  }

  // ✅ badge HANYA untuk user yang:
  // - login
  // - memang reseller (punya resellerUUID)
  // - produk tidak habis
  // - komisi valid
  const shouldShowCommissionBadge =
    isLoggedIn && isResellerUser && !isSoldOut && commissionAmount !== null;
  // ============================================

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isWishlist) {
      if (!wishlistId) return;
      removeItemFromWishlist({ wishlistId: parseInt(wishlistId) });
    } else {
      addItemToWishlist({
        sku: parseInt(sku),
        storeNo: parseInt(storeNo),
      });
    }
  };

  return (
    <Card
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-sm border border-black/10 bg-white py-0",
        className
      )}
      key={id}
      style={style}
    >
      <Link href={linkTo} className="flex h-full flex-col">
        <div className="relative aspect-square w-full overflow-hidden">
          {imageSrc && imageSrc !== "" ? (
            <Image
              alt={title || ""}
              className={cn(
                "h-full w-full object-contain p-3 transition-transform duration-300 ease-in-out group-hover:scale-105",
                isSoldOut 
              )}
              src={imageSrc}
              width={280}
              height={280}
              onError={() =>
                setImageSrc(
                  generateCloudfrontUrl(
                    "/web-assets/images/No-Image-Placeholder.png"
                  )
                )
              }
            />
          ) : (
            <Image
              alt={title || ""}
              className={cn(
                "h-full w-full object-contain p-3 transition-transform duration-300 ease-in-out group-hover:scale-105",
                isSoldOut && "grayscale"
              )}
              src={generateCloudfrontUrl(
                "/web-assets/images/No-Image-Placeholder.png"
              )}
              width={280}
              height={280}
            />
          )}

          <div className="absolute inset-0 flex flex-col justify-between p-3">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 z-10 h-9 w-9 rounded-full bg-black/5 backdrop-blur-sm transition-colors hover:bg-black/10"
              disabled={isWishlistLoading}
              onClick={
                isUserSessionValid
                  ? handleWishlistClick
                  : (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      router.push("/login");
                    }
              }
            >
              {isWishlistLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
              ) : isWishlist ? (
                <FaHeart className="h-4 w-4 text-red-500" />
              ) : (
                <FaRegHeart className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>

            {isSoldOut && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Badge variant="secondary" className="bg-white text-red-600 font-semibold border border-red-600">
                  Habis Terjual
                </Badge>
              </div>
            )}

            {isPromoDetail && !isPromoEligibleForStore && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] px-5">
                <div className="bg-white text-gray-900 rounded-sm px-2 py-1 text-[10px] text-balance text-center">
                  Promo hanya tersedia di toko
                  <br /> {storeName || "tertentu"}
                </div>
              </div>
            )}
          </div>

          {isFlashSale && (
            <Badge className="bg-sunshine-700 font-semibold text-[10px] text-white shadow-md hover:bg-sunshine-700 absolute bottom-0 right-0 rounded-l-md rounded-t-md rounded-r-none rounded-b-none">
              ⚡ Flash Sale
            </Badge>
          )}

          {isPreorder && (
            <Badge className="bg-sunshine-700 font-semibold text-[10px] text-white shadow-md hover:bg-sunshine-700 absolute bottom-0 right-0 rounded-l-md rounded-t-md rounded-r-none rounded-b-none">
              <Clock />
              Preorder
            </Badge>
          )}

          {isProductCashback && (
            <div className="bg-sunshine-50 px-2 py-1 font-medium text-xs text-sunshine-700 rounded-tr-md absolute left-0 bottom-0">
              Cashback {decimalToPercent(pointCalculation ?? 0)}
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col p-3 md:p-4">
          <h3 className="mb-2 line-clamp-2 max-h-[40px] font-medium leading-tight text-foreground text-sm md:text-base">
            {title}
          </h3>

          <div className="mb-3 flex flex-col items-start justify-between text-xs text-muted-foreground gap-1">
            <div className="flex items-center gap-1">
              <RiStarSFill className="size-4 text-yellow-400" />
              <span>{rating || tl("Common.noRating")}</span>
            </div>
            <p className="mt-2">
              Terjual <span>({productSold || 0})</span>
            </p>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex w-full items-center gap-1.5">
                  <FaStore className="size-3 flex-shrink-0" />
                  <p className="truncate pr-2">{storeName}</p>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{storeName}</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* BARIS HARGA + KOMISI */}
          <div
            className={cn(
              "mt-auto w-full pt-2 flex items-center justify-between gap-2 text-lg",
              isCompact && "flex-col-reverse items-start text-base gap-1"
            )}
          >
            {/* harga coret di atas, harga final di bawah */}
            <div className="flex flex-col gap-0.5 items-start">
              {hasDiscount && (
                <p className="text-[11px] text-muted-foreground line-through">
                  {formatPrice(price)}
                </p>
              )}

              <p
                className={cn(
                  "font-semibold text-foreground text-sm",
                  hasDiscount ? "text-red-600" : "",
                  isCompact ? "md:text-sm" : "md:text-base"
                )}
              >
                {formatPrice(hasDiscount ? discountPrice : price)}
              </p>
            </div>

            {/* Badge komisi – hanya reseller yang lihat */}
            {shouldShowCommissionBadge && commissionAmount !== null && (
              <span
                className="
                  inline-flex items-center rounded-full bg-[#008F4C]
                  px-2 py-[1px]
                  text-[8px] md:text-[9px]
                  font-semibold text-white leading-none
                  whitespace-nowrap
                "
              >
                Rp {commissionAmount.toLocaleString("id-ID")} KOMISI
              </span>
            )}
          </div>
        </CardContent>
      </Link>

      <div className="absolute top-0 left-4 flex gap-2">
        {hasDiscount && (
          <div className="bg-red-500 px-2 py-1 font-medium text-xs md:text-sm text-white shadow-sm rounded-b-md">
            {Math.round(percentage)}%
          </div>
        )}
      </div>
    </Card>
  );
}
