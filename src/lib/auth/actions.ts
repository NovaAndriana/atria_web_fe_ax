"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUserServer } from "@/lib/api/user/user-api-server";
import { checkMembershipStatus } from "@/lib/api/membership/membership-actions";
import { auth } from "./options";

export async function createCookie(name: string, data: any) {
  const cookieStore = await cookies();

  cookieStore.set({
    name,
    value: JSON.stringify(data),

    path: "/",
  });
}

export async function getCookie(key: string) {
  const cookieStore = await cookies();

  return cookieStore.get(key);
}

export async function deleteCookie(key: string) {
  const cookieStore = await cookies();

  return cookieStore.delete(key);
}

export async function completeOAuthSignIn() {
  try {
    await deleteCookie("guest-id-oauth");
    return true;
  } catch {
    return false;
  }
}

export const requireAuth = async (redirectPath: string = "/login") => {
  const session = await auth();

  if (!session) {
    redirect(redirectPath);
  }
};

export const requireMembership = async () => {
  const [user, status] = await Promise.all([
    getUserServer(),
    checkMembershipStatus(),
  ]);

  if (!user.isMember || status !== "ACTIVE") {
    redirect("/membership/register");
  }
};

export const requireNoAuth = async (redirectPath: string = "/") => {
  const session = await auth();

  if (session) {
    redirect(redirectPath);
  }
};
