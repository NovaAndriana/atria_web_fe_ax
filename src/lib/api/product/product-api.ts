import { atriaApiClient } from "../atria-api-client";
import {
  TProduct,
  TProductDetail,
  TProductsWithPagination,
} from "./product-schema";

export const getProductSearchPreview = async ({
  value,
  storeNo,
}: {
  value: string;
  storeNo: string;
}) => {
  const res = (await atriaApiClient.web.public
    .get("product/search/preview", {
      searchParams: {
        value,
        storeNo,
      },
    })
    .json()) as any;

  return res.data;
};

export const getProductSearch = async ({
  value,
  storeNo,
  cursor = "",
  limit = "20",
  sortBy = "featured",
  priceRange = "",
  minRating = "",
  userId = null,
  inStock = false,
}: {
  value: string;
  storeNo: string;
  cursor?: string;
  limit?: string;
  sortBy?: string;
  priceRange?: string;
  minRating?: string;
  inStock?: boolean;
  userId?: number | null;
}) => {
  const res = (await atriaApiClient.web.public
    .get("product/search", {
      searchParams: {
        value,
        storeNo,
        cursor,
        limit,
        sortBy,
        priceRange,
        minRating,
        inStock: inStock.toString(),
        userId: userId ? userId.toString() : "",
      },
    })
    .json()) as any;

  return res;
};

export const getProductByCategory = async ({
  storeNo,
  cursor = "",
  limit = "20",
  productName = "",
  sort = "relevance",
  priceRange = "",
  minRating = "",
  category = "",
  userId = null,
  inStock = false,
}: {
  storeNo: string;
  cursor?: string;
  limit?: string;
  productName?: string;
  sort?: string;
  priceRange?: string;
  minRating?: string;
  category?: string;
  userId?: number | null;
  inStock?: boolean;
}) => {
  const res = await atriaApiClient.web.public.get("product/by-category", {
    searchParams: {
      cursor,
      limit,
      productName: encodeURIComponent(productName),
      storeNo,
      sort,
      priceRange,
      minRating,
      category: decodeURIComponent(category),
      inStock: inStock.toString(),
      userId: userId ? userId.toString() : "",
    },
  });

  const data = (await res.json()) as any;

  return data;
};

export const getProductsByPromo = async ({
  promoId,
  cursor = "",
  limit = "20",
  storeNo = 221003,
}: {
  promoId: string;
  cursor?: string;
  limit?: string;
  storeNo?: number;
}) => {
  const response = await atriaApiClient.web.public.get(
    `product/promo/${promoId}`,
    {
      searchParams: {
        cursor,
        limit,
        storeNo,
      },
    }
  );
  const data = (await response.json()) as TProductsWithPagination<{
    products: TProduct[];
    promoDetail: {
      mpd_name: string | null;
      mpd_description: string | null;
      mpd_banner_image_url: string | null;
      flashSaleInfo: any;
    };
  }>;
  return data;
};

export const getProductDetail = async ({
  storeNo,
  sku,
  userId = null,
}: {
  storeNo: string;
  sku: string;
  userId?: string | null;
}): Promise<TProductDetail> => {
  const res = (await atriaApiClient.web.public
    .get(`product/detail/${storeNo}/${sku}`, {
      searchParams: {
        userId: userId ? userId.toString() : "",
      },
    })
    .json()) as any;
  return res.data;
};

export const getInfiniteProducts = async ({
  page = 1,
  limit = 15,
  storeNo,
}: {
  page?: number;
  limit?: number;
  storeNo: string;
}) => {
  const res = (await atriaApiClient.web.public
    .get("product/infinite-product-list", {
      searchParams: {
        page: page.toString(),
        limit: limit.toString(),
        storeNo,
      },
    })
    .json()) as any;

  return {
    products: res.products || [],
    hasMore: res.hasMore || false,
    page,
  };
};
