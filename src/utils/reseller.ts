import { slugify } from "./string";

export function constructResellerLink(
  resellerId: string,
  division: string,
  category: string,
  group: string,
  storeNo: string,
  sku: string
): string {
  const d = slugify(division);
  const c = slugify(category);
  const g = slugify(group);

  return (
    `/products/${d}/${c}/${g}/${storeNo}/${sku}` +
    `?reseller_uuid=${encodeURIComponent(resellerId)}`
  );
}
