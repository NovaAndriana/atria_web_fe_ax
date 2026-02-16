import { atriaApiClientServer } from "../atria-api-server";

export const getCartServer = async () => {
  const cart = (await atriaApiClientServer.web
    .get("cart/user", {
      next: {
        tags: ["cart"],
      },
    })
    .json()) as any;
  return cart ?? { totalItems: 0, totalPrice: 0, items: [] };
};
