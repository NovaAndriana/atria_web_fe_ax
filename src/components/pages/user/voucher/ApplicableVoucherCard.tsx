import { ApplicableVoucher } from "@/lib/api/user/voucher/voucher-schema";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Check, BadgePercent } from "lucide-react";
import { Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { formatRupiah } from "@/utils/currency";

function getNotApplicableCouponType(type: string) {
  switch (type) {
    case "PRICE_RANGE":
      return "Harga produk tidak sesuai";
    case "CATEGORY":
      return "Kategori produk tidak sesuai";
    case "PRODUCT":
      return "Produk tidak sesuai";
    case "STORE":
      return "Toko tidak sesuai";
    default:
      return "Coupon tidak dapat diterapkan";
  }
}

function getNotApplicableVoucherType(type: string) {
  switch (type) {
    case "PRICE_RANGE":
      return "Harga produk tidak sesuai";
    case "CATEGORY":
      return "Kategori produk tidak sesuai";
    case "PRODUCT":
      return "Produk tidak sesuai";
    case "STORE":
      return "Toko tidak sesuai";
    default:
      return "Voucher tidak dapat diterapkan";
  }
}

export default function ApplicableVoucherCard({
  voucher,
  isSelected = false,
  isDisabled,
}: {
  voucher: ApplicableVoucher;
  isSelected?: boolean;
  isDisabled: boolean;
}) {
  const t = useTranslations();
  const getExpirationDate = () => {
    if (voucher.mv_expired_date) {
      return new Date(voucher.mv_expired_date);
    }
    const currentYear = new Date().getFullYear();
    return new Date(currentYear, 11, 31);
  };

  const expirationDate = getExpirationDate();
  const isExpired = expirationDate < new Date();

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(t("Pages.vouchers.copiedToClipboard", { code }));
  };

  return (
    <div className="relative">
      {isSelected && !isDisabled && (
        <Badge className="absolute -top-2 -right-2 z-10 bg-sunshine text-black rounded-full p-1.5 shadow-lg">
          <Check className="size-3" />
        </Badge>
      )}

      <Card
        className={cn(
          "relative overflow-hidden rounded-l-none flex transition-all",
          isDisabled ? "bg-gray-50" : "bg-white",
          "border-gray-200 hover:border-gray-300 hover:bg-gray-100"
        )}
        style={{
          maskImage: `radial-gradient(circle at 0% 0%, transparent 5px, black 4px), radial-gradient(circle at 0% 10%, transparent 5px, black 4px), radial-gradient(circle at 0% 20%, transparent 5px, black 4px), radial-gradient(circle at 0% 30%, transparent 5px, black 4px), radial-gradient(circle at 0% 40%, transparent 5px, black 4px), radial-gradient(circle at 0% 50%, transparent 5px, black 4px), radial-gradient(circle at 0% 60%, transparent 5px, black 4px), radial-gradient(circle at 0% 70%, transparent 5px, black 4px), radial-gradient(circle at 0% 80%, transparent 5px, black 4px), radial-gradient(circle at 0% 90%, transparent 5px, black 4px), radial-gradient(circle at 0% 100%, transparent 5px, black 4px)`,
          maskComposite: "intersect",
          WebkitMaskImage: `radial-gradient(circle at 0% 0%, transparent 5px, black 5px), radial-gradient(circle at 0% 10%, transparent 5px, black 5px), radial-gradient(circle at 0% 20%, transparent 5px, black 5px), radial-gradient(circle at 0% 30%, transparent 5px, black 5px), radial-gradient(circle at 0% 40%, transparent 5px, black 5px), radial-gradient(circle at 0% 50%, transparent 5px, black 5px), radial-gradient(circle at 0% 60%, transparent 5px, black 5px), radial-gradient(circle at 0% 70%, transparent 5px, black 5px), radial-gradient(circle at 0% 80%, transparent 5px, black 5px), radial-gradient(circle at 0% 90%, transparent 5px, black 5px), radial-gradient(circle at 0% 100%, transparent 5px, black 5px)`,
          WebkitMaskComposite: "source-in",
        }}
      >
        <CardContent className="flex h-full">
          <div className="bg-sunshine max-w-1/4 grow flex items-center justify-center">
            <BadgePercent className="size-7" />
          </div>

          <div className="flex-1 px-4 py-3 flex flex-col items-start">
            <div className="flex justify-between items-center mb-2">
              <div className="flex-1 mr-3 flex flex-col items-start">
                <h3
                  className={`font-semibold text-sm leading-tight ${
                    isDisabled ? "text-gray-500" : "text-black"
                  }`}
                >
                  {voucher.mv_voucher_name}
                </h3>
                <p
                  className={`text-xs mt-0.5 leading-tight text-start ${
                    isDisabled ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  {voucher.mv_voucher_description}
                </p>
              </div>
              <div className="flex items-center gap-2 absolute top-0 right-4">
                {voucher.mv_is_used && (
                  <div className="text-xs px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700">
                    Used
                  </div>
                )}
              </div>
            </div>

            {/* Discount Value and Min Purchase */}
            <div className="mt-1 flex flex-col justify-between items-start gap-1">
              <div
                className={`text-base font-semibold ${
                  isDisabled ? "text-gray-500" : "text-gray-950"
                }`}
              >
                {new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                }).format(Number(voucher.mv_voucher_discount_price))}
              </div>
              {/* <p
                className={`text-xs ${
                  isDisabled ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Min.{" "}
                {new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                }).format(voucher.mv_min_apply_discount)}
              </p> */}
            </div>

            <div className="mt-3 border-t border-dashed border-sunshine/30 relative w-full">
              <div className="flex justify-between items-center gap-2 w-full">
                <div
                  className={`px-2 py-1 border border-dashed rounded text-xs font-mono flex items-center ${
                    isDisabled
                      ? "border-gray-300 text-gray-500"
                      : "border-black/10 text-gray-500 bg-gray-50"
                  }`}
                >
                  <p>{voucher.mv_uuid}</p>

                  {!isDisabled && (
                    <div
                      onClick={() => handleCopy(voucher.mv_uuid)}
                      className="text-gray-500 hover:text-gray-600 w-fit h-fit ml-2 cursor-pointer"
                    >
                      <Copy className="size-3" />
                    </div>
                  )}
                </div>
                <div className="flex items-center text-end gap-2">
                  <p
                    className={`text-xs ${
                      isDisabled ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {isExpired
                      ? `Exp. ${expirationDate.toLocaleDateString()}`
                      : `Valid until ${expirationDate.toLocaleDateString()}`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        {!voucher.mv_is_eligible && (
          <div className="absolute inset-0 bg-gray-950/50 flex flex-col items-center justify-center">
            <div className="bg-white text-gray-950 px-3 py-2 rounded-sm">
              <div className="text-sm rounded-t-sm relative">
                {voucher.mv_ticket_type.includes("VOUCHER")
                  ? getNotApplicableVoucherType(voucher.mv_not_eligible_type)
                  : getNotApplicableCouponType(voucher.mv_not_eligible_type)}
              </div>
              {voucher.mv_amount_left_to_apply > 0 && (
                <div className="text-xs px-1.5 py-1 text-gray-600">
                  Butuh {formatRupiah(voucher.mv_amount_left_to_apply)} lagi
                  untuk memakai voucher ini
                </div>
              )}
            </div>
          </div>
        )}

        {isSelected && !isDisabled && (
          <div className="absolute inset-0 bg-black/10"></div>
        )}
      </Card>
    </div>
  );
}
