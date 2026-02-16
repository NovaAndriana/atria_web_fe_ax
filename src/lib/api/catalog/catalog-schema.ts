import {
  object,
  string,
  nullable,
  array,
  optional,
  InferOutput,
} from "valibot";

// Catalog item schema based on legacy CatalogData
export const catalogItemSchema = object({
  mpd_uuid: string(),
  mpd_name: string(),
  mpd_type: string(),
  mpd_cover_image_url: string(),
  mpd_banner_image_url: string(),
  mpd_search_value: nullable(string()),
  mpd_product_uuid: nullable(string()),
  mpd_page_link: nullable(string()),
  mpd_detail_type: string(),
  mpd_store_uuid: string(),
  mpd_banner_group_name: string(),
  mpd_product_list: optional(
    array(
      object({
        // Add product list schema if needed based on the actual product structure
        // This would need to be defined based on the actual product structure
      })
    )
  ),
});

export const catalogResponseSchema = object({
  status: string(),
  data: array(catalogItemSchema),
});

// TypeScript types
export type TCatalogItem = InferOutput<typeof catalogItemSchema>;
export type TCatalogResponse = InferOutput<typeof catalogResponseSchema>;
