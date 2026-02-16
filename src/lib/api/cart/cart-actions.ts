"use server";

import { redirect } from "next/navigation";
import { getCartServer } from "./cart-api-server";
import { revalidateTag } from "next/cache";

export const requireFilledCart = async () => {
  const cart = await getCartServer();
  if (!cart || !cart.data || cart.totalItems === 0) {
    redirect("/cart");
  }
};

export const revalidateCheckout = async () => {
  revalidateTag("cart");
};
