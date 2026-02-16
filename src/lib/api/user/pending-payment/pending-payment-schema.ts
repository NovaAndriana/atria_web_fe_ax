import { z } from "zod";

// Remove the old pendingPaymentSchema as it doesn't match the actual response

// Zod schemas for nested objects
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
  shippingType: z.string(), // Changed from enum to string since API returns "shipper"
  finalPrice: z.number(),
  VAT: z.number(),
  currency: z.enum(["IDR", "USD"]),
});

export const productItemSchema = z.object({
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

export const orderSchema = z.object({
  id: z.number(),
  createdDate: z.string().datetime(),
  invoiceId: z.string(),
  storeName: z.string(),
  shipperName: z.string(),
  shippingStatus: z.enum(["NEED_TO_BE_SENT", "SENDING", "RECEIVED", "REFUNDED", "REFUND_CANCELLED", "INSTALLMENT", "PICKUP_ORDER", "CONFIRMED"]),
  status: z.number(),
  orderType: z.enum(["REGULAR", "PRE_ORDER", "CUSTOM"]),
  totalPrice: z.number(),
  paymentLink: z.string().url(),
  receiverInfo: receiverInfoSchema,
  senderInfo: senderInfoSchema,
  shippingInfo: shippingInfoSchema,
  productList: z.array(productItemSchema),
});

// API response wrapper
export const pendingPaymentResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(orderSchema),
  message: z.string(),
});

// Type inference from Zod schemas
export type ReceiverInfo = z.infer<typeof receiverInfoSchema>;
export type SenderInfo = z.infer<typeof senderInfoSchema>;
export type ShippingInfo = z.infer<typeof shippingInfoSchema>;
export type ProductItem = z.infer<typeof productItemSchema>;
export type Order = z.infer<typeof orderSchema>;
export type PendingPaymentResponse = z.infer<typeof pendingPaymentResponseSchema>;

// Union types extracted from schemas
export type OrderType = z.infer<typeof orderSchema>["orderType"];
export type Currency = z.infer<typeof shippingInfoSchema>["currency"];

// Legacy type aliases for backward compatibility
export type PendingPayment = Order;
export type PurchaseHistory = Order;
export type PendingPaymentList = Order[];
export type OrderDetailList = Order[];