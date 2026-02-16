import {
  object,
  string,
  nullable,
  number,
  InferOutput,
  pick,
  optional,
  instance,
  boolean,
} from "valibot";

export const userSchema = object({
  id: number(),
  name: string(),
  email: string(),
  phone: string(),
  birthDate: string(),
  gender: string(),
  profilePicture: nullable(string()),
  balance: number(),
  points: number(),
  membershipTier: string(),
  joinDate: string(),
  totalOrders: number(),
  totalSpent: number(),
  voucherCount: number(),
  couponCount: number(),
  isReseller: optional(boolean(), false),
  isMember: boolean(),
});

export const updateUserSchema = pick(userSchema, [
  "name",
  "email",
  "phone",
  "birthDate",
  "gender",
]);

// Extended schema for multipart form data with file upload
export const updateUserWithFileSchema = object({
  name: optional(string()),
  email: optional(string()),
  phone: optional(string()),
  birthDate: optional(string()),
  gender: optional(string()),
  profileImage: optional(instance(File)),
});

export type User = InferOutput<typeof userSchema>;
export type UpdateUserPayload = InferOutput<typeof updateUserSchema>;
export type UpdateUserWithFilePayload = InferOutput<
  typeof updateUserWithFileSchema
>;

export interface DeliveryAddress {
  id: number;
  uuid: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
  isSelected?: boolean;
  raw: ApiUserAddress;
}

// API response interface for user addresses
export interface ApiUserAddress {
  mua_id: number;
  mua_uuid: string;
  mua_user_uuid: string;
  mua_label: string;
  mua_receiver_name: string;
  mua_receiver_number: string;
  mua_type: string;
  mua_complete_address: string;
  mua_provinces: string;
  mua_city: string;
  mua_sub_district: string;
  mua_urban_village: string;
  mua_postal_codes: string;
  mua_courier_note: string | null;
  mua_maps_info: {
    address: string;
    placeId: string;
    coordinates?: {
      lat?: number;
      lng?: number;
    };
  };
  mua_status: string;
  mua_is_primary: boolean;
  mua_is_selected?: boolean;
}
