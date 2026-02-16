import { z } from "zod";

export const FetchCatalogQuery = z.object({
  reseller_uuid: z.string(),
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("10"),
});

export type TFetchCatalogQuery = z.infer<typeof FetchCatalogQuery>;

export const CatalogItemSchema = z.object({
  id: z.number(),
  created_date: z.string(),
  product_image: z.string(),
  product_name: z.string(),
  product_price: z.string(),
  product_price_discount: z.string(),
  product_sku: z.string(),
  product_store_no: z.string(),
  reseller_uuid: z.string(),
});

export const FetchCatalogResponse = z.array(CatalogItemSchema);

export type TFetchCatalogResponse = z.infer<typeof FetchCatalogResponse>;
export type TCatalogItem = z.infer<typeof CatalogItemSchema>;
