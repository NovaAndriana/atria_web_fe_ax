import "server-only";

import { atriaApiClientServer } from "../atria-api-server";
import { User } from "./user-schema";

export async function getUserServer(): Promise<User> {
  const res = (await atriaApiClientServer.web.get("user/info").json()) as any;

  const userInfo = res.data;

  const transformedData = {
    id: userInfo.id,
    name: userInfo.name,
    email: userInfo.email,
    phone: userInfo.phone,
    birthDate: userInfo.birthDate,
    gender: userInfo.gender,
    profilePicture: userInfo.image,

    balance: 1500000,
    points: 1250,
    membershipTier: "Platinum",
    joinDate: "2024-01-15",
    totalOrders: 12,
    totalSpent: 15750000,
    voucherCount: userInfo.voucherCount,
    isReseller: false,
    isMember: userInfo.isMember,
  };

  return transformedData as User;
}
