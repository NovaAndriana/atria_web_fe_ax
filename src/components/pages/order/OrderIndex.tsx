"use client";

import React, { useState } from "react";
import { useOrderDetails } from "@/lib/api/order/order-hooks";
import dayjs from "dayjs";
import "dayjs/locale/id";
import localizedFormat from "dayjs/plugin/localizedFormat";
import duration from "dayjs/plugin/duration";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

dayjs.locale("id");
dayjs.extend(localizedFormat);
dayjs.extend(duration);

// const CountdownTimer = ({ expiryDate }: { expiryDate: string }) => {
//   const calculateTimeLeft = () => {
//     const diff = dayjs(expiryDate).diff(dayjs());
//     if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0 };
//     const dur = dayjs.duration(diff);
//     return {
//       hours: dur.hours(),
//       minutes: dur.minutes(),
//       seconds: dur.seconds(),
//     };
//   };

//   const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

//   useEffect(() => {
//     const timer = setTimeout(() => setTimeLeft(calculateTimeLeft()), 1000);
//     return () => clearTimeout(timer);
//   });

//   return (
//     <div className="flex w-full items-center justify-center space-x-2 text-center">
//       <div className="flex w-16 flex-col items-center rounded-sm bg-blue-100/50 p-2">
//         <span className="text-3xl font-semibold text-blue-600">
//           {String(timeLeft.hours).padStart(2, "0")}
//         </span>
//         <span className="text-xs text-gray-500">Jam</span>
//       </div>
//       <span className="pb-5 text-3xl font-semibold text-blue-500">:</span>
//       <div className="flex w-16 flex-col items-center rounded-sm bg-blue-100/50 p-2">
//         <span className="text-3xl font-semibold text-blue-600">
//           {String(timeLeft.minutes).padStart(2, "0")}
//         </span>
//         <span className="text-xs text-gray-500">Menit</span>
//       </div>
//       <span className="pb-5 text-3xl font-semibold text-blue-500">:</span>
//       <div className="flex w-16 flex-col items-center rounded-sm bg-blue-100/50 p-2">
//         <span className="text-3xl font-semibold text-blue-600">
//           {String(timeLeft.seconds).padStart(2, "0")}
//         </span>
//         <span className="text-xs text-gray-500">Detik</span>
//       </div>
//     </div>
//   );
// };

const OrderPageSkeleton = () => (
  <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-pulse">
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <Skeleton className="h-8 w-1/4" />
          </CardHeader>
          <CardContent className="p-0 space-y-4">
            <div className="flex gap-4">
              <Skeleton className="w-24 h-24 rounded-sm" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <Skeleton className="h-8 w-1/3" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="space-y-6">
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <Skeleton className="h-8 w-1/2" />
          </CardHeader>
          <CardContent className="p-0 space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
          <CardFooter className="p-0 pt-6">
            <Skeleton className="h-12 w-full" />
          </CardFooter>
        </Card>
      </div>
    </div>
  </div>
);

export default function OrderIndex({ orderId }: { orderId: string }) {
  const { data: order, isLoading, isError } = useOrderDetails(orderId);

  const [_, __] = useState(false);

  // const handleCopyToClipboard = (text: string) => {
  //   navigator.clipboard.writeText(text);
  //   toast.success("Nomor Virtual Account disalin!");
  // };

  // const handlePaymentRedirect = () => {
  //   setIsRedirecting(true);
  //   toast.info("Mengarahkan ke halaman pembayaran Midtrans...");
  //   setTimeout(() => {
  //     setIsRedirecting(false);
  //     toast.success("Redirect complete (simulated).");
  //   }, 2000);
  // };

  if (isLoading) return <OrderPageSkeleton />;
  if (isError || !order) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Alert variant="destructive" className="max-w-md">
          <AlertTitle>Gagal Memuat Pesanan</AlertTitle>
          <AlertDescription>
            Tidak dapat menemukan detail untuk pesanan ID: {orderId}. Mohon coba
            lagi.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50 min-h-screen">
      {/* <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <header className="mb-6">
          <h1 className="text-3xl font-semibold text-gray-800">Detail Pesanan</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 mt-1">
            <div className="flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>ID: {order.orderId}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>{dayjs(order.orderDate).format("D MMMM YYYY, HH:mm")}</span>
            </div>
            <Badge className="bg-orange-100 text-orange-700">
              Menunggu Pembayaran
            </Badge>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            {order.storeGroups.map((group) => (
              <Card key={group.storeNo} className="overflow-hidden p-6">
                <CardHeader className="p-0 pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Store className="w-5 h-5 text-gray-600" />
                    {group.storeName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 divide-y">
                  {group.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="rounded-sm border bg-gray-100"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          {item.quantity} x {formatRupiah(item.price)}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">
                        {formatRupiah(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}

            <Card className="p-6">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="w-5 h-5 text-gray-600" />
                  Alamat Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 text-sm text-gray-700 leading-relaxed">
                <p className="font-semibold">{order.shippingAddress.name}</p>
                <p>{order.shippingAddress.phone}</p>
                <p>{order.shippingAddress.address}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.province}{" "}
                  {order.shippingAddress.postalCode}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:sticky top-8">
            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 p-6 py-8">
              <CardHeader className="p-0 pb-4 text-center">
                <CardTitle className="text-blue-700">
                  Selesaikan Pembayaran Dalam
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex justify-center">
                <CountdownTimer expiryDate={order.paymentExpiry} />
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardHeader className="p-0 pb-6">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                  Metode Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-sm">
                  <div className="flex items-center gap-3">
                    <Image
                      src={"/assets/icons/payments/midtrans.webp"}
                      alt={order.paymentGateway}
                      width={80}
                      height={40}
                      className="object-contain"
                    />
                    <div>
                      <p className="font-semibold">{order.paymentGateway}</p>
                      <p className="text-sm text-gray-600">
                        {order.paymentType === "direct"
                          ? "Pembayaran Langsung"
                          : "Cicilan"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p className="font-medium text-gray-700">Total Pembayaran:</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatRupiah(order.summary.grandTotal)}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="p-0 pt-6">
                <Button
                  className="w-full bg-sunshine hover:bg-sunshine/80 text-black font-semibold h-12"
                  onClick={handlePaymentRedirect}
                  disabled={isRedirecting}
                >
                  {isRedirecting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Lanjutkan ke Pembayaran"
                  )}
                </Button>
              </CardFooter>
            </Card>

            <Card className="p-6">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg">Ringkasan Biaya</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Harga Produk</span>
                  <span>{formatRupiah(order.summary.totalItemsPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ongkos Kirim</span>
                  <span>{formatRupiah(order.summary.shippingFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Asuransi</span>
                  <span>{formatRupiah(order.summary.insuranceFee)}</span>
                </div>
                <div className="flex justify-between text-green-600">
                  <span className="font-medium">Diskon</span>
                  <span className="font-medium">
                    -{formatRupiah(order.summary.totalDiscount)}
                  </span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-semibold text-base">
                  <span>Total</span>
                  <span>{formatRupiah(order.summary.grandTotal)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div> */}
    </div>
  );
}
