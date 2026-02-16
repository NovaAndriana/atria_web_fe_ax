import { atriaApiClient } from "../atria-api-client";

// Types for location data
export interface Province {
  id: number;
  name: string;
}

export interface City {
  id: number;
  name: string;
}

export interface Suburb {
  id: number;
  name: string;
}

export interface Area {
  id: number;
  name: string;
}

// API functions that return promises (can be easily replaced with real API calls)
export const getProvinces = async (): Promise<Province[]> => {
  const res = (await atriaApiClient.web
    .get("shipment/provinces")
    .json()) as any;
  return res.data;
};

export const getCitiesByProvince = async (
  provinceId: string
): Promise<City[]> => {
  const res = (await atriaApiClient.web
    .get(`shipment/cities?provinceId=${provinceId}`)
    .json()) as any;
  return res.data;
};

export const getSuburbsByCity = async (cityId: string): Promise<Suburb[]> => {
  const res = (await atriaApiClient.web
    .get(`shipment/suburbs?cityId=${cityId}`)
    .json()) as any;
  return res.data;
};

export const getAreasBySuburb = async (suburbId: string): Promise<Area[]> => {
  const res = (await atriaApiClient.web
    .get(`shipment/areas?suburbId=${suburbId}`)
    .json()) as any;
  return res.data;
};
