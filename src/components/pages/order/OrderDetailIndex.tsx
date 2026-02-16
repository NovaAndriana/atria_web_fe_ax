"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Phone, Package } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/utils/currency";
import { useOrderDetail } from "@/lib/api/user/pending-payment/pending-payment-hooks";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Order } from "@/lib/api/user/pending-payment/pending-payment-schema";

// Utility functions
const getOrderStatusColor = (status: number) => {
  switch (status) {
    case 0:
      return "secondary"; // pending
    case 1:
      return "default"; // confirmed/paid
    case 2:
      return "default"; // processing
    case 3:
      return "default"; // shipped
    case 4:
      return "default"; // delivered
    case 5:
      return "destructive"; // cancelled
    default:
      return "secondary";
  }
};

const getOrderStatusKey = (status: number) => {
  switch (status) {
    case 0:
      return "pending";
    case 1:
      return "waitingAdminConfirmation";
    case 2:
      return "processing";
    case 3:
      return "shipped";
    case 4:
      return "delivered";
    case 5:
      return "cancelled";
    default:
      return "pending";
  }
};

const getOrderTypeKey = (orderType: string) => {
  switch (orderType.toLowerCase()) {
    case "regular":
      return "regular";
    case "pre_order":
      return "preOrder";
    case "custom":
      return "custom";
    default:
      return "regular";
  }
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Component for Order Status Badge
const OrderStatusBadge = ({ order }: { order: Order }) => {
  const t = useTranslations();
  const statusKey = getOrderStatusKey(order.status);
  const statusVariant = getOrderStatusColor(order.status);

  return (
    <Badge variant={statusVariant as any} className="text-sm">
      {t(`Pages.orderDetail.status.${statusKey}`)}
    </Badge>
  );
};

// Component for Product List
const ProductList = ({ products }: { products: Order["productList"] }) => {
  const t = useTranslations();

  return (
    <Card className=" border-gray-200 p-4">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {t("Pages.orderDetail.products")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {products.map((item, index) => (
          <div
            key={index}
            className="flex items-start gap-4 p-3 bg-gray-50 rounded-sm"
          >
            <div className="relative w-16 h-16 md:w-20 md:h-20 flex-shrink-0">
              <Image
                src={item.imageUrl}
                alt={item.name || ""}
                fill
                className="rounded-sm object-cover"
                sizes="(max-width: 768px) 64px, 80px"
              />
            </div>
            <div className="flex-grow min-w-0">
              <h4 className="font-medium text-sm md:text-base text-gray-900 line-clamp-2">
                {item.name}
              </h4>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mt-2">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    {t("Pages.orderDetail.quantity")}: {item.qty}
                  </span>
                  <span>
                    {t("Pages.orderDetail.price")}: {formatRupiah(item.harga)}
                  </span>
                </div>
                <div className="text-right">
                  {item.hargaDiscount < item.harga && (
                    <p className="text-xs text-red-500 line-through">
                      {formatRupiah(item.totalPrice)}
                    </p>
                  )}
                  <p className="font-semibold text-sm md:text-base text-gray-900">
                    {formatRupiah(item.totalPriceDiscount)}
                  </p>
                </div>
              </div>
              {item.itemNote && (
                <p className="text-xs text-gray-500 mt-1 italic">
                  {item.itemNote}
                </p>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

// Component for Address Information
const AddressInfo = ({ order }: { order: Order }) => {
  const t = useTranslations();

  return (
    <Card className=" border-gray-200 p-4">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {t("Pages.orderDetail.shippingAddress")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Receiver Information */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-gray-700">
            {t("Pages.orderDetail.receiverInfo")}
          </h4>
          <div className="bg-gray-50 p-3 rounded-sm space-y-1">
            <p className="font-medium text-gray-900">
              {order.receiverInfo.name}
            </p>
            <p className="text-sm text-gray-600 flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {order.receiverInfo.phone}
            </p>
            <p className="text-sm text-gray-600">
              {order.receiverInfo.address}
            </p>
            <p className="text-sm text-gray-600">{order.receiverInfo.city}</p>
          </div>
        </div>

        {/* Sender Information */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-gray-700">
            {t("Pages.orderDetail.senderInfo")}
          </h4>
          <div className="bg-gray-50 p-3 rounded-sm space-y-1">
            <p className="font-medium text-gray-900">{order.senderInfo.name}</p>
            <p className="text-sm text-gray-600 flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {order.senderInfo.phone}
            </p>
            <p className="text-sm text-gray-600">{order.senderInfo.address}</p>
            <p className="text-sm text-gray-600">{order.senderInfo.city}</p>
          </div>
        </div>

        {/* Shipping Method */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-gray-700">
            {t("Pages.orderDetail.shippingMethod")}
          </h4>
          <div className="bg-gray-50 p-3 rounded-sm">
            <p className="font-medium text-gray-900">{order.shipperName}</p>
            <p className="text-sm text-gray-700">
              {order.shippingInfo.shippingType}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Component for Price Breakdown
const PriceBreakdown = ({ order }: { order: Order }) => {
  const t = useTranslations();

  const itemsSubtotal = order.productList.reduce(
    (sum, item) => sum + item.totalPriceDiscount,
    0
  );

  return (
    <Card className=" border-gray-200 p-4">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          {t("Pages.orderDetail.priceBreakdown")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">
              {t("Pages.orderDetail.itemsSubtotal")}
            </span>
            <span className="font-medium">{formatRupiah(itemsSubtotal)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">
              {t("Pages.orderDetail.shippingFee")}
            </span>
            <span className="font-medium">
              {formatRupiah(order.shippingInfo.finalPrice)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">{t("Pages.orderDetail.vat")}</span>
            <span className="font-medium">
              {formatRupiah(order.shippingInfo.VAT)}
            </span>
          </div>
          <Separator />
          <div className="flex flex-row justify-between items-center text-lg">
            <span className="text-gray-600 text-sm">
              {t("Pages.orderDetail.totalPayment")}
            </span>
            <span className="text-gray-900 font-semibold">
              {formatRupiah(order.totalPrice)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Component
export default function OrderDetailPage({
  orderId,
  type,
}: {
  orderId: string;
  type: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const { data, isLoading } = useOrderDetail(orderId, type);
  const [_, setIsCopied] = useState(false);

  const order = data?.[0];

  const handleCopy = () => {
    if (!order) return;

    navigator.clipboard.writeText(order.invoiceId);
    setIsCopied(true);
    toast.success(t("Pages.orderDetail.copied"));
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
          <p className="text-gray-600">{t("Pages.orderDetail.loading")}</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center space-y-6">
          <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
            <Package className="h-12 w-12 text-gray-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-gray-900">
              {t("Pages.orderDetail.notFound")}
            </h1>
            <p className="text-gray-600">
              {t("Pages.orderDetail.notFoundDescription", { orderId })}
            </p>
          </div>
          <Button onClick={() => router.push("/")} className="w-full">
            {t("Pages.orderDetail.backToHome")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">
              {t("Pages.orderDetail.title")}
            </h1>
            <OrderStatusBadge order={order} />
          </div>

          <p className="text-gray-600">
            {t("Pages.orderDetail.orderReceived", {
              orderId: order.invoiceId,
            })}
          </p>
        </div>
      </div>

      {/* Order Summary Card */}
      <Card className=" border-gray-200 mb-4 p-4 md:p-6">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 mb-0 md:-mb-2">
            {t("Pages.orderDetail.orderSummary")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">
                  {t("Pages.orderDetail.orderId")}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-medium line-clamp-1 text-ellipsis w-40 md:w-full">
                    {order.invoiceId}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopy}
                    className="h-8 w-8 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-600">
                  {t("Pages.orderDetail.orderDate")}
                </span>
                <span className="font-medium">
                  {formatDate(order.createdDate)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">
                  {t("Pages.orderDetail.storeName")}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{order.storeName}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-600">
                  {t("Pages.orderDetail.orderType.regular")}
                </span>
                <Badge variant="outline">
                  {t(
                    `Pages.orderDetail.orderType.${getOrderTypeKey(
                      order.orderType
                    )}`
                  )}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Product List */}
        <div className="lg:col-span-2 space-y-6">
          <ProductList products={order.productList} />
          <AddressInfo order={order} />
        </div>

        {/* Right Column - Price Breakdown */}
        <div className="lg:col-span-1">
          <PriceBreakdown order={order} />
        </div>
      </div>
    </div>
  );
}
