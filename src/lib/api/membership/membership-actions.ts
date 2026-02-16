"use server";

import "server-only";
import { atriaApiClientServer } from "../atria-api-server";

export async function checkMembershipStatus() {
  try {
    const response = (await atriaApiClientServer.web
      .get("user/membership")
      .json()) as any;
    const mmiStatus = response.data.mmi_status as number;

    switch (mmiStatus) {
      case 0:
        return "PENDING_PAYMENT";
      case 1:
        return "ACTIVE";
      default:
        return "NOT_REGISTERED";
    }
  } catch {
    return "NOT_REGISTERED";
  }
}
