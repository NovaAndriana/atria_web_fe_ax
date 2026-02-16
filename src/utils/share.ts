// utils/share.ts
export type ShareToWAOptions = {
  productName: string;
  originalPrice: number;
  discountPrice?: number | null;
  link: string;
};

function formatIdr(n: number) {
  return n.toLocaleString("id-ID");
}

/** Pastikan link klik-able (benahi http// ➜ http://, dsb). */
export function ensureClickableUrl(url?: string | null) {
  const u = (url ?? "").trim();
  if (/^https?:\/\//i.test(u)) return u;
  if (/^http\/\//i.test(u)) return u.replace(/^http\/\//i, "http://");
  if (/^https\/\//i.test(u)) return u.replace(/^https\/\//i, "https://");
  if (/^\/\//.test(u)) {
    const proto =
      typeof window !== "undefined" ? window.location.protocol : "http:";
    return proto + u;
  }
  return "http://" + u.replace(/^\/+/, "");
}

/** Bangun URL WA terbaik: native app di mobile, API di desktop. */
function buildWhatsAppUrl(text: string) {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isMobile = /Android|iPhone|iPad|iPod|Windows Phone/i.test(ua);
  // Native app scheme untuk mobile
  if (isMobile) return `whatsapp://send?text=${encodeURIComponent(text)}`;
  // Desktop (akan prompt “Open WhatsApp App” jika terpasang)
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}

/**
 * Panggil HANYA dari event klik.
 * Membuka WA langsung di TAB BARU; jika diblokir, fallback ke tab yang sama.
 */
export function safeShareToWhatsApp({
  productName,
  originalPrice,
  discountPrice,
  link,
}: ShareToWAOptions) {
  const fixedLink = ensureClickableUrl(link);

  const hasDiscount =
    typeof discountPrice === "number" &&
    discountPrice > 0 &&
    discountPrice < originalPrice;

  const priceLine = hasDiscount
    ? `Harga: ~Rp${formatIdr(originalPrice)}~ -> *Rp${formatIdr(discountPrice)}*`
    : `Harga: Rp${formatIdr(originalPrice)}`;

  const text =
    `✨*${productName}*\n\n` +
    `${priceLine}\n\n` +
    `🛍 Produk 100% original\n\n` +
    `${fixedLink}`;

  const waUrl = buildWhatsAppUrl(text);

  // Coba buka di TAB BARU
  const win = window.open(waUrl, "_blank");
  if (!win) {
    // kalau diblokir, buka di tab yang sama
    window.location.href = waUrl;
  }
}
