import { atriaApiClient } from "../atria-api-client";
import { TAllCarouselResponse } from "./carousel-schema";

export const getAllCarousel = async (): Promise<TAllCarouselResponse> => {
  const res = (await atriaApiClient.web.public
    .get("promo/carousel")
    .json()) as any;

  return res.data;
};
