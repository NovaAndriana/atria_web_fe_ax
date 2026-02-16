export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export function unslugify(slug: string): string {
  if (!slug) return "";
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export const capitalizeFirstLetter = (str: string): string => {
  if (!str || typeof str !== "string") return str;

  const lowercased = str.toLowerCase();
  return lowercased.charAt(0).toUpperCase() + lowercased.slice(1);
};

export const renderPaymentTypeText = (type: string) => {
  switch (type) {
    case "DIRECT":
      return "Midtrans";
    case "BANK_INSTALLMENT":
      return "Cicilan Bank";
    case "INDODANA":
      return "Indodana";
    case "KREDIVO":
      return "Kredivo";
    case "HOME-CREDIT":
      return "Home Credit";
    default:
      return "Tidak diketahui";
  }
};
