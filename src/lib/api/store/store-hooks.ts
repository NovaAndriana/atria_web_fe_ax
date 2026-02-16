import { useQuery } from "@tanstack/react-query";
import { getAllStore, getAllStoreFromAPIAtria } from "./store-api";

export const STORE_LIST_QUERY_KEY = "store-list";

export const useStoreList = () => {
  return useQuery({
    queryKey: [STORE_LIST_QUERY_KEY],
    queryFn: getAllStore,
  });
};


export const useStoreListAPIAtria = () => {
  return useQuery({
  queryKey: ["store-list-atria"],
  queryFn: getAllStoreFromAPIAtria,
  staleTime: 0,
  gcTime: 0,
});

};