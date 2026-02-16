"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Info, Copy, ExternalLink, CheckCircle } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/utils/currency";
import { useQuery } from "@tanstack/react-query";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { renderPaymentTypeText } from "@/utils/string";
import { useTranslations } from "next-intl";
import { generateCloudfrontUrl } from "@/utils/url";

// Types
interface ProductListItem {
  sku: string;
  storeNo: string;
  name: string;
  qty: number;
  harga: number;
  hargaDiscount: number;
  totalPrice: number;
  totalPriceDiscount: number;
  cartonSize: string;
  imageUrl: string | null;
  weight: number;
  itemCategoryCode: string;
  productGroupCode: string;
  itemNote: string;
  isPromo: boolean;
  promoType: string | null;
  promoDetail: any;
  isReseller: boolean;
  resellerUuid: string | null;
  resellerAmount: number | null;
  resellerPercentage: number | null;
}

interface ShipmentLocationResponse {
  area_id: number;
  area_name: string;
  suburb_id: number;
  suburb_name: string;
  city_id: number;
  city_name: string;
  province_id: number;
  province_name: string;
  country_id: number;
  country_name: string;
  lat: number;
  lng: number;
}

interface ShipmentDetailsInput {
  id: string;
  name: string;
  description: string;
  estimatedDays: string;
  price: number;
  icon: string;
  isPopular: boolean;
  type: string;
  logisticName: string;
  logisticCode: string;
  insuranceFee: number;
  mustUseInsurance: boolean;
  basePrice: number;
  discountValue: number;
  finalPrice: number;
  pricingRaw: any;
  origin: ShipmentLocationResponse;
  destination: ShipmentLocationResponse;
  totalShippingFee: number;
}

interface OrderData {
  orderId: string;
  orderStatus: number;
  shippingStatus: string;
  creationDate: string;
  paymentDeadline: string;
  formattedPaymentDeadline: string;
  countdown: {
    hours: number;
    minutes: number;
    seconds: number;
    isFinished: boolean;
  };
  productList: ProductListItem[];
  shipperDetails: ShipmentDetailsInput | null;
  shippingInfo: {
    shipperId: string;
    shipperName: string;
    senderName: string;
    senderPhone: string;
    senderCity: string;
    sendAddress: string;
    receivedAddress: string;
    postalCode: string;
  };
  paymentInfo: {
    paymentSourceUuid: string;
    paymentType: string;
    paymentProofUrl: string | null;
    paymentLink: string | null;
  };
  priceDetails: {
    subtotal: number;
    totalAmount: number;
    totalPaidByUser: number;
    totalDiscount: number;
    totalCashbackCoupon: number | null;
    pointsRedeemed: number | null;
  };
  pointDetails: {
    pointRedeemLogUuid: string | null;
    pointEarningLogUuid: string | null;
    totalPointRedeemed: number | null;
    totalPointEarned: number | null;
    totalDoublePoint: number | null;
  };
  otherInfo: {
    storeUuid: string;
    remark: string | null;
    isPartial: boolean | null;
    isReseller: boolean;
    ticketType: string | null;
    preorderUuid: string | null;
  };
}

// API function
const getOrderPaymentStatus = async (orderId: string): Promise<OrderData> => {
  const response = await atriaApiClient.web
    .get(`order/payment/status/${orderId}`)
    .json<{ data: OrderData }>();
  return response.data;
};

// Custom countdown hook
const useClientCountdown = (
  initialHours = 0,
  initialMinutes = 0,
  initialSeconds = 0
) => {
  const [timeLeft, setTimeLeft] = useState({
    hours: initialHours,
    minutes: initialMinutes,
    seconds: initialSeconds,
  });

  useEffect(() => {
    setTimeLeft({
      hours: initialHours,
      minutes: initialMinutes,
      seconds: initialSeconds,
    });

    const interval = setInterval(() => {
      setTimeLeft((prevTime) => {
        let { hours, minutes, seconds } = prevTime;

        if (seconds > 0) {
          seconds--;
        } else if (minutes > 0) {
          seconds = 59;
          minutes--;
        } else if (hours > 0) {
          seconds = 59;
          minutes = 59;
          hours--;
        } else {
          clearInterval(interval);
          return { hours: 0, minutes: 0, seconds: 0 };
        }
        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [initialHours, initialMinutes, initialSeconds]);

  const isFinished =
    timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0;

  return { ...timeLeft, isFinished };
};

interface PendingPaymentPageProps {
  orderId: string;
  orderStatusNumber?: number;
}

export default function PendingPaymentPage({
  orderId,
  orderStatusNumber,
}: PendingPaymentPageProps) {
  const router = useRouter();
  const [isCopied, setIsCopied] = useState(false);
  const t = useTranslations();

  const {
    data: order,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrderPaymentStatus(orderId),
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  });

  const currentOrderStatus = order?.orderStatus ?? orderStatusNumber;
  const isPaymentSuccessful = currentOrderStatus === 1;

  const { hours, minutes, seconds, isFinished } = useClientCountdown(
    order?.countdown.hours ?? 0,
    order?.countdown.minutes ?? 0,
    order?.countdown.seconds ?? 0
  );

  const handleCopyPaymentUrl = () => {
    if (order?.paymentInfo.paymentLink) {
      navigator.clipboard.writeText(order.paymentInfo.paymentLink);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleOpenPaymentUrl = () => {
    if (order?.paymentInfo.paymentLink) {
      window.open(order.paymentInfo.paymentLink, "_blank");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="bg-white rounded-sm shadow-sm p-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-4">
              Pesanan Tidak Ditemukan
            </h1>
            <p className="text-gray-600 mb-6">
              Maaf, kami tidak dapat menemukan detail untuk pesanan dengan ID:{" "}
              {orderId}
            </p>
            <Button onClick={() => router.push("/")} className="w-full">
              Kembali ke Beranda
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/user/pending-payment")}
            className="mb-4 -ml-4 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-gray-900 mb-2">
                {isPaymentSuccessful
                  ? "Pembayaran Berhasil"
                  : "Menunggu Pembayaran"}
              </h1>
              <p className="text-gray-600">
                Pesanan{" "}
                <span className="font-semibold text-gray-600">
                  #{order.orderId}
                </span>{" "}
                {isPaymentSuccessful
                  ? "telah dibayar dan menunggu konfirmasi admin."
                  : "telah kami terima dan menunggu pembayaran Anda."}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Status</p>
              <p
                className={`font-semibold ${
                  isPaymentSuccessful ? "text-yellow-600" : "text-orange-600"
                }`}
              >
                {isPaymentSuccessful
                  ? "Menunggu Konfirmasi Admin"
                  : "Menunggu Pembayaran"}
              </p>
            </div>
          </div>
        </div>

        {!isPaymentSuccessful && (
          <div className="bg-white rounded-sm relative overflow-hidden flex items-start shadow-md md:items-center gap-3 py-3 px-4">
            <div className="w-1 h-full bg-yellow-600 absolute top-0 left-0"></div>

            <Info className="h-4 w-4 text-yellow-600 shrink-0" />
            <p className="text-xs md:text-sm">
              {t("Pages.pendingPayment.paymentConfirmationInfo")}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
          {/* Payment Details - Left Side */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Success or Timer */}
            <Card className="shadow-none bg-white">
              <CardContent className="p-8">
                <div className="text-center">
                  {isPaymentSuccessful ? (
                    <>
                      <div className="flex justify-center mb-4">
                        <CheckCircle className="w-16 h-16 text-emerald-500" />
                      </div>
                      <h2 className="text-2xl font-semibold text-emerald-600 mb-2">
                        Pembayaran Berhasil!
                      </h2>
                      <p className="text-gray-600 mb-4">
                        Terima kasih! Pembayaran Anda telah berhasil diproses.
                      </p>
                      <div className="bg-gray-50 border border-gray-200 rounded-sm p-4">
                        <p className="text-gray-800 text-sm">
                          Pesanan Anda sedang menunggu konfirmasi dari admin.
                          Kami akan mengirimkan notifikasi setelah pesanan
                          dikonfirmasi.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="text-lg font-semibold text-gray-900 mb-2">
                        Selesaikan pembayaran dalam
                      </h2>
                      {isFinished ? (
                        <div className="text-5xl font-semibold text-red-600 mb-4">
                          Waktu Habis
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2 mb-4">
                          <div className=" text-black py-2 rounded-sm">
                            <span className="text-2xl md:text-3xl font-semibold">
                              {String(hours).padStart(2, "0")}
                            </span>
                          </div>
                          <span className="text-xl md:text-3xl font-semibold text-gray-400">
                            :
                          </span>
                          <div className=" text-black py-2 rounded-sm">
                            <span className="text-2xl md:text-3xl font-semibold">
                              {String(minutes).padStart(2, "0")}
                            </span>
                          </div>
                          <span className="text-xl md:text-3xl font-semibold text-gray-400">
                            :
                          </span>
                          <div className=" text-black py-2 rounded-sm">
                            <span className="text-2xl md:text-3xl font-semibold">
                              {String(seconds).padStart(2, "0")}
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="text-sm text-gray-500 space-y-1">
                        <p>Batas waktu: {order.formattedPaymentDeadline}</p>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Payment Method - Only show if not payment successful */}
            {!isPaymentSuccessful && (
              <Card className="shadow-none bg-white">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    Detail Pembayaran
                  </h3>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Metode Pembayaran
                      </label>
                      <div className="p-4 bg-gray-50 rounded-sm">
                        <p className="font-semibold text-gray-900">
                          {renderPaymentTypeText(order.paymentInfo.paymentType)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Link Pembayaran
                      </label>
                      <div className="flex items-center gap-3 p-4 bg-gray-50 border-2 border-gray-200 rounded-sm">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 font-mono break-all line-clamp-2 pr-6">
                            {order.paymentInfo.paymentLink}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCopyPaymentUrl}
                          className="bg-white hover:bg-gray-50 flex-1 h-10"
                        >
                          <Copy className="w-4 h-4 mr-1" />
                          {isCopied ? "Disalin!" : "Salin"}
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleOpenPaymentUrl}
                          className="bg-sunshine-500 hover:bg-sunshine-600 text-gray-950 flex-1 h-10"
                        >
                          <ExternalLink className="w-4 h-4 mr-1" />
                          Bayar
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Payment Instructions */}
                  <div className="mt-8 p-6 bg-gray-50 rounded-sm relative overflow-hidden">
                    <div className="flex">
                      <Info className="w-5 h-5 text-gray-600 mt-0.5 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">
                          Cara Pembayaran
                        </h4>
                        <ul className="text-sm text-gray-800 space-y-1">
                          <li>
                            • Klik tombol {`"Bayar"`} untuk membuka halaman
                            pembayaran
                          </li>
                          <li>• Ikuti instruksi pembayaran yang tersedia</li>
                          <li>
                            • Pastikan nominal pembayaran sesuai dengan total
                            tagihan
                          </li>
                          <li>
                            • Selesaikan pembayaran sebelum batas waktu berakhir
                          </li>
                          <li>
                            • Anda akan menerima konfirmasi setelah pembayaran
                            berhasil
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Payment Success Details - Only show if payment successful */}
            {isPaymentSuccessful && (
              <Card className="shadow-none bg-white">
                <CardContent className="p-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    Detail Pembayaran
                  </h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Metode Pembayaran
                    </label>
                    <div className="p-4 bg-gray-50 rounded-sm">
                      <p className="font-semibold text-gray-900">
                        {renderPaymentTypeText(order.paymentInfo.paymentType)}
                      </p>
                    </div>
                  </div>

                  {/* Next Steps */}
                  <div className="mt-8 p-6 bg-gray-50 rounded-sm relative overflow-hidden">
                    <div className="flex">
                      <Info className="w-5 h-5 text-gray-600 mt-0.5 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">
                          Langkah Selanjutnya
                        </h4>
                        <ul className="text-sm text-gray-800 space-y-1">
                          <li>
                            • Pesanan Anda sedang menunggu konfirmasi dari admin
                          </li>
                          <li>
                            • Anda akan menerima notifikasi setelah pesanan
                            dikonfirmasi
                          </li>
                          <li>
                            • Pesanan akan diproses setelah mendapat konfirmasi
                          </li>
                          <li>
                            • Tracking pengiriman akan tersedia setelah barang
                            dikirim
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary - Right Side */}
          <div className="lg:col-span-1">
            <Card className="shadow-none bg-white sticky top-4">
              <CardHeader className="p-6 pb-4">
                <CardTitle className="text-xl text-gray-900">
                  Ringkasan Pesanan
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 pt-2">
                {/* Products */}
                <div className="space-y-4 mb-6">
                  {order.productList.map((item) => (
                    <div key={item.sku} className="flex items-start gap-3">
                      <div className="relative">
                        <Image
                          src={
                            item.imageUrl ||
                            generateCloudfrontUrl(
                              "/web-assets/images/placeholder-product.webp"
                            )
                          }
                          alt={item.name}
                          width={60}
                          height={60}
                          className="rounded-sm border object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 line-clamp-2">
                          {item.name}
                        </p>
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          {item.qty} x{" "}
                          <p className="flex items-center gap-2">
                            {formatRupiah(
                              item.totalPriceDiscount ?? item.totalPrice
                            )}
                            <span className="text-[10px] line-through">
                              {formatRupiah(item.totalPrice)}
                            </span>
                          </p>
                        </div>
                        <p className="font-semibold text-sm text-gray-900 mt-1">
                          {formatRupiah(
                            item.totalPriceDiscount ?? item.totalPrice
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Price Breakdown */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatRupiah(order.priceDetails.subtotal)}</span>
                  </div>

                  {order.priceDetails.pointsRedeemed &&
                  order.priceDetails.pointsRedeemed > 0 ? (
                    <div className="flex justify-between text-red-600">
                      <span>Poin Digunakan</span>
                      <span>
                        -{formatRupiah(order.priceDetails.pointsRedeemed)}
                      </span>
                    </div>
                  ) : null}

                  {order.priceDetails.totalDiscount > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Diskon</span>
                      <span>
                        -{formatRupiah(order.priceDetails.totalDiscount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Biaya Pengiriman</span>
                    <span>
                      +
                      {formatRupiah(
                        order.shipperDetails?.totalShippingFee ??
                          (order.shipperDetails?.finalPrice || 0)
                      )}
                    </span>
                  </div>

                  <Separator className="my-3" />

                  <div className="flex justify-between font-semibold text-lg text-gray-900">
                    <span>Total Pembayaran</span>
                    <span className="text-gray-600">
                      {formatRupiah(order.priceDetails.totalAmount)}
                    </span>
                  </div>
                </div>

                <Separator className="mt-3 mb-6" />

                {/* Shipping Info */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">
                    Informasi Pengiriman
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div>
                      <p className="font-medium text-gray-900">
                        {order.shippingInfo.senderName}
                      </p>
                      <p className="text-gray-600">
                        {order.shippingInfo.senderPhone}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 leading-relaxed">
                        {order.shippingInfo.receivedAddress}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Kurir: </span>
                      <span className="text-gray-600">
                        {order.shipperDetails?.name || "Standar"}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
