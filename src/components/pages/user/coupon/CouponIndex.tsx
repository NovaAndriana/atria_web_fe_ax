"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Gift, Plus } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useCoupons } from "@/lib/api/user/voucher/voucher-hooks";
import { Voucher } from "@/lib/api/user/voucher/voucher-schema";
import { getVoucherByCode } from "@/lib/api/user/voucher/voucher-api";
import VoucherCard from "../voucher/VoucherCard";
import { CouponClaimDialog } from "../voucher/VoucherClaimDialog";
import VoucherCardSkeleton from "@/components/features/vouchers/VoucherCardSkeleton";
import { useCart } from "@/lib/api/cart/cart-hooks";

export default function VoucherCouponIndex() {
  const t = useTranslations();
  const { cart } = useCart();
  const { data: vouchers, isLoading } = useCoupons();
  const [voucherCode, setVoucherCode] = useState("");
  const [foundVoucher, setFoundVoucher] = useState<Voucher | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(t("Pages.coupons.copiedToClipboard", { code }));
  };

  const handleSearchVoucher = async () => {
    try {
      if (!voucherCode.trim()) {
        toast.error(t("Pages.coupons.enterCouponCode"));
        return;
      }

      setIsSearching(true);

      const voucher = await getVoucherByCode(voucherCode);

      if (voucher) {
        setFoundVoucher(voucher);
        setIsDialogOpen(true);
      } else {
        toast.error(t("Pages.coupons.couponNotFound"));
      }
    } catch {
      toast.error(t("Pages.coupons.couponNotFound"));
    } finally {
      setIsSearching(false);
    }
  };

  const handleClaimVoucher = (voucher: Voucher) => {
    // TODO: Implement actual voucher claiming logic
    toast.success(
      t("Pages.coupons.couponClaimed", { title: voucher.mv_voucher_name })
    );
    setVoucherCode("");
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setFoundVoucher(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="md:text-2xl text-lg font-semibold md:font-semibold flex items-center gap-2">
          {t("Pages.coupons.title")}
        </h1>
      </div>

      {/* Voucher Code Input */}
      <Card className="shadow-none border-gray-200 p-4">
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder={t("Pages.coupons.enterCouponCodePlaceholder")}
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                className="w-full text-sm bg-gray-50"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearchVoucher();
                  }
                }}
              />
            </div>
            <Button
              variant="default_black"
              onClick={handleSearchVoucher}
              disabled={isSearching}
              className="w-full sm:w-auto text-sm transition-none"
            >
              {isSearching ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {t("Pages.coupons.searching")}
                </>
              ) : (
                <>
                  <Plus className="size-4" />
                  {t("Pages.coupons.addCoupon")}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Voucher List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(6)].map((_, i) => (
            <VoucherCardSkeleton key={i} />
          ))}
        </div>
      ) : !vouchers || vouchers.length === 0 ? (
        <Card className="shadow-none border-gray-200 p-12 text-center">
          <CardContent className="p-0">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Gift className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("Pages.coupons.noCouponsTitle")}
            </h3>
            <p className="text-gray-600">
              {t("Pages.coupons.noCouponsDescription")}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vouchers?.map((voucher) => (
            <VoucherCard
              key={voucher.mv_uuid}
              voucher={voucher}
              onCopy={handleCopyCode}
              totalCartAmount={cart?.flatItems?.length ?? 0}
            />
          ))}
        </div>
      )}

      {/* Voucher Claim Dialog */}
      <CouponClaimDialog
        voucher={foundVoucher}
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        onClaim={handleClaimVoucher}
      />
    </div>
  );
}
