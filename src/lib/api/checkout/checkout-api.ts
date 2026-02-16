import { atriaApiClient } from "../atria-api-client";
import {
  CheckoutBankInstallmentOption,
  CheckoutSummaryResponse,
} from "./checkout-schema";
import { cleanseAddress } from "@/lib/utils";

// Types for checkout data

export interface PaymentMethod {
  id: string;
  name: string;
  type: "bank" | "ewallet" | "retail" | "card";
  icon: string;
  fee?: number;
  isPopular?: boolean;
}

export interface VoucherType {
  id: string;
  code: string;
  title: string;
  description: string;
  type: "percentage" | "fixed";
  value: number;
  minSpend: number;
  maxDiscount?: number;
}

export interface InstallmentPlan {
  id: string;
  bankName: string;
  bankIcon: string;
  tenure: number; // months
  monthlyAmount: number;
  totalAmount: number;
  interestRate: number;
  processingFee: number;
  type: "regular" | "zero";
  isPopular?: boolean;
}

// Backend shipment response interfaces
export interface ShipmentLogistic {
  id: number;
  name: string;
  logo_url: string;
  code: string;
  company_name: string;
  cod_fee: number;
  cod_min_amount: number;
  cod_max_amount: number;
}

export interface ShipmentRate {
  id: number;
  name: string;
  type: string;
  description: string;
  full_description: string;
  is_hubless: boolean;
  is_drop_off: boolean;
  is_multikoli: boolean;
}

type ShipmentLocationResponse = {
  area_id: number;
  area_name: string;
  suburb_id: number;
  suburb_name: string;
  city_id: number;
  city_name: string;
  province_id: number;
  province_name: string;
  country_id: number;
  country_name: string;
  lat: number;
  lng: number;
};

export type StoreShippingNotApplicableReason =
  | "BALI_MAX_DISTANCE"
  | "OTHER_MAX_DISTANCE";

type ShipmentPricing = {
  logistic: ShipmentLogistic;
  rate: ShipmentRate;
  weight: number;
  volume: number;
  volume_weight: number;
  final_weight: number;
  min_day: number;
  max_day: number;
  unit_price: number;
  total_price: number;
  discount: number;
  discount_value: number;
  discounted_price: number;
  insurance_fee: number;
  must_use_insurance: boolean;
  liability_value: number;
  final_price: number;
  currency: string;
  insurance_applied: boolean;
  base_price: number;
  surcharge_fee: number;
  heavy_duty_surcharge_fee: number;
  fuel_surcharge_fee: number;
  emergency_situation_surcharge_fee: number;
  cod_fee_amount: number;
  platform_fee: number;
  platform_fee_amount: number;
  is_applicable: boolean;
  not_applicable_reason: StoreShippingNotApplicableReason;
};

export type ShipmentMethodBackendResponse = {
  origin: ShipmentLocationResponse;
  destination: ShipmentLocationResponse;
  pricings: ShipmentPricing[];
};

// Frontend shipment method interface (transformed from backend response)
export interface ShipmentMethod {
  id: string;
  name: string;
  description: string;
  estimatedDays: string;
  price: number;
  icon?: string;
  isPopular?: boolean;
  type: "standard" | "express" | "same-day" | "cargo";
  logisticName: string;
  logisticCode: string;
  insuranceFee: number;
  mustUseInsurance: boolean;
  basePrice: number;
  discountValue: number;
  finalPrice: number;
  pricingRaw: ShipmentPricing;
  origin: ShipmentLocationResponse;
  destination: ShipmentLocationResponse;
  isApplicable: boolean;
  notApplicableReason: StoreShippingNotApplicableReason;
}

export interface StoreShipmentMethod extends ShipmentMethod {
  storeNo: number;
  storeName: string;
  isAvailable: boolean;
}

const transformShipmentMethod = (
  backendMethod: ShipmentMethodBackendResponse
): ShipmentMethod[] | undefined => {
  const shipmentMethods: ShipmentMethod[] = [];
  if (backendMethod.pricings.length > 0) {
    for (const pricing of backendMethod.pricings) {
      let type: "standard" | "express" | "same-day" | "cargo" = "standard";
      const serviceName = pricing.rate.name.toLowerCase();
      const estimatedDays = pricing.max_day;

      if (
        serviceName.includes("express") ||
        serviceName.includes("kilat") ||
        estimatedDays <= 1
      ) {
        type = "express";
      } else if (
        serviceName.includes("same") ||
        serviceName.includes("hari ini") ||
        estimatedDays === 0
      ) {
        type = "same-day";
      } else if (
        serviceName.includes("cargo") ||
        serviceName.includes("gokil") ||
        pricing.rate.type.toLowerCase() === "cargo"
      ) {
        type = "cargo";
      }

      let estimatedDaysText = "";
      if (pricing.min_day === pricing.max_day) {
        estimatedDaysText = `${pricing.max_day || 3} hari`;
      } else {
        estimatedDaysText = `${pricing.min_day || 2}-${
          pricing.max_day || 3
        } hari`;
      }

      if (pricing.max_day === 0) {
        estimatedDaysText = "Hari ini";
      } else if (pricing.max_day === 1) {
        estimatedDaysText = "1 hari";
      }

      const isPopular =
        pricing.logistic.name.toLowerCase().includes("sicepat") ||
        pricing.logistic.name.toLowerCase().includes("jne") ||
        type === "express";

      shipmentMethods.push({
        id: `${pricing.logistic.id}_${pricing.rate.id}`,
        name: `${pricing.logistic.name} ${pricing.rate.name}`,
        description:
          pricing.rate.description ||
          pricing.rate.full_description ||
          `${pricing.logistic.name} - ${pricing.rate.name}`,
        estimatedDays: estimatedDaysText,
        price: pricing.final_price,
        icon: pricing.logistic.logo_url,
        isPopular,
        type,
        logisticName: pricing.logistic.name,
        logisticCode: pricing.logistic.code,
        insuranceFee: pricing.insurance_fee,
        mustUseInsurance: pricing.must_use_insurance,
        basePrice: pricing.base_price,
        discountValue: pricing.discount_value,
        finalPrice: pricing.final_price,
        pricingRaw: pricing,
        origin: {
          ...backendMethod.origin,
          area_name: cleanseAddress(backendMethod.origin.area_name),
          suburb_name: cleanseAddress(backendMethod.origin.suburb_name),
          city_name: cleanseAddress(backendMethod.origin.city_name),
          province_name: cleanseAddress(backendMethod.origin.province_name),
          country_name: cleanseAddress(backendMethod.origin.country_name),
        },
        destination: {
          ...backendMethod.destination,
          area_name: cleanseAddress(backendMethod.destination.area_name),
          suburb_name: cleanseAddress(backendMethod.destination.suburb_name),
          city_name: cleanseAddress(backendMethod.destination.city_name),
          province_name: cleanseAddress(backendMethod.destination.province_name),
          country_name: cleanseAddress(backendMethod.destination.country_name),
        },
        isApplicable: pricing.is_applicable ?? true,
        notApplicableReason: pricing.not_applicable_reason,
      });
    }
  } else {
    return [];
  }

  return shipmentMethods;
};

export const getStoreShipmentMethods = async ({
  userAddressId,
}: {
  userAddressId: string;
}) => {
  const res = (await atriaApiClient.web
    .post("shipment/pricing", {
      json: {
        userAddressId,
      },
    })
    .json()) as any;

  return transformShipmentMethod(res.data);
};

/**
 * Get checkout summary from backend
 */
export const getCheckoutSummary = async (
  {
    selectedVoucherIds,
    selectedShipmentDetail,
    pointsToRedeem,
  }: {
    selectedVoucherIds: number[];
    selectedShipmentDetail: any;
    pointsToRedeem?: number;
  },
  options?: { signal?: AbortSignal }
): Promise<CheckoutSummaryResponse> => {
  const res = (await atriaApiClient.web
    .post("checkout/summary", {
      timeout: 90000, // 90 seconds timeout for summary calculation
      ...options,
      json: {
        selectedVoucherIds,
        selectedShipmentDetail,
        pointsToRedeem,
      },
    })
    .json()) as any;
  return res.data;
};

export const getCheckoutItems = async () => {
  const res = (await atriaApiClient.web.get("checkout/items").json()) as any;
  return res.data;
};

export const getOrderPaymentStatus = async (orderId: string) => {
  const res = (await atriaApiClient.web
    .get(`checkout/payment-status/${orderId}`)
    .json()) as any;
  return res.data;
};

export const getBankInstallmentOptions = async (
  totalPrice: number
): Promise<CheckoutBankInstallmentOption[]> => {
  if (totalPrice <= 0) {
    return [];
  }
  const response = await atriaApiClient.web
    .post("checkout/installment/options", {
      json: { totalPrice },
    })
    .json<{ data: CheckoutBankInstallmentOption[] }>();

  return response.data || [];
};
