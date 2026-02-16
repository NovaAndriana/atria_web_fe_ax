import { atriaApiClient } from "../atria-api-client";

export type TStore = {
  ms_id: number;
  ms_no: number;
  ms_distribution_group_code: string;
  ms_name: string;
  ms_address: string;
  ms_city: string;
  ms_post_code: string;
  ms_store_manager_id?: string;
  ms_phone_no?: string;
  ms_lat?: string;
  ms_lng?: string;
  ms_image_url?: string;
  ms_created_at?: Date;
  ms_updated_at?: Date;
};

export type TStoreApiAtria = {
  DistributionGroupCode: string; // "Distribution Group Code"
  No: string;                    // "No_"
  Name: string;                  // "Name"
  Address: string;               // "Address"
  City: string;                  // "City"
  PostCode: string;              // "Post Code"
  StoreManagerID: string;        // "Store Manager ID"
  PhoneNo: string;               // "Phone No_"
  Latitude: number;              // "Latitude"
  Longitude: number;             // "Longitude"
  ImageUrl: string;              // "ImageUrl"
};


export type TStoresResponse = TStore[];

export type TAtriaStore = {
  no: number;
  name: string;
};

export const getAllStoreFromAPIAtria = async (): Promise<TStoreApiAtria[]> => {
  const res = await fetch("http://175.103.47.241:4403/api/atria/data_store", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      p_StoreNo: "800XX",
      p_keypass:
        "353FC3CC4CECFE5192B5501B49932CAC9A8C59B8A52B99133EFDF3BC5FD371D6",
    }),
    next: { revalidate: 0 },
  });

  const json = await res.json();

  if (json.response_code !== 200) return [];

  return json.data.map((item: any) => ({
    DistributionGroupCode: item["Distribution Group Code"],
    No: item["No_"]?.toString(),
    Name: item["Name"],
    Address: item["Address"],
    City: item["City"],
    PostCode: item["Post Code"],
    StoreManagerID: item["Store Manager ID"],
    PhoneNo: item["Phone No_"],
    Latitude: item["Latitude"],
    Longitude: item["Longitude"],
    ImageUrl: item["ImageUrl"],
  }));
};



export const getAllStore = async (): Promise<TStoresResponse> => {
  const res = await atriaApiClient.web.public.get("store/all");

  const data = (await res.json()) as any;

  return data.data || [];
};

export type TGeoCoordinates = {
  latitude: number;
  longitude: number;
};

export type TNearestStoreResponse = {
  success: boolean;
  data: TStore;
  message?: string;
};

export const getNearestStore = async (coordinates: TGeoCoordinates) => {
  const response = await atriaApiClient.web.public.get<TNearestStoreResponse>(
    "store/nearest-store",
    {
      searchParams: {
        lat: coordinates.latitude,
        lng: coordinates.longitude,
      },
    }
  );

  const data = await response.json();

  return data;
};
