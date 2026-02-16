export interface NewAddressForm {
  label: string;
  recipientName: string;
  phone: string;
  addressType: string;
  address: string;
  provinceId: string;
  provinceName: string;
  cityId: string;
  cityName: string;
  suburbId: string;
  suburbName: string;
  areaId: string;
  areaName: string;
  postalCode: string;
  courierNote: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  isPrimary: boolean;
}

export interface SelectedLocation {
  lat?: number;
  lng?: number;
  address?: string;
  placeId?: string;
}
