import { claimVoucher } from "@/lib/api/user/voucher/voucher-api";
import { VOUCHERS_QUERY_KEY } from "@/lib/api/user/voucher/voucher-hooks";
import { Voucher } from "@/lib/api/user/voucher/voucher-schema";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Gift, Tag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const VoucherClaimCard = ({ voucher }: { voucher: Voucher }) => {
  const t = useTranslations();
  const isExpired = voucher.mv_expired_date
    ? new Date(voucher.mv_expired_date) > new Date()
    : false;
  return (
    <Card
      className={cn(
        "w-full max-w-md mx-auto border-2 rounded-sm",
        isExpired
          ? "border-gray-200 bg-gray-50"
          : "border-sunshine bg-sunshine/10"
      )}
    >
      <CardContent className="p-6 flex flex-col items-center text-center rounded-sm">
        <Tag
          className={cn(
            "size-8 mb-2",
            isExpired ? "text-gray-400" : "text-sunshine"
          )}
        />
        <h3
          className={cn(
            "font-semibold text-xl mb-1",
            isExpired ? "text-gray-500" : "text-yellow-900"
          )}
        >
          {voucher.mv_voucher_name}
        </h3>
        <p
          className={cn(
            "text-sm mb-3",
            isExpired ? "text-gray-600" : "text-yellow-800"
          )}
        >
          {voucher.mv_voucher_description}
        </p>
        <div className="flex flex-col gap-1 w-full max-w-xs mx-auto mb-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              {t("Pages.vouchers.discount")}:
            </span>
            <span className="font-semibold">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(Number(voucher.mv_voucher_discount_price))}
            </span>
          </div>
          {voucher.mv_expired_date && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">
                {t("Pages.vouchers.validUntil")}:
              </span>
              <span className="font-semibold">
                {new Date(voucher.mv_expired_date).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
        <div
          className={cn(
            "px-4 py-2 border-2 border-dashed rounded-sm font-mono text-lg inline-block",
            isExpired
              ? "border-gray-300 text-gray-500"
              : "border-sunshine text-yellow-900 bg-white"
          )}
        >
          {voucher.mv_uuid}
        </div>
        {isExpired && (
          <div className="mt-2 bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-semibold">
            {t("Pages.vouchers.expired")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default function VoucherClaimDialog({
  voucher,
  isOpen,
  onClose,
}: {
  voucher: Voucher | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const [isClaiming, setIsClaiming] = useState(false);

  if (!voucher) return null;

  const isExpired = voucher.mv_expired_date
    ? new Date(voucher.mv_expired_date) > new Date()
    : false;

  const handleClaim = async () => {
    try {
      setIsClaiming(true);
      const claimedVoucher = await claimVoucher(voucher.mv_uuid);

      setIsClaiming(false);
      onClose();
      toast.success(
        t("Pages.vouchers.voucherClaimed", {
          title: claimedVoucher?.mv_voucher_name || "",
        })
      );
      queryClient.invalidateQueries({ queryKey: [VOUCHERS_QUERY_KEY] });
    } catch {
      toast.error(t("Pages.vouchers.voucherClaimFailed"));
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            {t("Pages.vouchers.voucherFound")}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <VoucherClaimCard voucher={voucher} />
        </div>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t("Common.cancel")}
          </Button>
          {!isExpired && (
            <Button
              onClick={handleClaim}
              variant="default_black"
              disabled={isClaiming}
              className="w-full sm:w-auto"
            >
              {isClaiming ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t("Pages.vouchers.claiming")}
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  {t("Pages.vouchers.claimVoucher")}
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CouponClaimDialog({
  voucher,
  isOpen,
  onClose,
  onClaim,
}: {
  voucher: Voucher | null;
  isOpen: boolean;
  onClose: () => void;
  onClaim: (voucher: Voucher) => void;
}) {
  const queryClient = useQueryClient();
  const t = useTranslations();
  const [isClaiming, setIsClaiming] = useState(false);

  if (!voucher) return null;

  const isExpired = voucher.mv_expired_date
    ? new Date(voucher.mv_expired_date) > new Date()
    : false;

  const handleClaim = async () => {
    try {
      setIsClaiming(true);
      const claimedVoucher = await claimVoucher(voucher.mv_uuid);
      if (claimedVoucher) {
        onClaim(claimedVoucher);
      }
      setIsClaiming(false);
      onClose();
      queryClient.invalidateQueries({ queryKey: [VOUCHERS_QUERY_KEY] });
    } catch {
      toast.error(t("Pages.vouchers.voucherClaimFailed"));
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            {t("Pages.coupons.couponFound")}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <VoucherClaimCard voucher={voucher} />
        </div>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {t("Common.cancel")}
          </Button>
          {!isExpired && (
            <Button
              onClick={handleClaim}
              variant="default_black"
              disabled={isClaiming}
              className="w-full sm:w-auto"
            >
              {isClaiming ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t("Pages.coupons.claiming")}
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  {t("Pages.vouchers.claimVoucher")}
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
