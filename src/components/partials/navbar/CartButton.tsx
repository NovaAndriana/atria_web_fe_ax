import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/utils/currency";
import { ShoppingCartIcon } from "@heroicons/react/24/solid";
import {
  ShoppingBag,
  ShoppingCart,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState, useTransition } from "react";
import { useDebounce } from "@uidotdev/usehooks";
import { useCart } from "@/lib/api/cart/cart-hooks";
import { Spinner } from "@/components/ui/spinner";
import { TNormalizedCartItem } from "@/lib/api/cart/cart-schema";
import { useTranslations } from "next-intl";

const CartItemRowSkeleton = () => (
  <div className="px-4 py-3 border-b border-gray-100">
    <div className="flex items-start space-x-3">
      <Skeleton className="w-12 h-12 rounded-sm" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/3" />
            <div className="flex items-center justify-between mt-1">
              <Skeleton className="h-5 w-8" />
              <Skeleton className="h-5 w-16" />
            </div>
          </div>
          <Skeleton className="h-6 w-6 p-0 ml-2 rounded-sm" />
        </div>
      </div>
    </div>
  </div>
);

const CartLoadingSkeleton = () => (
  <div className="bg-white rounded-sm border shadow-lg overflow-hidden">
    <div className="px-4 py-3 border-b">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-20" />
        <div className="flex items-center space-x-1">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-4" />
        </div>
      </div>
    </div>
    <div className="h-80">
      <CartItemRowSkeleton />
    </div>
    <div className="px-4 py-3 bg-gray-50 border-t space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-6 w-24" />
      </div>
      <Skeleton className="h-10 w-full rounded-sm" />
    </div>
  </div>
);

interface CartItemRowProps {
  item: TNormalizedCartItem;
  isParentFetching: boolean;
  isRemoving: boolean;
  onRemove: () => void;
}

const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  isParentFetching,
  isRemoving,
  onRemove,
}) => {
  if (isParentFetching) return <CartItemRowSkeleton />;

  const {
    id,
    name,
    imageUrl,
    price,
    priceDiscounted,
    discountPercentage,
    quantity,
  } = item;
  const hasDiscount = discountPercentage > 0;

  return (
    <div
      key={id}
      className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <div className="size-12 relative overflow-hidden rounded-sm">
            <Image
              src={imageUrl}
              alt={name}
              height={48}
              width={48}
              className="size-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <h4 className="text-sm font-medium text-gray-900 truncate max-w-[220px]">
                    {name}
                  </h4>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{name}</p>
                </TooltipContent>
              </Tooltip>
              <div className="text-xs mt-1 flex items-center gap-2">
                {hasDiscount ? (
                  <>
                    <span className="text-gray-500 line-through">
                      {formatRupiah(price)}
                    </span>
                    <span className="text-rose-500 font-medium">
                      {formatRupiah(priceDiscounted)}
                    </span>
                    <span className="text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded text-[10px] font-medium">
                      {discountPercentage}% OFF
                    </span>
                  </>
                ) : (
                  <span className="text-gray-500">{formatRupiah(price)}</span>
                )}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs font-semibold text-gray-600 bg-gray-100 border px-1.5 py-0.5 rounded">
                  {quantity}x
                </span>
                <div className="text-sm font-semibold text-gray-900">
                  {formatRupiah(
                    (hasDiscount ? priceDiscounted : price) * quantity
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 text-gray-400 hover:text-red-500 hover:bg-red-500/10 ml-2"
              onClick={onRemove}
              disabled={isRemoving}
            >
              {isRemoving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <X className="size-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function CartButton({
  setNavMenuHovered,
}: {
  setNavMenuHovered: (s: boolean) => void;
}) {
  const tl = useTranslations();
  const [isOpen, setOpen] = useState(false);
  const router = useRouter();
  const timerRef = useRef<number | null>(null);
  const [isHoverDisabled, setHoverDisabled] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const {
    cart,
    flatItems,
    isLoading,
    isFetching,
    isRefetching,
    error,
    refetch,
    removeItem,
    isRemovingItem,
    removingItemId,
    sessionType,
  } = useCart();

  const debouncedOpen = useDebounce(isOpen, 300);
  const [_, startTransition] = useTransition();

  useEffect(() => {
    if (debouncedOpen) {
      refetch();
    }
  }, [debouncedOpen, refetch]);

  const totalItems = cart?.totalItems ?? 0;
  const totalPrice = cart?.totalPrice ?? 0;
  const cartItems = flatItems ?? [];
  const isCartEmpty = cartItems.length === 0;

  const handleOpenChange = (open: boolean) => {
    if (isHoverDisabled) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (open) {
      setOpen(true);
      setNavMenuHovered(true);
    } else {
      timerRef.current = window.setTimeout(() => {
        setOpen(false);
        setNavMenuHovered(false);
      }, 100);
    }
  };

  const handleContinueShopping = () => {
    setOpen(false);
    setNavMenuHovered(false);
    startTransition(() => {
      router.push("/");
    });
  };

  const handleCheckoutOrLogin = () => {
    setOpen(false);
    setNavMenuHovered(false);
    startTransition(() => {
      if (sessionType === "user") {
        router.push("/cart");
      } else {
        router.push("/login");
      }
    });
  };

  const handleCartButtonClick = () => {
    setHoverDisabled(true);
    setOpen(false);
    setNavMenuHovered(false);
    startTransition(() => {
      router.push("/cart");
    });
  };

  const handleMouseLeave = () => {
    handleOpenChange(false);
    if (isHoverDisabled) {
      setHoverDisabled(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id="cart-button"
          variant="ghost"
          size="icon"
          className="text-sm hover:bg-black/5"
          onClick={handleCartButtonClick}
          onMouseEnter={() => handleOpenChange(true)}
          onMouseLeave={handleMouseLeave}
        >
          <div className="relative">
            <ShoppingCart
              className={cn(
                "size-5 md:size-6 text-gray-950",
                cart?.flatItems && cart?.flatItems?.length > 0
                  ? "fill-gray-950"
                  : ""
              )}
            />
            {isLoading || isFetching ? (
              <Spinner className="absolute -top-0.5 -right-0.5 size-1.5" />
            ) : (
              totalItems > 0 && (
                <div
                  className={cn(
                    "absolute bg-rose-500 text-white text-[8px] md:text-[10px] font-medium h-4 min-w-4 md:h-5 md:min-w-5 px-1 rounded-full flex items-center justify-center",
                    "-top-2 -right-2 border-2 border-white lg:border-sunshine"
                  )}
                >
                  {totalItems}
                </div>
              )
            )}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        alignOffset={-40}
        className="w-96 p-0 border-none rounded-sm"
        onMouseEnter={() => {
          if (isLeaving) return;
          handleOpenChange(true);
        }}
        onMouseLeave={() => {
          setIsLeaving(true);
          handleOpenChange(false);
        }}
        onAnimationEnd={() => {
          if (isLeaving) {
            setIsLeaving(false);
          }
        }}
      >
        {isLoading || isRefetching ? (
          <CartLoadingSkeleton />
        ) : error ? (
          <div className="bg-white rounded-sm shadow-lg overflow-hidden p-4 text-center flex flex-col items-center justify-center gap-3 h-44">
            <AlertCircle className="size-8 text-red-500" />
            <p className="text-red-500 text-sm font-medium">
              Error loading cart
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-sm shadow-lg overflow-hidden">
            <div className="px-4 py-3 border-b">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  {tl("Navbar.cart.title")}
                </h3>
                <div className="flex items-center space-x-1 text-sm text-gray-600">
                  <ShoppingBag className="size-4" />
                  <span>{totalItems}</span>
                </div>
              </div>
            </div>
            <ScrollArea className="h-80">
              {isCartEmpty && !isFetching ? (
                <div className="px-4 py-8 text-center h-80 flex flex-col items-center justify-center">
                  <ShoppingCartIcon className="size-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">
                    {tl("Navbar.cart.emptyCart")}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={handleContinueShopping}
                  >
                    {tl("Navbar.cart.continueShopping")}
                  </Button>
                </div>
              ) : (
                cartItems.map((item: TNormalizedCartItem, idx) => (
                  <CartItemRow
                    key={`${item.id}-${idx}-${item.sku}`}
                    item={item}
                    isParentFetching={isFetching}
                    isRemoving={isRemovingItem && removingItemId === item.id}
                    onRemove={() => removeItem(item.id)}
                  />
                ))
              )}
            </ScrollArea>
            {!isCartEmpty && (
              <div className="px-4 py-3 bg-white border-t space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    Total:
                  </span>
                  {isFetching ? (
                    <Skeleton className="h-6 w-24" />
                  ) : (
                    <span className="text-lg font-semibold text-gray-900">
                      {formatRupiah(totalPrice)}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <Button
                    className="w-full bg-black hover:bg-black/80 text-white rounded-full h-11"
                    disabled={isFetching}
                    onClick={handleCheckoutOrLogin}
                  >
                    Beli
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
