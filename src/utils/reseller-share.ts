// src/utils/reseller-share.ts
// Fokus reseller: URL share "local-first" + buka WA instan (pakai safeShareToWhatsApp).

import { safeShareToWhatsApp } from "@/utils/share";

type BuildParams = {
  storeNo: string | number;
  sku: string | number;
  resellerUuid?: string | null;
};

const trimEndSlash = (s?: string | null) => (s ?? "").replace(/\/+$/, "");
const leadSlash = (s?: string | null) => `/${(s ?? "").replace(/^\/+/, "")}`;

/** Selalu buat PATH relatif: /products/p/{store}/{sku}[?reseller_uuid=] */
function buildRelativePath({ storeNo, sku, resellerUuid }: BuildParams) {
  const base = `/products/p/${String(storeNo)}/${String(sku)}`;
  if (!resellerUuid) return base;
  const u = new URL(base, "http://d"); // dummy origin
  u.searchParams.set("reseller_uuid", resellerUuid);
  return `${u.pathname}?${u.searchParams.toString()}`;
}

/** Origin "local-first":
 * - kalau di browser → pakai window.location.origin (localhost saat dev)
 * - kalau SSR → pakai NEXT_PUBLIC_ATRIA_FRONTEND_URL
 * - kalau dua-duanya ga ada → kembalikan string kosong (biar relatif)
 */
export function getLocalFirstOrigin(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  const env = trimEndSlash(process.env.NEXT_PUBLIC_ATRIA_FRONTEND_URL);
  return env || "";
}

/** Bangun URL ABSOLUT untuk share (prefer localhost saat dev). */
export function buildResellerShareUrl(params: BuildParams): string {
  const path = buildRelativePath(params);
  const origin = getLocalFirstOrigin();
  return origin ? `${origin}${leadSlash(path)}` : path; // SSR -> relatif
}

/** One-shot: buat URL lalu buka WhatsApp seketika (tanpa await). */
export function shareResellerProductInstant(opts: {
  productName: string;
  originalPrice: number;
  discountPrice?: number;
  storeNo: string | number;
  sku: string | number;
  resellerUuid?: string | null;
}) {
  const url = buildResellerShareUrl({
    storeNo: opts.storeNo,
    sku: opts.sku,
    resellerUuid: opts.resellerUuid ?? undefined,
  });

  safeShareToWhatsApp({
    productName: opts.productName,
    originalPrice: Number(opts.originalPrice || 0),
    discountPrice:
      typeof opts.discountPrice === "number" ? opts.discountPrice : undefined,
    link: url,
  });

  return url;
}
