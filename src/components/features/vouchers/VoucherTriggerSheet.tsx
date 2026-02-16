import React, { useRef, useLayoutEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Gift, Ticket, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ApplicableVoucherList } from "@/lib/api/user/voucher/voucher-schema";
import ApplicableVoucherCard from "@/components/pages/user/voucher/ApplicableVoucherCard";
import { Skeleton } from "@/components/ui/skeleton";
import VoucherCardSkeleton from "./VoucherCardSkeleton";
import { Spinner } from "@/components/ui/spinner";

export interface VoucherTriggerSheetProps {
  applicableVouchers: ApplicableVoucherList;
  totalSelectedVouchers: number;
  voucherCodeInput: string;
  inputFeedback: { message: string; type: "success" | "error" } | null;
  isVouchersLoading: boolean;
  handleClearVouchers: () => void;
  handleSearchVoucher: () => void;
  handleSelectVoucherInSheet: (voucherId: number) => void;
  setVoucherCodeInput: (code: string) => void;
  handleApplyVouchers: () => void;
  onOpenChange?: (open: boolean) => void;
  totalItemsSelected: number;
  isSearchingVoucher: boolean;
  isOpen: boolean;
}

// TODO: Need to fix the scroll not restore after refetching
export const VoucherTriggerSheet: React.FC<VoucherTriggerSheetProps> = ({
  handleClearVouchers,
  applicableVouchers,
  totalSelectedVouchers,
  handleSearchVoucher,
  handleSelectVoucherInSheet,
  voucherCodeInput,
  setVoucherCodeInput,
  inputFeedback,
  handleApplyVouchers,
  isVouchersLoading,
  onOpenChange,
  totalItemsSelected,
  isSearchingVoucher,
  isOpen,
}) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const scrollPositionRef = useRef<number>(0);

  useLayoutEffect(() => {
    if (!isVouchersLoading && scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollPositionRef.current;
    }
  }, [isVouchersLoading]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      scrollPositionRef.current = 0;
    }
    if (onOpenChange) {
      onOpenChange(open);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    scrollPositionRef.current = e.currentTarget.scrollTop;
  };

  return (
    <Sheet onOpenChange={handleOpenChange} open={isOpen}>
      <SheetTrigger asChild>
        {isVouchersLoading ? (
          <Skeleton className="w-full h-11 bg-sunshine-200 rounded-sm animate-pulse flex items-center justify-center gap-2">
            <p className="text-sm font-medium text-sunshine-700">
              Memuat Voucher...
            </p>
          </Skeleton>
        ) : (
          <div
            className={cn(
              "rounded-sm w-full h-12 p-3 cursor-pointer transition-all duration-300 ease-in-out flex justify-center border",
              totalSelectedVouchers > 0
                ? "border border-emerald-500 bg-emerald-50 hover:border-emerald-600 hover:bg-emerald-100"
                : "border border-blue-500 bg-blue-50 hover:border-blue-600 hover:bg-blue-100"
            )}
          >
            {totalSelectedVouchers > 0 ? (
              <div className="flex justify-between items-center w-full">
                <div className="flex items-center space-x-3">
                  <Ticket className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <p className="text-sm font-medium text-emerald-700">
                    {totalSelectedVouchers} Voucher Diterapkan
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-gray-400 hover:text-red-500 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClearVouchers();
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-sm text-blue-500">
                <Gift className="w-5 h-5" />
                <span className="font-medium">Gunakan Voucher</span>
              </div>
            )}
          </div>
        )}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg bg-gray-50 flex flex-col p-0">
        <SheetHeader className="p-4 md:p-6 pb-0">
          <SheetTitle>Pilih Voucher & Coupon</SheetTitle>
          <SheetDescription>
            Anda bisa memilih lebih dari satu voucher & coupon jika berlaku.
          </SheetDescription>
        </SheetHeader>
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex space-x-2">
            <Input
              placeholder="Masukkan kode voucher"
              value={voucherCodeInput}
              onChange={(e) => setVoucherCodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearchVoucher();
              }}
              className="border-gray-300 h-10"
            />
            <Button
              onClick={handleSearchVoucher}
              variant="default_black"
              className="w-auto h-10"
              disabled={isSearchingVoucher}
            >
              {isSearchingVoucher && <Spinner className="size-4" />}
              Terapkan
            </Button>
          </div>
          {inputFeedback && (
            <p
              className={`text-xs mt-2 ${
                inputFeedback.type === "success"
                  ? "text-emerald-600"
                  : "text-red-600"
              }`}
            >
              {inputFeedback.message}
            </p>
          )}
        </div>
        <div className="flex-1 overflow-hidden">
          <div
            className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400"
            ref={scrollAreaRef}
            onScroll={handleScroll} // <-- Add this back
          >
            {isVouchersLoading ? (
              <div className="p-4 md:p-6 space-y-3">
                <VoucherCardSkeleton />
                <VoucherCardSkeleton />
                <VoucherCardSkeleton />
              </div>
            ) : applicableVouchers && applicableVouchers.length > 0 ? (
              <div className="p-4 md:p-6 space-y-3">
                {applicableVouchers?.map((voucher) => {
                  const isExpired = voucher.mv_expired_date
                    ? new Date(voucher.mv_expired_date) < new Date()
                    : false;
                  const isUsed = voucher.mv_used_by !== null;
                  const isDisabled =
                    isVouchersLoading ||
                    isExpired ||
                    isUsed ||
                    !voucher.mv_is_eligible;
                  return (
                    <button
                      key={voucher.mv_id}
                      onClick={() => {
                        if (voucher.mv_is_eligible && !isDisabled) {
                          handleSelectVoucherInSheet(voucher.mv_id);
                        }
                      }}
                      className={cn(
                        "w-full",
                        isDisabled ? "" : "cursor-pointer"
                      )}
                      disabled={isDisabled}
                    >
                      <ApplicableVoucherCard
                        voucher={voucher}
                        isSelected={voucher.mv_is_selected}
                        isDisabled={isDisabled}
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 p-6">
                <Ticket className="w-16 h-16 mb-4 text-gray-300" />
                <p className="font-semibold text-gray-700">
                  Saat Ini Belum Ada Voucher atau Coupon
                </p>
                <p className="text-sm">
                  Nantikan promo dan voucher/coupon menarik lainnya di sini.
                </p>
              </div>
            )}
          </div>
        </div>

        <SheetFooter className="p-4 sm:p-6 border-t bg-white">
          <SheetClose asChild>
            <Button
              onClick={handleApplyVouchers}
              className="w-full h-11"
              variant="default_2"
              disabled={totalItemsSelected === 0 || totalSelectedVouchers === 0}
            >
              {totalItemsSelected > 0 && totalSelectedVouchers > 0
                ? `Gunakan (${totalSelectedVouchers}) Voucher`
                : "Pilih item terlebih dahulu"}
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default VoucherTriggerSheet;
