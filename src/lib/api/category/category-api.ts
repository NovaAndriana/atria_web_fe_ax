import { atriaApiClient } from "../atria-api-client";
import { TNaviCategoriesResponse } from "./category-schema";

export const getAllNaviCategory =
  async (): Promise<TNaviCategoriesResponse> => {
    const res = await atriaApiClient.web.public
      .get<any>("category/all-with-children")
      .json();
    return res.data;
  };
