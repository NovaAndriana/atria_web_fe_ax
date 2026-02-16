"use client";

import Image from "next/image";

type TPromoBannerProps = {
  promoDetail:
    | {
        mpd_name: string | null;
        mpd_description: string | null;
        mpd_banner_image_url: string | null;
      }
    | undefined;
};

export default function PromoBanner({ promoDetail }: TPromoBannerProps) {
  if (!promoDetail) {
    return null;
  }

  return (
    <div className="w-full mb-8">
      {promoDetail.mpd_banner_image_url && (
        <div className="relative w-full h-64">
          <Image
            src={promoDetail.mpd_banner_image_url}
            alt={promoDetail.mpd_name || "Promo Banner"}
            layout="fill"
            objectFit="cover"
            className="rounded-sm"
          />
        </div>
      )}
      <div className="mt-4">
        <h1 className="text-3xl font-semibold">{promoDetail.mpd_name}</h1>
        {promoDetail.mpd_description && (
          <p className="mt-2 text-lg text-muted-foreground">
            {promoDetail.mpd_description}
          </p>
        )}
      </div>
    </div>
  );
}
