import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RiStarSFill } from "react-icons/ri";
import { FaStore } from "react-icons/fa6";
import { Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { TProduct } from "@/lib/api/product/product-schema";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRemoveWishlistItem } from "@/lib/api/user/wishlist/wishlist-hooks";
import { User } from "@/lib/api/user/user-schema";
import { generateCloudfrontUrl, generateProductsDetailLink } from "@/utils/url";

const formatPrice = (value: number) => {
  return `Rp ${value.toLocaleString("id-ID")}`;
};

interface WishlistProductCardProps {
  item: TProduct;
  className?: string;
  style?: React.CSSProperties;
  user: User | undefined;
}

export default function WishlistProductCard({
  item,
  className,
  style,
  user,
}: WishlistProductCardProps) {
  const t = useTranslations();
  const [imageSrc, setImageSrc] = useState(item.mp_product_image_url);
  const { mutate: removeItem, isPending: isRemoving } = useRemoveWishlistItem();

  const handleRemoveFromWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    removeItem(
      {
        wishlistId: Number(item.mp_wishlist_id),
        userId: Number(user?.id),
      },
      {
        onSuccess: () => toast.success("Item removed from wishlist"),
        onError: () => toast.error("Failed to remove item from wishlist"),
      }
    );
  };

  const isSoldOut = item.mp_quantity === 0;
  const hasDiscount =
    item.mp_product_discount_percentage != null &&
    item.mp_product_discount_percentage > 0 &&
    item.mp_product_discount_price != null;

  const linkTo = generateProductsDetailLink({
    name: item.mp_product_name,
    sku: item.mp_product_sku,
    storeNo: item.mp_product_store_no,
  });

  return (
    <Card
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-sm border border-black/10 bg-white py-0 transition-shadow duration-300 shadow-none ease-in-out hover:shadow-sm",
        isRemoving && "opacity-70 pointer-events-none",
        className
      )}
      style={style}
    >
      <Link href={linkTo} className="flex h-full flex-col">
        <div className="relative aspect-square w-full overflow-hidden">
          <Image
            alt={item.mp_product_name}
            className={cn(
              "h-full w-full object-contain p-3 transition-transform duration-300 ease-in-out group-hover:scale-105",
              isSoldOut && "grayscale",
              isRemoving && "grayscale"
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

          {/* Remove Button - Top Right */}
          <div className="absolute top-3 right-3 z-10">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm transition-all duration-200 hover:bg-white shadow-sm",
                    isRemoving && "bg-red-50/90 hover:bg-red-50"
                  )}
                  disabled={isRemoving}
                  onClick={handleRemoveFromWishlist}
                >
                  {isRemoving ? (
                    <Spinner size="sm" variant="destructive" />
                  ) : (
                    <Trash2 className="h-4 w-4 text-red-500 hover:text-red-600 transition-colors" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {isRemoving
                    ? t("Pages.wishlist.removing")
                    : t("Pages.wishlist.actions.removeFromWishlist")}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Loading Overlay */}
          {isRemoving && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-2">
                <Spinner size="lg" variant="destructive" />
                <p className="text-sm text-gray-600 font-medium">
                  {t("Pages.wishlist.removing")}
                </p>
              </div>
            </div>
          )}

          {/* Out of Stock Overlay */}
          {isSoldOut && !isRemoving && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
              <Badge variant="secondary" className="bg-red-100 text-red-700">
                {t("Pages.wishlist.outOfStock")}
              </Badge>
            </div>
          )}

          {/* Discount Badge */}
          {hasDiscount && (
            <div className="bg-red-500 px-2 py-1 font-medium text-sm text-white shadow-sm rounded-b-md top-0 left-4 absolute">
              {Math.round(item.mp_product_discount_percentage || 0)}%
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col p-3 md:p-4">
          <h3 className="mb-2 line-clamp-2 h-[40px] font-medium leading-tight text-foreground">
            {item.mp_product_name}
          </h3>

          <div className="mb-3 flex flex-col items-start justify-between text-xs text-muted-foreground gap-1">
            <div className="flex items-center gap-1">
              <RiStarSFill className="size-4 text-yellow-400" />
              <span>
                {item.mp_overall_rating || "N/A"}
                <span className="ml-1">({item.mp_sold_monthly || 0})</span>
              </span>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex w-full items-center gap-1.5">
                  <FaStore className="size-3 flex-shrink-0" />
                  <p className="truncate pr-2">{item.mp_product_store_name}</p>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{item.mp_product_store_name}</p>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="mt-auto space-x-1 pt-2 w-full flex items-center justify-between text-lg">
            <p className="font-semibold text-foreground text-sm md:text-base">
              {formatPrice(
                hasDiscount
                  ? item.mp_product_discount_price
                  : item.mp_product_price
              )}
            </p>
            {hasDiscount && (
              <p className="text-[11px] text-muted-foreground line-through">
                {formatPrice(item.mp_product_price)}
              </p>
            )}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
