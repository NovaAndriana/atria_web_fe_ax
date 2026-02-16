import { atriaApiClient } from "../atria-api-client";

// Define Membership type based on backend schema
export interface Membership {
  mmi_id: number;
  mmi_user_uuid: string;
  mmi_membership_level: "SILVER" | "GOLD" | "PLATINUM";
  mmi_created_date: string;
  mmi_updated_date: string;
  mmi_religion?: string;
  mmi_occupation?: string;
  mmi_nik?: string;
  mmi_main_address?: string;
  mmi_postal_code?: string;
  mmi_phone_number: string;
  mmi_member_store_no: string;
  mmi_full_name?: string;
  mmi_birth_date?: string;
  mmi_birth_place?: string;
  mmi_province?: string;
  mmi_city?: string;
  mmi_kecamatan?: string;
  mmi_gender?: string;
  mmi_email?: string;
  mmi_status?: number;
  mmi_uuid?: string;
  mmi_atria_id?: string;
}

export async function getMembershipInfo(): Promise<Membership> {
  const res = (await atriaApiClient.web.get("user/membership").json()) as any;
  return res.data as Membership;
}
