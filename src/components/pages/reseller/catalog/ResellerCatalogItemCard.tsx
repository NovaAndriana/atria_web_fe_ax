"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Share2, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { cn } from "@/lib/utils";
import {
  useDeleteCatalog,
  useShareCatalog,
} from "@/lib/api/reseller/reseller-hooks";
import { TCatalogItem } from "@/lib/api/reseller/reseller-catalog-schema";
import { generateProductsDetailWithResellerLink } from "@/utils/url";

// util reseller
import {
  shareResellerProductInstant,
} from "@/utils/reseller-share";

const formatPriceText = (value: string) =>
  `Rp ${parseInt(value || "0", 10).toLocaleString("id-ID")}`;

type Props = {
  item: TCatalogItem;
  onDeleted?: (sku: string) => void;
};

export default function ResellerCatalogItemCard({ item, onDeleted }: Props) {
  const { mutate: deleteCatalog, isPending: isDeleting } = useDeleteCatalog();
  const shareCatalogMutation = useShareCatalog();
  const [isSharing, setIsSharing] = useState(false);

  const tl = useTranslations();

  // ========== LOGIC KOMISI ==========
  const basePrice =
    item.product_price_discount && Number(item.product_price_discount) > 0
      ? Number(item.product_price_discount)
      : Number(item.product_price || 0);

  const rawCommissionRate =
    typeof (item as any).product_reseller_percentage === "number"
      ? (item as any).product_reseller_percentage
      : typeof (item as any).mp_product_reseller_percentage === "number"
      ? (item as any).mp_product_reseller_percentage
      : null;

  const rawCommissionAmount =
    typeof (item as any).product_reseller_amount === "number"
      ? (item as any).product_reseller_amount
      : typeof (item as any).mp_product_reseller_amount === "number"
      ? (item as any).mp_product_reseller_amount
      : null;

  let commissionAmount: number | null = null;

  if (rawCommissionRate !== null && rawCommissionRate > 0) {
    commissionAmount =
      basePrice > 0 ? Math.round(basePrice * (rawCommissionRate / 100)) : null;
  } else if (rawCommissionAmount !== null && rawCommissionAmount > 0) {
    commissionAmount = rawCommissionAmount;
  } else {
    commissionAmount = basePrice > 0 ? Math.round(basePrice * 0.2) : null;
  }
  // ================================

  const handleDelete = () => {
    if (!item?.reseller_uuid) {
      toast.error("Reseller tidak ditemukan.");
      return;
    }

    deleteCatalog(
      {
        reseller_uuid: item.reseller_uuid,
        store_id: String(item.product_store_no),
        sku: item.product_sku,
      },
      {
        onSuccess: () => {
          onDeleted?.(item.product_sku);
          toast.success("Item dihapus.");
        },
        onError: (e: any) => {
          toast.error(e?.message ?? "Gagal menghapus item.");
        },
      }
    );
  };

  const handleShareWhatsApp = () => {
    if (isSharing) return;
    setIsSharing(true);

    try {
      // 1) buka WA instan
      shareResellerProductInstant({
        productName: item.product_name,
        originalPrice: Number(item.product_price || 0),
        discountPrice: item.product_price_discount
          ? Number(item.product_price_discount)
          : undefined,
        storeNo: item.product_store_no,
        sku: item.product_sku,
        resellerUuid: item.reseller_uuid ?? undefined,
      });

      // 2) catat share ke BE (background)
      if (item?.reseller_uuid) {
        setTimeout(() => {
          shareCatalogMutation.mutate(
            {
              resellerUuid: item.reseller_uuid!,
              sku: item.product_sku,
              storeId: item.product_store_no,
            },
            {
              onError: () => {
                // silent
              },
            }
          );
        }, 300);
      }
    } catch (err) {
      console.error(err);
      toast.error("Gagal membuka WhatsApp. Coba lagi ya.");
    } finally {
      setTimeout(() => setIsSharing(false), 100);
    }
  };

  return (
    <Card
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-sm border border-black/10 bg-white"
      )}
      key={item.id}
    >
      <Link
        href={generateProductsDetailWithResellerLink({
          reseller_uuid: item.reseller_uuid ?? "",
          storeNo: item.product_store_no,
          sku: item.product_sku,
        })}
        className="h-full flex flex-col"
      >
<div className="relative aspect-square w-full overflow-hidden">
  <Image
    alt={item.product_name}
    src={item.product_image}
    width={280}
    height={280}
    className="h-full w-full object-contain p-3 transition-transform duration-300 ease-in-out group-hover:scale-105"
  />

  {/* Badge KOMISI nempel di pojok kiri ATAS gambar */}
  {commissionAmount !== null && (
    <div className="absolute top-0 left-0 z-10">
      <span
        className="
          inline-flex items-center bg-[#008F4C]
          px-2 py-[1px]
          text-[9px] md:text-[10px]
          font-semibold text-white leading-none
          whitespace-nowrap
          rounded-br-full          /* cuma sudut kanan bawah yang melengkung */
        "
      >
        Rp {commissionAmount.toLocaleString("id-ID")} KOMISI
      </span>
    </div>
  )}
</div>



        <CardContent className="flex flex-1 flex-col p-3 md:p-4">
          <h3 className="mb-2 line-clamp-2 max-h-[40px] font-medium leading-tight text-foreground text-sm md:text-base">
            {item.product_name}
          </h3>

          <div className="mt-auto w-full flex items-center justify-between text-lg">
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold text-sm text-red-600 md:text-base">
                {formatPriceText(item.product_price_discount)}
              </p>
              <p className="text-[11px] text-muted-foreground line-through">
                {formatPriceText(item.product_price)}
              </p>
            </div>
          </div>
        </CardContent>
      </Link>

      <CardFooter className="p-3 md:p-4 border-t mt-auto">
        <div className="w-full flex flex-col gap-2">
          <Button
            onClick={handleShareWhatsApp}
            disabled={isSharing}
            className={cn(
              "w-full rounded-full",
              "bg-emerald-600 hover:bg-emerald-700",
              "text-white_shadow-md transition",
              "ring-1 ring-emerald-600/30 hover:ring-emerald-700/40"
            )}
          >
            {isSharing ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Membuka WhatsApp…
              </>
            ) : (
              <>
                <Share2 className="mr-2 h-4 w-4" />
                {tl("Pages.productDetail.actions.shareCatalog")}
              </>
            )}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full rounded-full border-red-200 text-red-600 hover:bg-red-50"
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {tl("Pages.productDetail.actions.delete")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Hapus dari katalog?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tindakan ini tidak bisa dibatalkan. Item akan dihapus dari
                  katalogmu.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>
                  Ya, hapus
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardFooter>
    </Card>
  );
}
