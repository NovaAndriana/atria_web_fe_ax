import { useQuery } from "@tanstack/react-query";
// import dayjs from "dayjs";
import { atriaApiClient } from "../atria-api-client";

// interface OrderItem {
//   id: string;
//   name: string;
//   imageUrl: string;
//   quantity: number;
//   price: number;
// }

// interface StoreGroup {
//   storeNo: number;
//   storeName: string;
//   items: OrderItem[];
// }

// interface PaymentDetails {
//   method: "Virtual Account" | "Credit Card";
//   bankName: string;
//   bankIcon: string;
//   vaNumber?: string;
//   channel: string;
//   instructions: string[];
// }

// interface ShippingAddress {
//   name: string;
//   phone: string;
//   address: string;
//   city: string;
//   province: string;
//   postalCode: string;
// }

export const useOrderDetails = (orderId: string) => {
  return useQuery({
    queryKey: ["orderDetails", orderId],
    queryFn: async () => {
      const res = (await atriaApiClient.web
        .get(`order/status/${orderId}`)
        .json()) as any;

      return res.data;
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
  });
};
