import {
  User,
  UpdateUserWithFilePayload,
  ApiUserAddress,
  DeliveryAddress,
} from "./user-schema";
import { atriaApiClient } from "../atria-api-client";
import { UpdateAddressPayload } from "@/components/pages/checkout/EditAddressDialog";

// Transform API response to our interface
const transformApiAddress = (apiAddress: ApiUserAddress) => {
  return {
    id: apiAddress.mua_id,
    uuid: apiAddress.mua_uuid,
    name: apiAddress.mua_label,
    phone: apiAddress.mua_receiver_number,
    address: apiAddress.mua_complete_address,
    city: apiAddress.mua_city,
    province: apiAddress.mua_provinces,
    postalCode: apiAddress.mua_postal_codes,
    isPrimary: apiAddress.mua_is_primary,
    isSelected: apiAddress.mua_is_selected,
    mapsInfo: apiAddress.mua_maps_info,
    raw: apiAddress,
  };
};

export async function getUser(): Promise<User> {
  const res = (await atriaApiClient.web.get("user/info").json()) as any;

  if (!res.success) {
    throw new Error(res.message || "Failed to fetch user data.");
  }

  const userInfo = res.data;

  const transformedData = {
    id: userInfo.id, // Assuming 'id' is present in the response
    name: userInfo.name,
    email: userInfo.email,
    phone: userInfo.phone,
    birthDate: userInfo.birthDate,
    gender: userInfo.gender,
    profilePicture: userInfo.image,

    balance: 0,
    points: userInfo.points,
    membershipTier: userInfo.membershipTier,
    joinDate: userInfo.joinDate,
    voucherCount: userInfo.voucherCount,
    couponCount: userInfo.couponCount,
    isReseller: userInfo.isReseller,
    isMember: userInfo.isMember,
  };

  return transformedData as User;
}

export async function updateUser(
  payload: UpdateUserWithFilePayload,
  userId: number
): Promise<any> {
  // Create FormData for multipart request
  const formData = new FormData();

  // Add text fields
  if (payload.name) formData.append("name", payload.name);
  if (payload.email) formData.append("email", payload.email);
  if (payload.phone) formData.append("phone", payload.phone);
  if (payload.birthDate) formData.append("birthDate", payload.birthDate);
  if (payload.gender) formData.append("gender", payload.gender);

  // Add profile image if provided
  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }

  // Add userId
  formData.append("userId", userId.toString());

  const res = (await atriaApiClient.web
    .put(`user/info/update`, { body: formData })
    .json()) as any;

  if (!res.success) {
    throw new Error(res.message || "Failed to update user info.");
  }

  return res;
}

export async function getUserNaviInfo() {
  const res = (await atriaApiClient.web.get("user/info/navi").json()) as any;

  return res.data;
}

export interface CreateAddressPayload {
  addressType: string;
  completeAddress: string;
  label: string;
  receiverName: string;
  receiverNumber: string;
  courierNote: string;
  mapsInfo: {
    address: string;
    placeId: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  postalCode: string;
  province: string;
  city: string;
  suburb: string;
  urbanVillage: string;
  isPrimary: boolean;
}

interface CreateAddressApiPayload {
  completeAddress: string;
  label: string;
  receiverName: string;
  receiverNumber: string;
  courierNote: string;
  mapsInfo: {
    address: string;
    placeId: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  postalCode: string;
  province: string;
  city: string;
  suburb: string;
  area: string;
  isPrimary: boolean;
}

// Address management
export const addUserAddress = async (
  address: CreateAddressPayload
): Promise<DeliveryAddress> => {
  // Transform our interface to the new API format
  const apiPayload: CreateAddressApiPayload = {
    completeAddress: address.completeAddress,
    label: address.label,
    receiverName: address.receiverName,
    receiverNumber: address.receiverNumber,
    courierNote: address.courierNote || "",
    mapsInfo: address.mapsInfo,
    postalCode: address.postalCode,
    province: address.province,
    city: address.city,
    suburb: address.suburb || "",
    area: address.urbanVillage || "",
    isPrimary: address.isPrimary,
  };

  const res = (await atriaApiClient.web
    .post("user/address/create", { json: apiPayload })
    .json()) as any;
  const createdAddress = res.data as ApiUserAddress;

  return transformApiAddress(createdAddress);
};

export const updateUserAddress = async (
  payload: UpdateAddressPayload
): Promise<DeliveryAddress> => {
  const res = (await atriaApiClient.web
    .put(`user/address/update`, { json: payload })
    .json()) as any;
  const updatedAddress = res.data as ApiUserAddress;

  return transformApiAddress(updatedAddress);
};

export const deleteUserAddress = async (addressId: string): Promise<void> => {
  await atriaApiClient.web.delete(`user/address/delete/${addressId}`);
};

export const selectUserAddress = async (addressId: string): Promise<void> => {
  await atriaApiClient.web.post(`user/address/select/${addressId}`);
};

export const getUserAddresses = async (): Promise<DeliveryAddress[]> => {
  const res = (await atriaApiClient.web.get("user/address").json()) as any;
  const apiAddresses = res.data as ApiUserAddress[];

  const transformedAddresses = apiAddresses.map(transformApiAddress);

  return transformedAddresses;
};
