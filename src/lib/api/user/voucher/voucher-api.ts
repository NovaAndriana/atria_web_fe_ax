import { atriaApiClient } from "../../atria-api-client";
import {
  ApplicableVoucherListResponse,
  Voucher,
  VoucherList,
} from "./voucher-schema";

export async function getVouchers(): Promise<VoucherList> {
  const res = (await atriaApiClient.web.get("voucher/all").json()) as any;
  return res.data;
}

export async function getCoupons(): Promise<VoucherList> {
  const res = (await atriaApiClient.web
    .get("voucher/coupon/all")
    .json()) as any;
  return res.data;
}

export async function getApplicableVouchers({
  selectedVoucherIds,
}: {
  selectedVoucherIds: number[];
}): Promise<ApplicableVoucherListResponse> {
  const res = (await atriaApiClient.web
    .post("voucher/all-applicable", {
      json: {
        selectedVoucherIds,
      },
    })
    .json()) as any;
  return res.data;
}

export async function getVoucherByCode(code: string): Promise<Voucher | null> {
  const res = (await atriaApiClient.web
    .get(`voucher/code/${code}`)
    .json()) as any;
  return res.data;
}

export async function claimVoucher(
  voucherCode: string
): Promise<Voucher | null> {
  const res = (await atriaApiClient.web
    .post(`voucher/claim`, {
      json: { voucherCode },
    })
    .json()) as any;
  return res.data;
}

export async function selectVoucher(payload: {
  voucherId: number;
  isSelected: boolean;
}): Promise<any> {
  const res = (await atriaApiClient.web
    .post(`voucher/select`, {
      json: payload,
    })
    .json()) as any;
  return res.data;
}
