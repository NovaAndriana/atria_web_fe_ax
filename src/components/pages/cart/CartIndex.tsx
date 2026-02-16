"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  useCart,
  useCartSummary,
  useUpdateItemSelection,
  useSelectAllItems,
} from "@/lib/api/cart/cart-hooks";
import { TNormalizedCartItem } from "@/lib/api/cart/cart-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Minus,
  Plus,
  Trash2,
  Star,
  Ticket,
  X,
  UserPlus,
  ChevronUp,
  Coins,
  ShoppingCart,
  Loader2,
  Phone,
  Info,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/utils/currency";
import { useUser } from "@/lib/api/user/user-hooks";
import { useApplicableVouchers } from "@/lib/api/user/voucher/voucher-hooks";
import {
  ApplicableVoucherList,
  Voucher,
} from "@/lib/api/user/voucher/voucher-schema";
import { toast } from "sonner";
import VoucherTriggerSheet, {
  VoucherTriggerSheetProps,
} from "@/components/features/vouchers/VoucherTriggerSheet";
import { useSelectedVouchersStore } from "@/stores/voucher";
import VoucherClaimDialog from "../user/voucher/VoucherClaimDialog";
import { getVoucherByCode } from "@/lib/api/user/voucher/voucher-api";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePointsStore } from "@/stores/point";
import { useQueryClient } from "@tanstack/react-query";
import { checkoutKeys } from "@/lib/api/checkout/checkout-hooks";

type LocalCartItem = TNormalizedCartItem;

const formatCurrency = (amount: number): string => {
  return formatRupiah(amount);
};

const CartItemSkeleton = () => (
  <div className="p-3 sm:p-4 lg:p-6">
    <div className="flex items-start space-x-3 sm:space-x-4">
      <Skeleton className="w-5 h-5 mt-1 rounded" />
      <Skeleton className="w-16 h-16 sm:w-20 sm:h-20 rounded-sm" />
      <div className="flex-1 min-w-0 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/4" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-6 w-24" />
        </div>
      </div>
    </div>
  </div>
);

const OrderSummarySkeleton = () => (
  <div className="bg-white border rounded-sm overflow-hidden">
    {/* Header */}
    <div className="p-4 sm:p-5 border-b">
      <Skeleton className="h-7 w-48 mb-2" />
      <Skeleton className="h-4 w-24" />
    </div>

    {/* Voucher/Points Section */}
    <div className="p-4 sm:p-5 space-y-4">
      <Skeleton className="h-10 w-full" />
      <div className="border-t pt-4 space-y-3">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-4 w-full mb-2" />
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-5 w-40" />
      </div>
    </div>

    {/* Details Section */}
    <div className="space-y-4 py-4 md:py-5">
      <div className="flex justify-between px-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="px-4">
        <Separator className="bg-gray-200" />
      </div>
      <div className="flex justify-between px-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="flex justify-between px-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="px-4 pt-2">
        <Skeleton className="h-14 w-full" />
      </div>
      <div className="px-4">
        <Separator className="bg-gray-200" />
      </div>
      <div className="flex justify-between font-semibold px-4">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-28" />
      </div>
    </div>

    <div className="px-4 sm:px-6 py-4 border-t space-y-3">
      <Skeleton className="h-11 w-full rounded-full" />
      <div className="flex justify-center">
        <Skeleton className="h-5 w-32" />
      </div>
    </div>
  </div>
);

const CartPageSkeleton = () => (
  <div className="flex flex-col lg:flex-row lg:gap-8 animate-pulse">
    <div className="flex-1 space-y-3 sm:space-y-4">
      <Skeleton className="h-14 w-full rounded-sm" />
      <div className="border rounded-sm">
        <CartItemSkeleton />
        <CartItemSkeleton />
        <CartItemSkeleton />
      </div>
    </div>
    <div className="hidden lg:block w-full lg:w-96 lg:flex-shrink-0">
      <OrderSummarySkeleton />
    </div>
  </div>
);

const EmptyCart = () => {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 min-h-[75vh]">
      <ShoppingCart className="size-14 md:size-20 text-gray-300 mb-4" />
      <h2 className="text-lg md:text-xl font-semibold text-gray-800">
        Keranjang Anda Kosong
      </h2>
      <p className="text-gray-500 mt-2 mb-6 max-w-sm text-sm md:text-base">
        Sepertinya Anda belum menambahkan produk apapun ke keranjang. Mari cari
        produk yang Anda sukai!
      </p>
      <Button
        onClick={() => router.push("/")}
        className="bg-sunshine hover:bg-sunshine/80 text-black text-sm rounded-full"
      >
        Lanjut Belanja
      </Button>
    </div>
  );
};

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 min-h-[75vh]">
    <X className="w-20 h-20 text-red-400 bg-red-100 rounded-full p-4 mb-4" />
    <h2 className="text-xl font-semibold text-gray-800">
      Oops! Terjadi Kesalahan
    </h2>
    <p className="text-gray-500 mt-2 mb-6 max-w-sm">
      Kami tidak dapat memuat keranjang belanja Anda. Silakan coba lagi.
    </p>
    <Button onClick={onRetry} variant="destructive">
      Coba Lagi
    </Button>
  </div>
);

interface CartPageItemProps {
  item: LocalCartItem;
  onQuantityChange: (cartId: number, quantity: number) => Promise<void>;
  onSelectItem: (cartId: number, selected: boolean) => void;
  onRemoveItem: (cartId: number) => void;
  isUpdating: boolean;
  isRemoving: boolean;
  setIsDebouncing: (isDebouncing: boolean) => void;
}

const CartPageItem: React.FC<CartPageItemProps> = ({
  item,
  onQuantityChange,
  onSelectItem,
  onRemoveItem,
  isUpdating,
  isRemoving,
  setIsDebouncing,
}) => {
  const [quantity, setQuantity] = useState(item.quantity.toString());

  useEffect(() => {
    setQuantity(item.quantity.toString());
  }, [item.quantity]);

  useEffect(() => {
    const handler = setTimeout(async () => {
      const numericQuantity = parseInt(quantity, 10);
      if (
        !isNaN(numericQuantity) &&
        numericQuantity > 0 &&
        numericQuantity !== item.quantity
      ) {
        setIsDebouncing(true);
        try {
          await onQuantityChange(item.cartId, numericQuantity);
        } finally {
          setIsDebouncing(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [quantity, item.cartId, item.quantity, onQuantityChange, setIsDebouncing]);

  const handleQuantityInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setQuantity(value);
    }
  };

  const handleBlur = () => {
    if (quantity === "" || parseInt(quantity, 10) === 0) {
      setQuantity("1");
    }
  };

  const handleIncrement = () => {
    setQuantity((prev) => (parseInt(prev, 10) + 1).toString());
  };

  const handleDecrement = () => {
    setQuantity((prev) => {
      const currentQuantity = parseInt(prev, 10);
      return currentQuantity > 1 ? (currentQuantity - 1).toString() : "1";
    });
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onRemoveItem(item.cartId)}
        className="p-1 ml-2 flex-shrink-0 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full absolute top-4 right-4"
        disabled={isRemoving || isUpdating}
        aria-label={`Remove ${item.name}`}
      >
        {isRemoving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Trash2 className="w-4 h-4" />
        )}
      </Button>
      <div className="flex items-start space-x-3 sm:space-x-4">
        <Checkbox
          checked={item.selected}
          onCheckedChange={(checked) =>
            onSelectItem(item.cartId, Boolean(checked))
          }
          className="mt-1 border-gray-300 flex-shrink-0"
          aria-label={`Select ${item.name}`}
        />
        <div className="w-full flex flex-col md:flex-row gap-4">
          <div className="flex-shrink-0">
            <Image
              src={item.imageUrl}
              alt={item.name}
              height={80}
              width={80}
              className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-sm border border-gray-200"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-sm sm:text-base font-medium text-gray-900 leading-tight pr-2 max-w-[350px]">
                {item.name}
              </h3>
            </div>
            <div className="flex flex-col items-start md:flex-row md:items-center space-y-1 md:space-y-0 space-x-2 mb-3">
              {item.discountPercentage > 0 ? (
                <>
                  <span className="text-sm sm:text-base font-semibold text-gray-900">
                    {formatCurrency(item.priceDiscounted)}
                  </span>
                  <span className="text-sm text-gray-500 line-through">
                    {formatCurrency(item.price)}
                  </span>
                  <span className="text-xs text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded font-medium">
                    {item.discountPercentage}% OFF
                  </span>
                </>
              ) : (
                <span className="text-sm sm:text-base font-semibold text-gray-900">
                  {formatCurrency(item.price)}
                </span>
              )}
            </div>
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center border border-gray-200 rounded-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDecrement}
                  className="h-8 w-8 p-0 hover:bg-gray-50 rounded-r-none"
                  disabled={parseInt(quantity, 10) <= 1 || isUpdating}
                >
                  <Minus className="w-3 h-3" />
                </Button>
                <div className="w-10 sm:w-12 h-8 flex items-center justify-center text-sm font-medium border-x border-gray-200 relative">
                  {isUpdating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Input
                      type="text"
                      className="w-full h-full text-center border-none rounded-none p-0"
                      value={quantity}
                      onChange={handleQuantityInputChange}
                      onBlur={handleBlur}
                      disabled={isUpdating}
                    />
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleIncrement}
                  className="h-8 w-8 p-0 hover:bg-gray-50 rounded-l-none"
                  disabled={isUpdating}
                >
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
              <div className="text-base text-gray-900 flex items-center gap-2">
                <span className="text-xs md:text-sm text-gray-500 whitespace-nowrap">
                  Total Item:
                </span>
                <span className="text-sm md:text-base font-semibold text-gray-900 whitespace-nowrap">
                  {formatCurrency(item.totalPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NonMemberWarningBanner = () => (
  <div className="bg-white rounded-sm shadow-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 w-full relative overflow-hidden">
    <div className="w-1 h-full absolute bg-sunshine left-0 top-0"></div>
    <div className="flex items-start flex-col md:flex-row gap-2 md:gap-3">
      <UserPlus className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
      <div>
        <h4 className="font-semibold text-gray-800">
          Anda belum masuk sebagai member
        </h4>
        <p className="text-xs text-gray-700">
          Masuk atau daftar untuk bisa menukarkan poin belanja dan menikmati
          keuntungan lainnya.
        </p>
      </div>
    </div>
    <Link
      href="/membership/register"
      className="w-full md:w-auto flex items-center gap-1 md:gap-2 md:px-3 py-2 rounded-sm hover:bg-gray-50"
    >
      <p className="text-xs md:text-sm">Daftar/Masuk</p>
      <ChevronRight className="size-3 md:size-4" />
    </Link>
  </div>
);

const NoPhoneNumberWarningBanner = () => (
  <div className="bg-white rounded-sm shadow-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 w-full relative overflow-hidden">
    <div className="w-1 h-full absolute bg-red-500 left-0 top-0"></div>
    <div className="flex items-start flex-col md:flex-row gap-2 md:gap-3">
      <Phone className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
      <div>
        <h4 className="font-semibold text-gray-800">
          Anda belum mempunyai nomor telepon
        </h4>
        <p className="text-xs text-gray-700">
          Harap lengkapi nomor telepon Anda untuk melanjutkan pembelanjaan.
        </p>
      </div>
    </div>
    <Link
      href="/user/settings"
      className="w-full md:w-auto flex items-center gap-1 md:gap-2 md:px-3 py-2 rounded-sm hover:bg-gray-50"
    >
      <p className="text-xs md:text-sm">Lengkapi Nomor Telepon</p>
      <ChevronRight className="size-3 md:size-4" />
    </Link>
  </div>
);

const NoitemsSelectedWarningBanner = () => (
  <div className="rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4 my-4 w-full relative overflow-hidden">
    <div className="flex items-center gap-3 text-gray-700">
      <Info className="size-4" />
      <div>
        <p className="text-sm ">Harap pilih item sebelum checkout</p>
      </div>
    </div>
  </div>
);

type OrderSummaryProps = {
  isMember: boolean;
  isCalculating: boolean;
  isPointsEarned: boolean;
  selectedItems: LocalCartItem[];
  totalSelectedVouchers: number;
  totalItemsPrice: number;
  totalItemsDiscountPrice: number;
  totalItemsSelected: number;
  totalPrice: number;
  totalDiscountAmount: number;
  totalPointsEarned: number;
  totalCouponAmount: number;
  totalPointsAmount: number;
  totalCashbackPointsEarned: number;
  totalCashbackCouponEarned: number; // Add this line
  userPoints: number;
  pointsToRedeem: string;
  pointsRedeemToCalculate: string;
  totalRedeemablePoints: number;
  isMobileDrawer?: boolean;
  applicableVouchers: ApplicableVoucherList;
  voucherCodeInput: string;
  inputFeedback: { message: string; type: "success" | "error" } | null;
  isVouchersLoading: boolean;
  isSearchingVoucher: boolean;
  isVouchersRefetching: boolean;
  foundVoucher: Voucher | null;
  isDialogOpen: boolean;
  setPointsToRedeem: (points: string) => void;
  onCheckout: () => void;
  onJoinMember: () => void;
  handleSearchVoucher: () => void;
  handleRedeemPoints: () => void;
  handleCancelRedeemPoints: () => void;
  isHasPhoneNumber: boolean;
} & VoucherTriggerSheetProps;

const OrderSummary: React.FC<OrderSummaryProps> = ({
  isMember,
  isCalculating,
  isPointsEarned,
  totalRedeemablePoints,
  selectedItems,
  totalSelectedVouchers,
  totalItemsPrice,
  totalItemsDiscountPrice,
  totalItemsSelected,
  totalPrice,
  totalDiscountAmount,
  totalPointsEarned,
  totalCouponAmount,
  totalPointsAmount,
  totalCashbackPointsEarned,
  userPoints,
  pointsToRedeem,
  pointsRedeemToCalculate,
  handleApplyVouchers,
  setPointsToRedeem,
  isMobileDrawer = false,
  onCheckout,
  onJoinMember,
  handleClearVouchers,
  applicableVouchers,
  handleSelectVoucherInSheet,
  voucherCodeInput,
  setVoucherCodeInput,
  inputFeedback,
  isVouchersLoading,
  onOpenChange,
  isOpen,
  handleSearchVoucher,
  isSearchingVoucher,
  handleRedeemPoints,
  handleCancelRedeemPoints, // New prop
  isHasPhoneNumber,
  totalCashbackCouponEarned,
}) => {
  const handleRedeemAllToggle = (checked: boolean) => {
    if (checked) {
      const clampedValue = Math.min(
        Math.max(0, userPoints),
        totalRedeemablePoints
      );
      setPointsToRedeem(clampedValue.toString());
    } else {
      setPointsToRedeem("");
    }
  };

  const isRedeemingAll =
    userPoints > 0 &&
    pointsToRedeem !== "" &&
    parseInt(pointsToRedeem, 10) === totalRedeemablePoints;

  const pointsAreApplied =
    parseInt(pointsRedeemToCalculate, 10) > 0 &&
    pointsToRedeem === pointsRedeemToCalculate;

  return (
    <>
      {totalItemsSelected === 0 ? (
        <div
          className={cn(
            !isMobileDrawer && "bg-white border rounded-sm overflow-hidden"
          )}
        >
          <div className={cn("p-4 sm:p-5 border-b", isMobileDrawer && "pt-0")}>
            <h2 className="text-lg font-medium text-gray-900">
              Ringkasan Belanja
            </h2>
            <p className="text-sm text-gray-500 mt-1">0 item dipilih</p>
          </div>

          <div className="p-4 sm:p-5">
            <div
              className="bg-gray-50 border border-gray-200 text-gray-800 rounded-sm p-4 text-center"
              role="alert"
            >
              <p className="text-sm">
                Pilih produk untuk menggunakan voucher atau poin serta
                melanjutkan ke halaman checkout.
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4 text-sm md:text-base border-t">
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>{formatCurrency(0)}</span>
            </div>
          </div>

          <div className="p-4 sm:p-6 border-t space-y-3">
            <Button
              variant="default_2"
              className="w-full h-11 rounded-full"
              disabled={true}
              onClick={onCheckout}
            >
              Lanjut ke Checkout (0 item)
            </Button>
            <div className="text-center">
              <Button
                variant="link"
                className="text-sm text-gray-600 hover:text-gray-900 p-0"
                asChild
              >
                <Link href="/">Lanjut Belanja</Link>
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            !isMobileDrawer && "bg-white border rounded-sm overflow-hidden"
          )}
        >
          <div className={cn("p-4 sm:p-5 border-b", isMobileDrawer && "pt-0")}>
            <h2 className="text-lg font-medium text-gray-900">
              Ringkasan Belanja
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {totalItemsSelected} item dipilih
            </p>
          </div>

          <div className="px-4 sm:px-5 my-4">
            <VoucherTriggerSheet
              handleClearVouchers={handleClearVouchers}
              totalSelectedVouchers={totalSelectedVouchers}
              applicableVouchers={applicableVouchers}
              handleSelectVoucherInSheet={handleSelectVoucherInSheet}
              voucherCodeInput={voucherCodeInput}
              setVoucherCodeInput={setVoucherCodeInput}
              inputFeedback={inputFeedback}
              handleApplyVouchers={handleApplyVouchers}
              isVouchersLoading={isVouchersLoading}
              onOpenChange={onOpenChange}
              totalItemsSelected={totalItemsSelected}
              isSearchingVoucher={isSearchingVoucher}
              handleSearchVoucher={handleSearchVoucher}
              isOpen={isOpen}
            />

            {isMember && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="redeem-points"
                    className="flex items-center text-base font-medium text-gray-900"
                  >
                    <span>Tukarkan Poin</span>
                  </label>
                  <span className="text-sm text-gray-500 inline-flex items-center gap-1">
                    Poin Anda:{" "}
                    <span className="font-semibold text-white bg-sunshine-700 text-xs rounded-sm px-2 py-1 inline-flex items-center gap-1">
                      <Coins className="size-3" />
                      {userPoints.toLocaleString()}
                    </span>
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Maximum point yang bisa ditukarkan:{" "}
                  <span className="font-semibold text-gray-900">
                    {totalRedeemablePoints.toLocaleString()}
                  </span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Dapatkan potongan harga dengan menukarkan Atria Poin Anda.
                </p>

                <div className="mt-3 flex gap-2">
                  <Input
                    id="redeem-points"
                    type="number"
                    placeholder="Contoh: 5000"
                    className="flex-1"
                    value={pointsToRedeem}
                    onChange={(e) => {
                      const value = e.target.value;
                      const numericValue = parseInt(value, 10);

                      if (value === "") {
                        setPointsToRedeem("");
                        return;
                      }

                      if (!isNaN(numericValue)) {
                        const clampedValue = Math.min(
                          Math.max(0, numericValue),
                          totalRedeemablePoints
                        );
                        setPointsToRedeem(clampedValue.toString());
                      }
                    }}
                    min="0"
                    max={totalRedeemablePoints}
                  />
                  {pointsAreApplied ? (
                    <Button
                      variant="destructive"
                      onClick={handleCancelRedeemPoints}
                      disabled={isCalculating}
                    >
                      {isCalculating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Batalkan"
                      )}
                    </Button>
                  ) : (
                    <Button
                      variant="default_black"
                      onClick={handleRedeemPoints}
                      disabled={
                        isCalculating ||
                        pointsToRedeem === pointsRedeemToCalculate
                      }
                    >
                      {isCalculating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Terapkan"
                      )}
                    </Button>
                  )}
                </div>
                <div className="flex items-center space-x-2 mt-3">
                  <Checkbox
                    id="redeem-all-points"
                    checked={isRedeemingAll}
                    onCheckedChange={handleRedeemAllToggle}
                    disabled={userPoints === 0}
                  />
                  <label
                    htmlFor="redeem-all-points"
                    className="text-sm font-medium leading-none text-gray-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Tukarkan semua poin
                  </label>
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-4 text-sm md:text-base py-4 md:py-5">
            <div className="flex justify-between font-medium px-4">
              <span>Total Harga Produk</span>
              {isCalculating ? (
                <Skeleton className="h-4 w-20" />
              ) : (
                <span>{formatCurrency(totalItemsPrice)}</span>
              )}
            </div>

            <Separator />

            {totalItemsDiscountPrice > 0 && (
              <div className="flex justify-between font-medium text-sm text-gray-500 px-4">
                <span>Total Diskon Produk</span>
                {isCalculating ? (
                  <Skeleton className="h-4 w-20" />
                ) : (
                  <span>-{formatCurrency(totalItemsDiscountPrice)}</span>
                )}
              </div>
            )}

            {totalCouponAmount > 0 && (
              <div className="flex justify-between font-medium text-sm text-gray-500 px-4">
                <span>Total Potongan Kupon</span>
                {isCalculating ? (
                  <Skeleton className="h-4 w-20" />
                ) : (
                  <span>-{formatCurrency(totalCouponAmount)}</span>
                )}
              </div>
            )}

            {totalPointsAmount > 0 && (
              <div className="flex justify-between font-medium text-sm text-gray-500 px-4">
                <span>Total Potongan Poin</span>
                {isCalculating ? (
                  <Skeleton className="h-4 w-20" />
                ) : (
                  <span>-{formatCurrency(totalPointsAmount)}</span>
                )}
              </div>
            )}

            {/* Point earned section */}
            <div className="px-4">
              {isCalculating ? (
                <Skeleton className="h-14 w-full" />
              ) : (
                <div>
                  <div>
                    {isMember ? (
                      <div>
                        {isPointsEarned ? (
                          <div className="bg-sunshine-50 border border-sunshine-200 rounded-sm p-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className="bg-gradient-to-r from-sunshine-600 to-yellow-600 rounded-full p-1">
                                  <Star className="w-3 h-3 text-white" />
                                </div>
                                <span className="text-gray-700 font-medium">
                                  Keuntungan yang Didapatkan
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1 mt-2">
                              {totalPointsEarned > 0 && (
                                <div className="flex items-center space-x-1 text-sunshine-700 justify-between text-sm">
                                  <p className="text-gray-700">Loyalty Poin</p>
                                  <div className="flex items-center gap-1">
                                    <span className="font-semibold">
                                      +{totalPointsEarned.toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              )}
                              {totalCashbackPointsEarned > 0 && (
                                <div className="flex items-center space-x-1 text-sunshine-700 justify-between text-sm">
                                  <p className="text-gray-700">Cashback Poin</p>
                                  <div className="flex items-center gap-1">
                                    <span className="font-semibold">
                                      +
                                      {totalCashbackPointsEarned.toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              )}
                              {totalCashbackCouponEarned > 0 && (
                                <div className="flex items-center space-x-1 text-sunshine-700 justify-between text-sm">
                                  <p className="text-gray-700">
                                    Cashback Kupon
                                  </p>
                                  <div className="flex items-center gap-1">
                                    <span className="font-semibold">
                                      +
                                      {totalCashbackCouponEarned.toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                            <p className="text-xs text-sunshine-700 mt-1">
                              Dapatkan keuntungan dari total pembelian sebagai
                              reward!
                            </p>
                          </div>
                        ) : (
                          <div className="bg-sunshine-50 border border-sunshine-200 rounded-sm p-3">
                            <p className="text-sm text-sunshine-700">
                              Point tidak bisa didapatkan ketika Voucher &
                              Points di redeem bersamaan
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-sunshine-50 border border-sunshine-200 rounded-sm p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2.5">
                            <div className="bg-gradient-to-r from-sunshine-600 to-yellow-600 rounded-full p-1.5">
                              <UserPlus className="size-3.5 text-white" />
                            </div>
                            <span className="font-semibold text-sm text-sunshine-900">
                              Dapatkan Keuntungan Member!
                            </span>
                          </div>
                        </div>

                        {/* START: MODIFIED SECTION FOR NON-MEMBERS */}
                        <div className="text-sm text-sunshine-800 mb-3">
                          <p>Dengan mendaftar, kamu bisa dapat:</p>
                          <div className="mt-2 space-y-1.5">
                            {totalPointsEarned > 0 && (
                              <div className="flex items-center gap-2 font-medium">
                                <Coins className="w-4 h-4 shrink-0 text-sunshine-600" />
                                <span className="font-semibold">
                                  +{totalPointsEarned.toLocaleString()}
                                </span>
                                <span>Loyalty Poin</span>
                              </div>
                            )}
                            {totalCashbackPointsEarned > 0 && (
                              <div className="flex items-center gap-2 font-medium">
                                <Coins className="w-4 h-4 shrink-0 text-sunshine-600" />
                                <span className="font-semibold">
                                  +{totalCashbackPointsEarned.toLocaleString()}
                                </span>
                                <span>Cashback Poin</span>
                              </div>
                            )}
                            {totalCashbackCouponEarned > 0 && (
                              <div className="flex items-center gap-2 font-medium">
                                <Ticket className="w-4 h-4 shrink-0 text-sunshine-600" />
                                <span className="font-semibold">
                                  +{totalCashbackCouponEarned.toLocaleString()}
                                </span>
                                <span>Cashback Kupon</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-sunshine-800 mb-3">
                          Daftar sekarang dan dapatkan semua keuntungan dari
                          pesanan ini!
                        </p>
                        {/* END: MODIFIED SECTION FOR NON-MEMBERS */}

                        <Button
                          className="w-full bg-sunshine hover:bg-sunshine/80 text-black"
                          onClick={onJoinMember}
                        >
                          Daftar Member Sekarang
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {totalDiscountAmount > 0 && (
              <div className="px-4">
                <div className="bg-gradient-to-r from-emerald-50 to-emerald-50 border border-emerald-200 rounded-sm p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-emerald-800 font-medium text-sm">
                        Total Hemat
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      {isCalculating ? (
                        <Skeleton className="h-5 w-16" />
                      ) : (
                        <span className="text-emerald-700 font-semibold text-base">
                          -{formatCurrency(totalDiscountAmount)}
                        </span>
                      )}
                    </div>
                  </div>
                  {totalDiscountAmount > 0 && !isCalculating && (
                    <p className="text-xs text-emerald-600 mt-1">
                      Wah, Anda berhasil menghemat{" "}
                      {formatCurrency(totalDiscountAmount)}! 🎉
                    </p>
                  )}
                </div>
              </div>
            )}

            <Separator />

            <div className="flex justify-between text-base font-semibold px-4">
              <span>Total</span>
              {isCalculating ? (
                <Skeleton className="h-5 w-24" />
              ) : (
                <span>{formatCurrency(totalPrice)}</span>
              )}
            </div>
          </div>

          <Separator />

          <div className="p-4 sm:p-6 space-y-3">
            <Button
              variant="default_2"
              className="w-full h-11 rounded-full"
              disabled={
                selectedItems.length === 0 || isCalculating || !isHasPhoneNumber
              }
              onClick={onCheckout}
            >
              {isCalculating && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Lanjut ke Checkout ({selectedItems.length} item)
            </Button>
            <div className="text-center">
              <Button
                variant="link"
                className="text-sm text-gray-600 hover:text-gray-900 p-0"
                asChild
              >
                <Link href="/">Lanjut Belanja</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const MobileSummaryDrawer: React.FC<OrderSummaryProps> = (props) => (
  <Drawer>
    <div>
      {props.selectedItems.length === 0 && (
        <div className="bg-sunshine-50 text-sunshine-700 border-t border-sunshine-200 text-sm px-4 py-2.5">
          Harap pilih item sebelum checkout
        </div>
      )}
      <div className="p-3">
        <div className="flex justify-between items-center">
          <DrawerTrigger asChild>
            <div className="flex-grow cursor-pointer">
              <div className="flex items-center text-xs text-gray-500">
                <span>Total ({props.selectedItems.length} item)</span>
                <ChevronUp className="w-4 h-4 ml-1" />
              </div>
              <div className="text-base font-semibold text-gray-900">
                {props.isCalculating ? (
                  <Skeleton className="h-6 w-28" />
                ) : (
                  formatCurrency(props.totalPrice)
                )}
              </div>
            </div>
          </DrawerTrigger>
          <Button
            className="h-10 bg-sunshine hover:bg-sunshine/70 text-black font-medium rounded-sm px-6 flex-shrink-0"
            disabled={
              props.isCalculating ||
              props.selectedItems.length === 0 ||
              !props.isHasPhoneNumber
            }
            onClick={props.onCheckout}
          >
            {props.isCalculating ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Bayar"
            )}
          </Button>
        </div>
      </div>
    </div>

    <DrawerContent className="max-h-[90vh]">
      <VisuallyHidden>
        <DrawerTitle>Ringkasan Belanja</DrawerTitle>
      </VisuallyHidden>
      <div className="p-1 pt-4 overflow-y-auto">
        <OrderSummary {...props} isMobileDrawer={true} />
      </div>
    </DrawerContent>
  </Drawer>
);

export default function CartIndex() {
  const router = useRouter();
  const t = useTranslations();
  const { data: user } = useUser();
  const queryClient = useQueryClient();

  const isHasPhoneNumber = !!(user?.phone && user?.phone.length > 0);

  // 1. Get the persisted value and actions from the Zustand store.
  const {
    pointsToRedeem: persistedPoints,
    setPointsToRedeem: setPersistedPoints,
    clearPointsToRedeem: clearPersistedPoints,
  } = usePointsStore();

  // 2. Use local state for the input field. Initialize it with the persisted value.
  // This state is updated on every keystroke for a responsive UI.
  const [localPointsInput, setLocalPointsInput] = useState(
    persistedPoints || ""
  );

  // 3. Use another state to hold the value that is sent to the API.
  // This is only updated when the user clicks "Terapkan" or "Batalkan".
  const [pointsRedeemToCalculate, setPointsRedeemToCalculate] = useState(
    persistedPoints || ""
  );

  const {
    cart,
    stores,
    isLoading,
    error,
    refetch,
    removeItem,
    isRemovingItem,
    removingItemId,
    updateItemQuantity,
    clearCart,
    isUpdatingQuantity,
  } = useCart();

  const {
    selectedVoucherIds,
    addVoucher,
    removeVoucher,
    resetVouchers,
    syncVouchers,
  } = useSelectedVouchersStore();

  const {
    data: applicableVouchers,
    isLoading: isVouchersLoading,
    error: isVouchersError,
    isRefetching: isVouchersRefetching,
    refetch: refetchApplicableVouchers,
  } = useApplicableVouchers(
    {
      selectedVoucherIds,
    },
    {
      enabled: cart && cart.items.length > 0,
    }
  );

  const {
    data: cartSummary,
    isLoading: isCartSummaryLoading,
    error: cartSummaryError,
    refetch: refetchCartSummary,
  } = useCartSummary({
    selectedVoucherIds:
      applicableVouchers && applicableVouchers.validatedVouchers.length > 0
        ? applicableVouchers?.validatedVouchers
            .filter((s) => s.mv_is_selected === true)
            .map((s) => s.mv_id)
        : [],
    pointsToRedeem: pointsRedeemToCalculate
      ? parseInt(pointsRedeemToCalculate, 10)
      : 0,
  });

  const [voucherSheetState, setVoucherSheetState] = useState({
    isOpen: false,
    triggeredBy: "desktop" as "desktop" | "mobile",
  });

  const [isDebouncing, setIsDebouncing] = useState(false);

  const handleRedeemPoints = () => {
    if (totalSelectedVouchers > 0) {
      toast.error("You can't redeem points and voucher at the same time");
      return;
    }

    if(user?.points && user?.points < 100000) {
      toast.error("You can't redeem points below 100,000");
      return;
    }

    if(parseInt(localPointsInput, 10) % 100000 !== 0) {
      toast.error("Points to redeem must be multiplier of 100,000");
      return;
    }

    setPointsRedeemToCalculate(localPointsInput);
    setPersistedPoints(localPointsInput);
  };

  const handleCancelRedeemPoints = () => {
    setLocalPointsInput("");
    // Clear the value used for API calculation
    setPointsRedeemToCalculate("");
    // Clear the persisted value in localStorage via Zustand
    clearPersistedPoints();
  };

  const handleDesktopVoucherOpen = (open: boolean) => {
    setVoucherSheetState({
      isOpen: open,
      triggeredBy: "desktop",
    });
  };

  const handleMobileVoucherOpen = (open: boolean) => {
    setVoucherSheetState({
      isOpen: open,
      triggeredBy: "mobile",
    });
  };

  const [inputFeedback] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const allItems = useMemo(() => {
    return stores.flatMap((store) => store.items);
  }, [stores]);

  const updateItemSelection = useUpdateItemSelection();
  const selectAllItems = useSelectAllItems();

  const handleSelectAll = async (checked: boolean) => {
    await selectAllItems.mutate({ selected: checked });
    await refetchApplicableVouchers();
  };

  const handleSelectItem = async (id: number, selected: boolean) => {
    await updateItemSelection.mutate({ itemId: id, selected });
    await refetchApplicableVouchers();
  };

  const handleQuantityChange = async (itemId: number, quantity: number) => {
    await updateItemQuantity({ itemId, quantity });
    await refetchApplicableVouchers();
  };

  const handleRemoveItem = (itemId: number) => {
    removeItem(itemId);
  };

  const handleClearCart = async () => {
    await clearCart();
    await resetVouchers();
    await refetchApplicableVouchers();
  };

  const handleSelectVoucherInSheet = async (voucherId: number) => {
    if (Number(pointsRedeemToCalculate) > 0) {
      toast.error("You can't redeem points and voucher at the same time");
      return;
    }
    if (selectedVoucherIds.includes(voucherId)) {
      removeVoucher(voucherId);
    } else {
      addVoucher(voucherId);
    }
    await refetchApplicableVouchers();
  };

  const handleClearVouchers = async () => {
    resetVouchers();
    await refetchApplicableVouchers();
    await refetchCartSummary();
  };

  const [voucherCode, setVoucherCode] = useState("");
  const [foundVoucher, setFoundVoucher] = useState<Voucher | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSearchingVoucher, setIsSearchingVoucher] = useState(false);

  const handleSearchVoucher = async () => {
    try {
      if (!voucherCode.trim()) {
        toast.error(t("Pages.vouchers.enterVoucherCode"));
        return;
      }

      setIsSearchingVoucher(true);

      const voucher = await getVoucherByCode(voucherCode);

      if (voucher) {
        setFoundVoucher(voucher);
        setIsDialogOpen(true);
      } else {
        toast.error(t("Pages.vouchers.voucherNotFound"));
      }
    } catch {
      toast.error(t("Pages.vouchers.voucherNotFound"));
    } finally {
      setIsSearchingVoucher(false);
    }
  };

  const handleApplyVouchers = async () => {
    await refetchCartSummary();
    await refetchApplicableVouchers();
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setFoundVoucher(null);
  };

  const selectedItems = allItems.filter((item) => item.selected);
  const totalItemsPrice = cartSummary?.totalItemsPrice || 0;
  const totalItemsSelected = cartSummary?.totalItemsSelected || 0;
  const totalPrice = cartSummary?.totalPrice || 0;
  const totalItemsDiscountPrice = cartSummary?.totalItemsDiscountPrice || 0;
  const totalDiscountAmount = cartSummary?.totalDiscountAmount || 0;
  const totalPointsEarned = cartSummary?.totalPointsEarned || 0;
  const totalCouponAmount = cartSummary?.totalCouponAmount || 0;
  const totalPointsAmount = cartSummary?.totalPointsAmount || 0;
  const totalSelectedVouchers = selectedVoucherIds.length;
  const totalCashbackPointsEarned = cartSummary?.totalCashbackPointsEarned || 0;
  const totalCashbackCouponEarned = cartSummary?.totalCashbackCouponEarned || 0;
  const isPointsEarned = cartSummary?.isPointsEarned || false;

  const isCalculating =
    isUpdatingQuantity ||
    isRemovingItem ||
    isCartSummaryLoading ||
    updateItemSelection.isPending ||
    selectAllItems.isPending ||
    isDebouncing;

  useEffect(() => {
    if (!applicableVouchers?.validatedVouchers) {
      return;
    }
    const serverValidatedSelectedIds = applicableVouchers.validatedVouchers
      .filter((voucher) => voucher.mv_is_selected)
      .map((voucher) => voucher.mv_id);
    syncVouchers(serverValidatedSelectedIds);
  }, [applicableVouchers, syncVouchers]);

  useEffect(() => {
    if (cartSummaryError) {
      toast.error("Gagal memuat ringkasan belanja");
    }
  }, [cartSummaryError]);

  useEffect(() => {
    if (error) {
      toast.error("Gagal memuat keranjang");
    }
  }, [error]);

  useEffect(() => {
    if (isVouchersError) {
      toast.error("Gagal memuat voucher");
    }
  }, [isVouchersError]);

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div className="w-full min-h-[75vh]">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-900 mb-1 sm:mb-2">
          Keranjang Belanja
        </h1>
        <p className="text-sm text-gray-600">
          Tinjau dan pilih item yang ingin Anda checkout
        </p>
      </div>

      {isLoading ? (
        <CartPageSkeleton />
      ) : !cart || stores.length === 0 || allItems.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <div className="flex flex-col lg:flex-row lg:gap-8">
            <div className="flex-1 space-y-3 sm:space-y-4 mb-6 lg:mb-0 pb-28 lg:pb-0">
              {!user?.isMember && <NonMemberWarningBanner />}
              {!isHasPhoneNumber && <NoPhoneNumberWarningBanner />}
              {cartSummaryError && (
                <div className="p-3 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 rounded-sm text-sm flex items-center justify-between">
                  <p>Gagal memuat ringkasan belanja. Silakan coba lagi.</p>
                  <Button
                    variant="ghost_danger"
                    onClick={() => refetchCartSummary()}
                    className="rounded-sm text-sm"
                  >
                    Coba Lagi
                  </Button>
                </div>
              )}
              {totalItemsSelected === 0 && <NoitemsSelectedWarningBanner />}

              <div className="bg-white border rounded-sm p-3 sm:p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="select-all"
                    checked={cart.allSelected}
                    onCheckedChange={(checked) =>
                      handleSelectAll(Boolean(checked))
                    }
                    className="border-gray-300"
                  />
                  <label
                    htmlFor="select-all"
                    className="text-sm font-medium text-gray-700"
                  >
                    Pilih Semua ({allItems.length} item)
                  </label>
                </div>

                <div className="h-8">
                  {selectedItems.length > 0 && (
                    <Button
                      variant="ghost"
                      onClick={handleClearCart}
                      className="hover:bg-red-50 hover:text-red-500 h-8"
                    >
                      <p className="text-sm">Hapus Semua</p>
                      <Trash2 className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>

              {stores.map((store) => (
                <div
                  key={store.storeNo}
                  className="bg-white border overflow-hidden rounded-sm"
                >
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">
                          {store.storeName || `Store ${store.storeNo}`}
                        </h3>
                        {store.storeAddress && (
                          <p className="text-xs text-gray-500 mt-1">
                            {store.storeAddress}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          {store.totalItems} item(s)
                        </p>
                        <p className="text-sm font-medium text-gray-900">
                          {formatCurrency(store.totalPrice)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {[...store.items]
                      .sort((a, b) => a.id - b.id)
                      .map((item) => (
                        <CartPageItem
                          key={item.id}
                          item={item}
                          onSelectItem={handleSelectItem}
                          onQuantityChange={handleQuantityChange}
                          onRemoveItem={handleRemoveItem}
                          isUpdating={isUpdatingQuantity || isDebouncing}
                          isRemoving={
                            isRemovingItem && removingItemId === item.id
                          }
                          setIsDebouncing={setIsDebouncing}
                        />
                      ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden lg:block w-full lg:w-96 lg:flex-shrink-0 space-y-3 sm:space-y-4">
              {isCalculating ? (
                <OrderSummarySkeleton />
              ) : (
                <OrderSummary
                  totalCashbackCouponEarned={totalCashbackCouponEarned}
                  isHasPhoneNumber={isHasPhoneNumber}
                  isMember={user?.isMember ?? false}
                  isCalculating={isCalculating}
                  isPointsEarned={isPointsEarned}
                  selectedItems={selectedItems}
                  totalSelectedVouchers={totalSelectedVouchers}
                  totalItemsPrice={totalItemsPrice}
                  totalItemsSelected={totalItemsSelected}
                  totalPrice={totalPrice}
                  totalItemsDiscountPrice={totalItemsDiscountPrice}
                  totalDiscountAmount={totalDiscountAmount}
                  totalPointsEarned={totalPointsEarned}
                  totalCashbackPointsEarned={totalCashbackPointsEarned}
                  totalCouponAmount={totalCouponAmount}
                  totalPointsAmount={totalPointsAmount}
                  userPoints={user?.points ?? 0}
                  pointsRedeemToCalculate={pointsRedeemToCalculate}
                  totalRedeemablePoints={
                    cartSummary?.totalRedeemablePoints ?? 0
                  }
                  isVouchersLoading={isVouchersLoading}
                  isSearchingVoucher={isSearchingVoucher}
                  foundVoucher={foundVoucher}
                  isDialogOpen={isDialogOpen}
                  isVouchersRefetching={isVouchersRefetching}
                  isOpen={
                    voucherSheetState.isOpen &&
                    voucherSheetState.triggeredBy === "desktop"
                  }
                  applicableVouchers={
                    applicableVouchers?.validatedVouchers || []
                  }
                  voucherCodeInput={voucherCode}
                  inputFeedback={inputFeedback}
                  handleSearchVoucher={handleSearchVoucher}
                  pointsToRedeem={localPointsInput}
                  setPointsToRedeem={setLocalPointsInput}
                  handleApplyVouchers={handleApplyVouchers}
                  onOpenChange={handleDesktopVoucherOpen}
                  onCheckout={async () => {
                    await queryClient.invalidateQueries({
                      queryKey: [...checkoutKeys.all],
                    });

                    setTimeout(() => {
                      router.push("/checkout");
                    }, 500);
                  }}
                  onJoinMember={() => router.push("/membership/register")}
                  handleClearVouchers={handleClearVouchers}
                  handleSelectVoucherInSheet={handleSelectVoucherInSheet}
                  setVoucherCodeInput={setVoucherCode}
                  handleRedeemPoints={handleRedeemPoints}
                  handleCancelRedeemPoints={handleCancelRedeemPoints}
                />
              )}
            </div>
          </div>
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm z-50">
            <MobileSummaryDrawer
              totalCashbackCouponEarned={totalCashbackCouponEarned}
              isHasPhoneNumber={isHasPhoneNumber}
              isMember={user?.isMember ?? false}
              isCalculating={isCalculating}
              isPointsEarned={isPointsEarned}
              selectedItems={selectedItems}
              totalSelectedVouchers={totalSelectedVouchers}
              totalItemsPrice={totalItemsPrice}
              totalItemsSelected={totalItemsSelected}
              totalPrice={totalPrice}
              totalItemsDiscountPrice={totalItemsDiscountPrice}
              totalDiscountAmount={totalDiscountAmount}
              totalPointsEarned={totalPointsEarned}
              totalCouponAmount={totalCouponAmount}
              totalPointsAmount={totalPointsAmount}
              totalCashbackPointsEarned={totalCashbackPointsEarned}
              totalRedeemablePoints={cartSummary?.totalRedeemablePoints ?? 0}
              isVouchersRefetching={isVouchersRefetching}
              userPoints={user?.points ?? 0}
              pointsToRedeem={localPointsInput}
              pointsRedeemToCalculate={pointsRedeemToCalculate}
              isVouchersLoading={isVouchersLoading}
              isSearchingVoucher={isSearchingVoucher}
              foundVoucher={foundVoucher}
              isDialogOpen={isDialogOpen}
              isOpen={
                voucherSheetState.isOpen &&
                voucherSheetState.triggeredBy === "mobile"
              }
              applicableVouchers={applicableVouchers?.validatedVouchers || []}
              voucherCodeInput={voucherCode}
              inputFeedback={inputFeedback}
              setPointsToRedeem={setLocalPointsInput}
              handleSearchVoucher={handleSearchVoucher}
              handleApplyVouchers={handleApplyVouchers}
              onOpenChange={handleMobileVoucherOpen}
              setVoucherCodeInput={setVoucherCode}
              onCheckout={() => router.push("/checkout")}
              onJoinMember={() => router.push("/membership/register")}
              handleClearVouchers={handleClearVouchers}
              handleSelectVoucherInSheet={handleSelectVoucherInSheet}
              handleRedeemPoints={handleRedeemPoints}
              handleCancelRedeemPoints={handleCancelRedeemPoints}
            />
          </div>

          <VoucherClaimDialog
            voucher={foundVoucher}
            isOpen={isDialogOpen}
            onClose={handleCloseDialog}
          />
        </>
      )}
    </div>
  );
}
