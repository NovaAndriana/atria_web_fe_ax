"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

type Props = {
  productName: string;
  originalPrice: number;
  discountPrice?: number | null;
  imageUrl?: string;
  /** Panggil ini ketika tombol hijau diklik.
   *  Di parent, isi dengan handleOpenShareDialog agar logic-nya sama. */
  onShare: () => Promise<void> | void;

  /** "floating" = FAB pojok, "inline" = nempel di layout (dipakai DI BAWAH tombol hitam) */
  variant?: "floating" | "inline";
  /** Biar tombolnya full-width saat inline */
  fullWidth?: boolean;
  className?: string;
};

function formatIdr(n: number) {
  return n.toLocaleString("id-ID");
}

export default function FloatingShareWA({
  productName,
  originalPrice,
  discountPrice,
  imageUrl,
  onShare,
  variant = "floating",
  fullWidth = false,
  className,
}: Props) {
  const [showHint, setShowHint] = useState(false);

  // Tampilkan hint sekali per sesi
  useEffect(() => {
    const key = "wa-share-hint-shown";
    if (typeof window === "undefined") return;
    const already = sessionStorage.getItem(key);
    if (!already) {
      setShowHint(true);
      sessionStorage.setItem(key, "1");
      const t = setTimeout(() => setShowHint(false), 3800);
      return () => clearTimeout(t);
    }
  }, []);

  const hasDiscount =
    typeof discountPrice === "number" &&
    discountPrice! > 0 &&
    discountPrice! < originalPrice;

  const wrapperClass =
    variant === "floating"
      ? "fixed z-[60] right-3 bottom-20 md:right-6 md:bottom-10 select-none"
      : "relative select-none"; // inline

  const buttonWidth = fullWidth ? "w-full justify-center" : "";

  const tl = useTranslations();

  return (
    <div className={cn(wrapperClass, className)}>
      <div className="relative group">
        {/* PREVIEW MINI (hover / hint) */}
        <div
          className={cn(
            "absolute right-0 bottom-16 w-[260px] rounded-xl border border-black/10 bg-white/90 backdrop-blur p-3 shadow-2xl transition-all duration-300",
            "opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0",
            showHint && "opacity-100 translate-y-0"
          )}
        >
          <div className="flex gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-black/5">
              <Image
                src={imageUrl || "/placeholder.png"}
                alt={productName}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold line-clamp-2">{productName}</p>
              <div className="mt-1 text-xs">
                {hasDiscount ? (
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-green-700">
                      Rp{formatIdr(discountPrice!)}
                    </span>
                    <span className="line-through text-gray-400">
                      Rp{formatIdr(originalPrice)}
                    </span>
                  </div>
                ) : (
                  <span className="font-semibold">Rp{formatIdr(originalPrice)}</span>
                )}
              </div>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-gray-500">
            Klik untuk bagikan ke WhatsApp
          </div>
        </div>

        {/* TOMBOL PILL HIJAU (UI sama) */}
        <button
  type="button"
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    onShare();
  }}
  aria-label="Bagikan ke WhatsApp"
  className={cn(
    "relative flex items-center gap-2 pl-4 pr-14 py-3 rounded-full", // pr-14 biar aman dari bubble kanan
    "text-white font-semibold shadow-2xl",
    "bg-gradient-to-br from-emerald-500 to-green-600",
    "hover:from-emerald-600 hover:to-green-700 active:scale-[.98]",
    "transition-all",
    buttonWidth
  )}
>
  <span className="absolute inset-0 rounded-full ring-2 ring-white/20" />
  <span className="absolute -z-10 inset-0 rounded-full blur-xl bg-emerald-500/30" />
  <span className="absolute -z-10 inset-0 rounded-full animate-ping bg-emerald-500/20" />

  <FaWhatsapp className="h-5 w-5 shrink-0" />
  <span className="inline whitespace-nowrap text-sm">
    {tl("Pages.productDetail.actions.shareCatalog")}
  </span>

  {/* Thumbnail gelembung kanan */}
  <span className="absolute -right-1 -top-2 h-11 w-11 rounded-full border-2 border-white shadow-md overflow-hidden">
    <Image src={imageUrl || "/placeholder.png"} alt="Thumbnail" fill sizes="44px" className="object-cover" />
  </span>
</button>


      </div>

      {/* Extra styles Safari */}
      <style jsx>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
