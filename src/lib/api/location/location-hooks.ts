import { useQuery } from "@tanstack/react-query";
import {
  getProvinces,
  getCitiesByProvince,
  getSuburbsByCity,
  getAreasBySuburb,
} from "./location-api";

export const locationKeys = {
  all: ["location"] as const,
  provinces: () => [...locationKeys.all, "provinces"] as const,
  cities: (provinceId: string) =>
    [...locationKeys.all, "cities", provinceId] as const,
  suburbs: (cityId: string) =>
    [...locationKeys.all, "suburbs", cityId] as const,
  areas: (suburbId: string) =>
    [...locationKeys.all, "areas", suburbId] as const,
};

export const useProvinces = () => {
  return useQuery({
    queryKey: locationKeys.provinces(),
    queryFn: getProvinces,
  });
};

export const useCitiesByProvince = (provinceId: string | null) => {
  return useQuery({
    queryKey: locationKeys.cities(provinceId || ""),
    queryFn: () => getCitiesByProvince(provinceId!),
    enabled: !!provinceId,
  });
};

export const useSuburbsByCity = (cityId: string | null) => {
  return useQuery({
    queryKey: locationKeys.suburbs(cityId || ""),
    queryFn: () => getSuburbsByCity(cityId!),
    enabled: !!cityId,
  });
};

export const useAreasBySuburb = (suburbId: string | null) => {
  return useQuery({
    queryKey: locationKeys.areas(suburbId || ""),
    queryFn: () => getAreasBySuburb(suburbId!),
    enabled: !!suburbId,
  });
};
