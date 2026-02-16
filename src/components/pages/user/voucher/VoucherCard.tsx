import { Voucher } from "@/lib/api/user/voucher/voucher-schema";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { useSelectedVouchersStore } from "@/stores/voucher";
import { toast } from "sonner";
import { startTransition } from "react";

export default function VoucherCard({
  voucher,
  onCopy,
  totalCartAmount,
}: {
  voucher: Voucher;
  onCopy: (code: string) => void;
  totalCartAmount: number;
}) {
  const getExpirationDate = () => {
    if (voucher.mv_expired_date) {
      return new Date(voucher.mv_expired_date);
    }
    const currentYear = new Date().getFullYear();
    return new Date(currentYear, 11, 31);
  };

  const expirationDate = getExpirationDate();
  const isExpired = expirationDate < new Date();
  const isUsed = voucher.mv_used_by !== null;
  const router = useRouter();
  const { addVoucher } = useSelectedVouchersStore();

  function selectVoucher() {
    if (totalCartAmount <= 0) {
      toast.error("Kamu perlu memiliki item di cart");
      return;
    }
    addVoucher(voucher.mv_id);
    toast.success(
      `${voucher.mv_voucher_name} telah dipakai menjadi voucher/kupon`
    );
    startTransition(() => {
      router.push("/cart");
    });
  }

  return (
    <Card
      className={cn(
        "relative overflow-hidden rounded-l-none flex transition-all duration-200"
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
          <Tag className="size-4" />
        </div>

        <div className="flex-1 px-4 py-3 flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <div className="flex-1 mr-3">
              <h3 className="font-semibold text-sm leading-tight text-black">
                {voucher.mv_voucher_name}
              </h3>
              <p className="text-xs mt-0.5 leading-tight text-gray-600">
                {voucher.mv_voucher_description}
              </p>
            </div>
            <div className="flex items-center gap-2 absolute top-4 right-4">
              {isUsed && (
                <div className="text-xs px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700">
                  Used
                </div>
              )}
            </div>
          </div>

          {/* Discount Value and Min Purchase */}
          <div className="mt-1 flex flex-col justify-between items-start gap-1">
            <div className="text-base font-semibold text-gray-950">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(Number(voucher.mv_voucher_discount_price))}
            </div>
            {/* <p className="text-xs text-gray-600">
              Min.{" "}
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(voucher.mv_min_apply_discount)}
            </p> */}
          </div>

          <div className="mt-1 pt-2 border-t border-dashed border-sunshine/30 relative w-full">
            <div className="flex justify-between items-end gap-2 w-full">
              <div className="flex flex-col gap-2">
                <div className="px-2 py-1 border border-dashed rounded text-xs font-mono flex items-center text-gray-500 bg-gray-50">
                  <p>{voucher.mv_uuid}</p>

                  <Button
                    variant="blank"
                    size="icon"
                    onClick={() => onCopy(voucher.mv_uuid)}
                    className="text-gray-500 hover:text-gray-600 w-fit h-fit ml-2"
                  >
                    <Copy className="size-3" />
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-gray-600">
                    {isExpired
                      ? `Exp. ${expirationDate.toLocaleDateString()}`
                      : `Valid until ${expirationDate.toLocaleDateString()}`}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                className="bg-gray-100"
                onClick={() => selectVoucher()}
              >
                Pakai
                <ArrowUpRight />
              </Button>
            </div>
          </div>
        </div>

        {voucher.mv_is_used && (
          <div className="absolute bottom-0 left-0 w-full h-full bg-black/50 flex items-center justify-center">
            <Badge className="rounded-sm text-center">Telah Terpakai</Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
