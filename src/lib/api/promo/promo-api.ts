import { atriaApiClient } from "../atria-api-client";

export const getPromotionPopup = async () => {
  const response = await atriaApiClient.web.public.get(`promo/pop-up`);
  const data = (await response.json()) as any;
  return data.data;
};

export const getPromotionTabs = async ({ storeNo }: { storeNo: string }) => {
  const response = (await atriaApiClient.web.public
    .get(`promo/tabs`, {
      searchParams: {
        storeNo,
      },
    })
    .json()) as any;
  return response.data;
};

export const getPromotionCatalog = async ({
  storeNo,
  isUser,
}: {
  storeNo: string;
  isUser?: boolean;
}) => {
  const response = isUser
    ? await atriaApiClient.web.get(`promo/catalog`, {
        searchParams: {
          storeNo: storeNo,
        },
      })
    : await atriaApiClient.web.public.get(`promo/catalog`, {
        searchParams: {
          storeNo: storeNo,
        },
      });
  const data = (await response.json()) as any;
  return data.data;
};

export const getFlashSale = async ({
  isUser,
  storeNo,
}: {
  isUser?: boolean;

  storeNo: string;
}) => {
  const response = isUser
    ? await atriaApiClient.web.get(`promo/flash-sale`, {
        searchParams: {
          storeNo,
        },
      })
    : await atriaApiClient.web.public.get(`promo/flash-sale`, {
        searchParams: {
          storeNo,
        },
      });

  const data = (await response.json()) as any;
  return data.data;
};

export const getFeatures = async () => {
  const response = (await atriaApiClient.web.public
    .get(`promo/features`)
    .json()) as any;

  return response.data as {
    mpd_type: string;
    mpd_name: string;
    mpd_description: string;
  }[];
};
