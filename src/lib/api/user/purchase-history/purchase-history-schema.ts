import { z } from "zod";

// Zod schemas for nested objects - reusing from pending payment
export const receiverInfoSchema = z.object({
  name: z.string(),
  phone: z.string(),
  city: z.string(),
  address: z.string(),
  lat: z.string(),
  lng: z.string(),
});

export const senderInfoSchema = z.object({
  name: z.string(),
  phone: z.string(),
  city: z.string(),
  address: z.string(),
  lat: z.string(),
  lng: z.string(),
});

export const shippingInfoSchema = z.object({
  shipperName: z.string(),
  shippingId: z.string().nullable(),
  shippingType: z.string(),
  finalPrice: z.number(),
  VAT: z.number(),
  currency: z.enum(["IDR", "USD"]),
});

export const productItemSchema = z.object({
  sku: z.string(),
  storeNo: z.string(),
  name: z.string(),
  qty: z.number(),
  harga: z.number(),
  hargaDiscount: z.number(),
  totalPrice: z.number(),
  totalPriceDiscount: z.number(),
  imageUrl: z.string().url(),
  itemNote: z.string(),
});

export const purchaseHistoryItemSchema = z.object({
  id: z.number(),
  createdDate: z.string().datetime(),
  invoiceId: z.string(),
  storeName: z.string(),
  shipperName: z.string(),
  shippingStatus: z.enum([
    "NEED_TO_BE_SENT",
    "SENDING",
    "RECEIVED",
    "REFUNDED",
    "REFUND_CANCELLED",
    "INSTALLMENT",
    "PICKUP_ORDER",
    "CONFIRMED",
    "CANCELLED",
    "PREORDER",
    "REJECTED",
  ]),
  status: z.number(),
  orderType: z.enum(["REGULAR", "PRE_ORDER", "CUSTOM", "PREORDER"]).nullable(),
  totalPrice: z.number(),
  paymentLink: z.string().url().nullable(),
  receiverInfo: receiverInfoSchema,
  senderInfo: senderInfoSchema,
  shippingInfo: shippingInfoSchema,
  productList: z.array(productItemSchema),
});

export type PurchaseHistoryItem = z.infer<typeof purchaseHistoryItemSchema>;

export const purchaseHistorySchema = z.array(purchaseHistoryItemSchema);

export type PurchaseHistory = z.infer<typeof purchaseHistorySchema>;

// Type inference from Zod schemas
export type ReceiverInfo = z.infer<typeof receiverInfoSchema>;
export type SenderInfo = z.infer<typeof senderInfoSchema>;
export type ShippingInfo = z.infer<typeof shippingInfoSchema>;
export type ProductItem = z.infer<typeof productItemSchema>;
