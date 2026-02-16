import { CLOUDFRONT_DOMAIN } from "@/config";
import { slugify } from "./string";

export function generateProductsDetailLink(params: {
  name?: string;
  storeNo?: string;
  sku?: string;
}): string {
  const segments = [
    "products",
    "p",
    params.storeNo,
    params.sku,
    params.name && slugify(params.name),
  ].filter(Boolean);

  return `/${segments.join("/")}`;
}

export function generateProductsDetailWithResellerLink(params: {
  reseller_uuid: string;
  storeNo?: string;
  sku?: string;
}): string {
  const segments = ["products", "p", params.storeNo, params.sku].filter(
    Boolean
  );
  const base_url = `/${segments.join("/")}`;
  return `${base_url}?reseller_uuid=${params.reseller_uuid}`;
}

export function generateShareableProductsDetailWithResellerLink(params: {
  reseller_uuid: string;
  storeNo?: string;
  sku?: string;
}): string {
  const segments = ["products", "p", params.storeNo, params.sku].filter(
    Boolean
  );
  const base_url = `${
    process.env.NEXT_PUBLIC_ATRIA_FRONTEND_URL
  }/${segments.join("/")}`;
  return `${base_url}?reseller_uuid=${params.reseller_uuid}`;
}

export function generateCategoryLink(params: {
  name: string;
  subCategoryName?: string;
  subTwoCategoryName?: string;
}): string {
  const segments = [
    "products",
    "c",
    params.name && slugify(params.name),
    params.subCategoryName && slugify(params.subCategoryName),
    params.subTwoCategoryName && slugify(params.subTwoCategoryName),
  ].filter(Boolean);

  return `/${segments.join("/")}`;
}

export function generateCloudfrontUrl(path: string) {
  return CLOUDFRONT_DOMAIN + path;
}
