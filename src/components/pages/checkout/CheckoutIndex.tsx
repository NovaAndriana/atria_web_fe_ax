"use client";

import React, { useState, useEffect, startTransition } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";
import {
  Shield,
  Coins,
  Star,
  ShoppingCart,
  MapPin,
  Ticket,
  UserPlus,
  ChevronUp,
  Loader2,
  CreditCard,
  DollarSign,
  Wallet,
  Clock,
  Link,
  Phone,
  Pencil,
  ChevronRight,
  Truck,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/utils/currency";
import { AddressSelectionDialog } from "./AddressSelectionDialog";
import {
  useStoreShipmentMethods,
  useCheckoutItems,
  useBankInstallmentOptions,
} from "@/lib/api/checkout/checkout-hooks";
import {
  ShipmentMethod,
  StoreShippingNotApplicableReason,
} from "@/lib/api/checkout/checkout-api";
import { useCheckoutSummary } from "@/lib/api/checkout/checkout-hooks";
import { useApplicableVouchers } from "@/lib/api/user/voucher/voucher-hooks";
import {
  ApplicableVoucherList,
  Voucher,
} from "@/lib/api/user/voucher/voucher-schema";
import VoucherTriggerSheet from "@/components/features/vouchers/VoucherTriggerSheet";
import { useSelectedVouchersStore } from "@/stores/voucher";
import { getVoucherByCode } from "@/lib/api/user/voucher/voucher-api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  useAddAddress,
  useUpdateAddress,
  useUser,
  useUserAddresses,
} from "@/lib/api/user/user-hooks";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  CheckoutSummaryResponse,
  NormalizedCheckoutItem,
  NormalizedCheckoutStore,
} from "@/lib/api/checkout/checkout-schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { UpdateAddressPayload } from "./EditAddressDialog";
import { CreateAddressPayload } from "@/lib/api/user/user-api";
import { HTTPError } from "ky";
import VoucherClaimDialog from "../user/voucher/VoucherClaimDialog";
import { usePointsStore } from "@/stores/point";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { generateCloudfrontUrl } from "@/utils/url";

type PaymentMethod = "direct" | "bank-installment" | "non-bank-installment";
type NonBankProvider = "indodana" | "";

const paymentOptionsInfo = {
  direct: {
    icon: <DollarSign className="size-5 text-gray-600" />,
    label: "Pembayaran Penuh",
    description: "Pembayaran penuh dengan metode pembayaran yang tersedia.",
    providers: null,
  },
  "bank-installment": {
    icon: <CreditCard className="size-5 text-gray-600" />,
    label: "Cicilan Bank",
    description: "Bayar dengan cicilan kartu kredit bank.",
    providers: null,
  },
  "non-bank-installment": {
    icon: <Wallet className="size-5 text-gray-600" />,
    label: "Cicilan Non Bank",
    description: "Pilih penyedia layanan cicilan.",
    providers: {
      indodana: {
        image: generateCloudfrontUrl(
          "/web-assets/images/payments/indodana.png"
        ),
        label: "Indodana",
        description: "Cicilan melalui Indodana.",
      },
      // "home-credit": {
      //   image: generateCloudfrontUrl(
      //     "/web-assets/images/payments/hci.png"
      //   ),
      //   label: "Home Credit Indonesia",
      //   description: "Cicilan melalui Home Credit Indonesia.",
      // },
      kredivo: {
        image: generateCloudfrontUrl("/web-assets/images/payments/kredivo.png"),
        label: "Kredivo",
        description: "Cicilan melalui Kredivo.",
      },
    },
  },
};

const PaymentMethodCard = ({
  selectedMethod,
  onMethodChange,
  selectedProvider,
  onProviderChange,
  totalPrice = 0,
  selectedInstallmentId,
  onInstallmentChange,
}: {
  selectedMethod: PaymentMethod;
  onMethodChange: (method: PaymentMethod) => void;
  selectedProvider: NonBankProvider;
  onProviderChange: (provider: NonBankProvider) => void;
  totalPrice: number;
  selectedInstallmentId: number | null;
  onInstallmentChange: (id: number | null) => void;
}) => {
  const [activeTab, setActiveTab] = useState<"direct" | "bank" | "nonbank">(
    selectedMethod === "direct"
      ? "direct"
      : selectedMethod === "bank-installment"
      ? "bank"
      : "nonbank"
  );

  const {
    data: installmentOptions,
    isLoading: isLoadingInstallments,
    error: installmentError,
  } = useBankInstallmentOptions(totalPrice, activeTab === "bank");

  useEffect(() => {
    setActiveTab(
      selectedMethod === "direct"
        ? "direct"
        : selectedMethod === "bank-installment"
        ? "bank"
        : "nonbank"
    );
  }, [selectedMethod]);

  return (
    <Card className="shadow-none w-full">
      <div className="">
        <Tabs
          value={activeTab}
          onValueChange={(v) => {
            const tab = v as "direct" | "bank" | "nonbank";
            setActiveTab(tab);
            if (tab === "direct") {
              onMethodChange("direct");
              onInstallmentChange(null);
              onProviderChange("");
            } else if (tab === "bank") {
              onMethodChange("bank-installment");
              onProviderChange("");
            } else {
              onMethodChange("non-bank-installment");
              onInstallmentChange(null);
            }
          }}
        >
          <TabsList asChild>
            <div className="grid grid-cols-3 w-full border-b border-gray-200 h-12 rounded-none bg-white">
              <TabsTrigger
                value="direct"
                className="rounded-none px-0 h-full w-full text-sm font-medium text-gray-500 border-b-2 border-transparent data-[state=active]:text-gray-900 data-[state=active]:border-black"
              >
                Bayar Penuh
              </TabsTrigger>
              <TabsTrigger
                value="bank"
                className="rounded-none px-0 h-full w-full text-sm font-medium text-gray-500 border-b-2 border-transparent data-[state=active]:text-gray-900 data-[state=active]:border-black"
              >
                Cicilan Kartu Kredit
              </TabsTrigger>
              <TabsTrigger
                value="nonbank"
                className="rounded-none px-0 h-full w-full text-sm font-medium text-gray-500 border-b-2 border-transparent data-[state=active]:text-gray-900 data-[state=active]:border-black"
              >
                Cicilan Tanpa Kartu Kredit
              </TabsTrigger>
            </div>
          </TabsList>

          <TabsContent value="direct" className="p-4 md:p-6">
            <RadioGroup
              value={selectedMethod === "direct" ? "direct" : ""}
              onValueChange={() => {
                onMethodChange("direct");
                onInstallmentChange(null);
                onProviderChange("");
              }}
            >
              <div className="flex items-center gap-3 p-3 border rounded-sm">
                <RadioGroupItem value="direct" id="pay-direct" />
                <label htmlFor="pay-direct" className="flex-1 cursor-pointer">
                  <div className="font-medium">Pembayaran Penuh</div>
                  <div className="text-sm text-gray-500">
                    Pembayaran penuh dengan metode pembayaran yang tersedia.
                  </div>
                </label>
              </div>
            </RadioGroup>
          </TabsContent>

          <TabsContent value="bank" className="p-4 md:p-6">
            {isLoadingInstallments && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-sm">
                <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
                <span className="text-sm text-gray-700">
                  Memuat opsi cicilan...
                </span>
              </div>
            )}
            {installmentError && (
              <div className="p-3 bg-red-50 rounded-sm text-sm text-red-600">
                Gagal memuat opsi cicilan.
              </div>
            )}

            {/* Compute whether any bank has any tenor */}
            {!isLoadingInstallments &&
              (!installmentOptions ||
                !installmentOptions.length ||
                !installmentOptions.some((g) => g.tenors.length > 0)) && (
                <div className="p-3 bg-gray-50 rounded-sm text-sm text-gray-700">
                  Tidak ada opsi cicilan yang tersedia untuk total belanja ini.
                </div>
              )}

            {installmentOptions?.some((g) => g.tenors.length > 0) && (
              <RadioGroup
                value={
                  selectedMethod === "bank-installment" && selectedInstallmentId
                    ? String(selectedInstallmentId)
                    : ""
                }
                onValueChange={(id) => {
                  onMethodChange("bank-installment");
                  onInstallmentChange(Number(id));
                  onProviderChange("");
                }}
                className="mt-2 space-y-4"
              >
                {installmentOptions
                  .filter((g) => g.tenors.length > 0)
                  .map((group) => {
                    const bankKey = String(
                      group.bank.mbl_id ??
                        group.bank.mbl_midtrans_bank_code ??
                        ""
                    );
                    const bankLabel =
                      group.bank.mbl_bank_name ??
                      group.bank.mbl_midtrans_bank_code ??
                      "Bank";

                    return (
                      <div key={bankKey} className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                          {!!group.bank.mbl_image_url && (
                            <Image
                              src={group.bank.mbl_image_url}
                              alt={bankLabel}
                              width={48}
                              height={24}
                              className="w-12 h-6 object-contain rounded"
                            />
                          )}
                          <span>{bankLabel}</span>
                        </div>

                        <div className="space-y-2">
                          {group.tenors.map((option) => (
                            <div
                              key={option.mbi_id}
                              className="flex items-center gap-3 p-3 border rounded-sm"
                            >
                              <RadioGroupItem
                                value={String(option.mbi_id)}
                                id={`bank-${option.mbi_id}`}
                              />
                              {!!option.mbi_image_url && (
                                <Image
                                  src={option.mbi_image_url}
                                  alt={option.mbi_name || ""}
                                  width={32}
                                  height={16}
                                  className="w-8 h-5 object-contain"
                                />
                              )}
                              <label
                                htmlFor={`bank-${option.mbi_id}`}
                                className="flex-1 cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-900">
                                    {option.mbi_name}
                                  </span>
                                  <Clock className="size-3 text-gray-400" />
                                  <span className="text-xs text-gray-500">
                                    {option.mbi_total_tenure} bulan
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-gray-600">
                                  {formatRupiah(
                                    option.mbi_estimated_montly_rate
                                  )}
                                  /bulan
                                </p>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </RadioGroup>
            )}
          </TabsContent>

          <TabsContent value="nonbank" className="p-4 md:p-6">
            {totalPrice <= 1_000_000 ? (
              <div className="p-3 bg-gray-50 rounded-sm text-sm text-gray-700">
                Tidak ada opsi cicilan yang tersedia untuk total belanja ini.
              </div>
            ) : (
              <RadioGroup
                value={
                  selectedMethod === "non-bank-installment" && selectedProvider
                    ? String(selectedProvider)
                    : ""
                }
                onValueChange={(provider) => {
                  onMethodChange("non-bank-installment");
                  onProviderChange(provider as NonBankProvider);
                  onInstallmentChange(null);
                }}
                className="grid grid-cols-1 gap-2"
              >
                {Object.entries(
                  paymentOptionsInfo["non-bank-installment"].providers!
                ).map(([key, provider]) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 p-3 border rounded-sm"
                  >
                    <RadioGroupItem value={key} id={`nonbank-${key}`} />
                    <Image
                      src={provider.image}
                      alt={provider.label}
                      width={48}
                      height={24}
                      className="w-12 h-6 object-contain rounded"
                    />
                    <label
                      htmlFor={`nonbank-${key}`}
                      className="flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {provider.label}
                      </div>
                      <div className="text-xs text-gray-500">
                        {provider.description}
                      </div>
                    </label>
                  </div>
                ))}
              </RadioGroup>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
};

const PaymentConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  totalAmount,
  isLoading,
  paymentDetails,
  shippingDetails,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  totalAmount: number;
  isLoading: boolean;
  paymentDetails: { label: string; description: string };
  shippingDetails: { address: string; method: string };
}) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-start">
            Konfirmasi Pesanan Anda
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs md:text-sm text-start">
            Periksa kembali detail pesanan Anda. Setelah konfirmasi, Anda akan
            diarahkan ke halaman pembayaran.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 text-sm max-h-[50vh] overflow-y-auto pr-3">
          {/* Shipping Details */}
          <div>
            <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <MapPin className="size-4 text-gray-600" /> Dikirim ke
            </h4>
            <div className="p-3 bg-gray-50 border rounded-sm space-y-2">
              <p className="text-gray-700">{shippingDetails.address}</p>
              <Separator />
              <p className="font-medium text-gray-700">
                {shippingDetails.method}
              </p>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h4 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
              <CreditCard className="size-4 text-gray-600" /> Metode Pembayaran
            </h4>
            <div className="p-3 bg-gray-50 border rounded-sm">
              <p className="font-medium text-gray-700">
                {paymentDetails.label}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {paymentDetails.description}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gray-50 border border-gray-200 rounded-sm">
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-800 text-sm md:text-lg">
              Total Pembayaran
            </span>
            <span className="font-semibold text-gray-900 text-sm md:text-lg">
              {formatRupiah(totalAmount)}
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            Ini adalah jumlah akhir yang akan Anda bayarkan.
          </p>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose} disabled={isLoading}>
            Periksa Kembali
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-sunshine hover:bg-sunshine/80 text-black"
          >
            {isLoading ? "Memproses..." : "Konfirmasi & Lanjutkan"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
interface StoreShipmentSelection {
  [storeNo: number]: string;
}

const CheckoutSkeleton = () => (
  <div className="w-full">
    <div className="max-w-7xl mx-auto py-8 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-[500px] w-full" />
        </div>
      </div>
    </div>
  </div>
);

const AddressSectionSkeleton = () => (
  <Card className="shadow-none border-gray-200 w-full">
    <CardContent className="p-6 w-full">
      <div className="flex items-center justify-between mb-4 w-full">
        <Skeleton className="h-6 w-full max-w-40" />
        <Skeleton className="h-8 w-24 flex-shrink-0" />
      </div>
      <div className="p-4 border rounded-sm bg-gray-50 w-full">
        <Skeleton className="h-4 w-full max-w-32 mb-2" />
        <Skeleton className="h-3 w-full max-w-24 mb-1" />
        <Skeleton className="h-3 w-full mb-1" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    </CardContent>
  </Card>
);

const OrderSummarySkeleton = () => (
  <div className="bg-white border rounded-sm overflow-hidden">
    <div className="p-4 sm:p-5 border-b">
      <Skeleton className="h-7 w-48 mb-2" />
      <Skeleton className="h-4 w-24" />
    </div>

    <div className="p-4 sm:p-5 space-y-4">
      <Skeleton className="h-10 w-full" />
      <div className="border-t pt-4 space-y-3">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-4 w-full mb-2" />
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-5 w-40" />
      </div>
    </div>

    <div className="space-y-4 py-4 md:py-5">
      <div className="flex justify-between px-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="px-4">
        <Separator className="bg-gray-200" />
      </div>
      <div className="flex justify-between px-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="flex justify-between px-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="px-4 pt-2">
        <Skeleton className="h-14 w-full" />
      </div>
      <div className="px-4">
        <Separator className="bg-gray-200" />
      </div>
      <div className="flex justify-between font-semibold px-4">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-28" />
      </div>
    </div>

    <div className="px-4 sm:px-6 py-4 border-t space-y-3">
      <Skeleton className="h-11 w-full rounded-full" />
      <div className="flex justify-center">
        <Skeleton className="h-5 w-32" />
      </div>
    </div>
  </div>
);

const CheckoutItem = ({ item }: { item: NormalizedCheckoutItem }) => (
  <div className="flex flex-col items-start md:flex-row md:items-center gap-4 p-4 bg-gray-50 rounded-sm">
    <div className="flex-shrink-0">
      <Image
        src={item.imageUrl}
        alt={item.name}
        width={64}
        height={64}
        className="w-16 h-16 object-cover rounded-sm border"
      />
    </div>
    <div className="flex-1 min-w-0">
      <h4 className="text-sm font-medium text-gray-900 mb-1">{item.name}</h4>
      <div className="flex flex-col gap-1">
        <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2">
          <p className="text-sm">{formatRupiah(item.priceDiscounted)}</p>
          {item.discountPercentage > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 line-through">
                {formatRupiah(item.price)}
              </span>
              <span className="text-xs text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded font-medium">
                {item.discountPercentage}% OFF
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-1">
          <span className="text-sm text-gray-500">Qty: {item.quantity}</span>
          <span className="text-sm font-semibold text-gray-900">
            {formatRupiah(
              (item.discountPercentage > 0
                ? item.priceDiscounted
                : item.price) * item.quantity
            )}
          </span>
        </div>
      </div>
    </div>
  </div>
);

const renderStoreShippingNotApplicableReason = (
  reason: StoreShippingNotApplicableReason
) => {
  switch (reason) {
    case "BALI_MAX_DISTANCE":
      return "Jarak pengirimin melebihi batas, untuk toko area BALI limit jarak pengantaran adalah 50 KM";
    case "OTHER_MAX_DISTANCE":
      return "Jarak pengirimin melebihi batas, untuk toko diluar area BALI limit jarak pengantaran adalah 100 KM";
    default:
      return null;
  }
};

const CheckoutItemsStoreShipmentSection = ({
  store,
  storeShipmentMethods,
  selectedShipmentMethod,
  onShipmentChange,
  isLoadingMethods,
  error,
  refetchStoreShipmentMethods,
}: {
  store: NormalizedCheckoutStore;
  storeShipmentMethods: ShipmentMethod[] | undefined;
  selectedShipmentMethod: string;
  onShipmentChange: (storeNo: number, methodId: string) => void;
  isLoadingMethods: boolean;
  error?: Error | null;
  refetchStoreShipmentMethods: () => void;
}) => {
  const selectedMethod = storeShipmentMethods?.find(
    (method) => method.id === selectedShipmentMethod
  );

  return (
    <Card className="shadow-none p-4 md:p-6 gap-0">
      <CardHeader className="pb-4">
        <div className="flex items-start md:items-center gap-3">
          <div className="flex-1 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h4 className="text-sm md:text-base font-medium text-gray-900">
                Item dari {store.storeName}
              </h4>
              {/* {store.storeAddress && (
                <p className="text-xs md:text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Lokasi: {store.storeAddress}
                </p>
              )} */}
            </div>
            <p className="text-xs md:text-sm text-gray-500">
              {store.items.length} item{store.items.length > 1 ? "s" : ""} •{" "}
              {formatRupiah(store.totalPrice)}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          {store.items.map((item) => (
            <CheckoutItem
              key={`${item.id}-${item.storeNo}-${item.sku}`}
              item={item}
            />
          ))}
        </div>

        <Separator />

        <div>
          <h5 className="text-sm font-medium text-gray-900 mb-3">
            Metode Pengiriman untuk {store.storeName}
          </h5>
          {isLoadingMethods ? (
            <Skeleton className="h-10 w-full" />
          ) : error ? (
            <div className="p-4 border border-red-200 bg-red-50 rounded-sm">
              <div className="flex items-start gap-3">
                <div className="text-red-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h6 className="text-sm font-medium text-red-700 mb-1">
                    Gagal memuat metode pengiriman
                  </h6>
                  <p className="text-sm text-red-600 mb-3">
                    Mohon coba lagi atau pilih alamat pengiriman lain
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white hover:bg-gray-50 border-red-200 text-red-700 hover:text-red-800"
                    onClick={() => refetchStoreShipmentMethods()}
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                    Refresh Metode Pengiriman
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <Select
              value={selectedMethod?.id}
              onValueChange={(value) =>
                onShipmentChange(parseInt(store.storeNo), value)
              }
            >
              <SelectTrigger className="w-full bg-gray-50">
                <SelectValue placeholder="Pilih metode pengiriman">
                  {selectedMethod?.id && (
                    <div className="flex items-start justify-between w-full pr-2">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        {selectedMethod?.icon && (
                          <div className="flex-shrink-0 w-6 h-4 relative mt-0.5">
                            <Image
                              src={selectedMethod.icon}
                              alt={selectedMethod.logisticName}
                              fill
                              className="object-contain"
                            />
                          </div>
                        )}
                        {selectedMethod.name
                          .toLowerCase()
                          .includes("pickup") && (
                          <div className="flex-shrink-0 size-10 relative mt-0.5 bg-blue-100 rounded-full flex items-center justify-center">
                            <Store className="size-4 text-blue-500" />
                          </div>
                        )}
                        {selectedMethod.name
                          .toLowerCase()
                          .includes("kurir") && (
                          <div className="flex-shrink-0 size-10 relative mt-0.5 bg-blue-100 rounded-full flex items-center justify-center">
                            <Truck className="size-4 text-blue-500" />
                          </div>
                        )}
                        <div className="flex flex-col items-start flex-1 min-w-0 gap-2">
                          <div className="font-medium text-sm truncate">
                            {selectedMethod?.name}
                          </div>
                          <div className="text-right flex-shrink-0 flex items-center gap-1">
                            <span className="text-sm text-gray-500">
                              Ongkir:
                            </span>
                            <span className="font-semibold text-sm text-gray-900">
                              {formatRupiah(selectedMethod?.price || 0)}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            Estimasi:{" "}
                            {selectedMethod?.estimatedDays
                              ? `${selectedMethod?.estimatedDays}`
                              : "Tidak diketahui"}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="w-full max-w-[calc(100vw-24px)] sm:max-w-lg h-80">
                {storeShipmentMethods?.map((method) => (
                  <SelectItem
                    key={method.id}
                    value={method.id}
                    className="p-0 w-full"
                    disabled={!method.isApplicable}
                  >
                    <div className="flex items-start justify-between w-full p-4 gap-4">
                      <div className="flex items-start gap-3 w-full">
                        {method.icon && (
                          <div className="flex-shrink-0 w-10 h-7 relative mt-0.5">
                            <Image
                              src={method.icon}
                              alt={method.logisticName}
                              fill
                              className="object-contain"
                            />
                          </div>
                        )}
                        {method.name.toLowerCase().includes("pickup") && (
                          <div className="flex-shrink-0 size-10 relative mt-0.5 bg-blue-100 rounded-full flex items-center justify-center">
                            <Store className="size-4 text-blue-500" />
                          </div>
                        )}
                        {method.name.toLowerCase().includes("kurir") && (
                          <div className="flex-shrink-0 size-10 relative mt-0.5 bg-blue-100 rounded-full flex items-center justify-center">
                            <Truck className="size-4 text-blue-500" />
                          </div>
                        )}
                        <div className="flex flex-col items-start space-y-1">
                          {!method.isApplicable ? (
                            <Badge
                              variant="secondary"
                              className="text-xs py-0.5 px-2 flex-shrink-0 bg-gray-100 text-gray-700 mb-2"
                            >
                              Belum Bisa Dipakai
                            </Badge>
                          ) : null}
                          <div className="flex items-center gap-2 w-full">
                            <span className="font-medium text-sm truncate max-w-[250px]">
                              {method.name}
                            </span>
                            {method.isPopular && (
                              <Badge
                                variant="secondary"
                                className="text-xs py-0.5 px-2 flex-shrink-0 bg-orange-100 text-orange-700"
                              >
                                Popular
                              </Badge>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0 flex items-center gap-1">
                            <p className="text-sm text-gray-500">Ongkir: </p>
                            <div>
                              <span className="font-semibold text-sm text-gray-900 whitespace-nowrap">
                                {formatRupiah(method.price)}
                              </span>
                              {method.discountValue > 0 && (
                                <div className="text-xs text-green-600 mt-1 font-medium">
                                  Hemat {formatRupiah(method.discountValue)}
                                </div>
                              )}
                            </div>
                          </div>
                          <span className="text-xs text-gray-500 truncate w-full leading-relaxed">
                            {method.description}
                          </span>
                          <span className="text-xs text-gray-400 font-medium">
                            Estimasi:{" "}
                            {method.estimatedDays &&
                            parseInt(method.estimatedDays) > 0
                              ? `${method.estimatedDays}`
                              : "Tidak diketahui"}
                          </span>
                          {method.mustUseInsurance && (
                            <Badge className="text-xs bg-blue-50 text-blue-600 flex items-center gap-1 mt-1">
                              <Shield className="size-2 text-blue-600" />
                              Asuransi wajib
                            </Badge>
                          )}
                        </div>
                      </div>
                      {method.notApplicableReason ? (
                        <p className="max-w-[200px] text-xs text-gray-500 ml-6">
                          {renderStoreShippingNotApplicableReason(
                            method.notApplicableReason
                          )}
                        </p>
                      ) : null}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

type OrderSummaryProps = {
  isMember: boolean;
  isLoading: boolean;
  isProcessingPayment: boolean;
  checkoutSummary: CheckoutSummaryResponse;
  storeGroups: NormalizedCheckoutStore[];
  totalSelectedVouchers: number;
  handleClearVouchers: () => void;
  applicableVouchers: ApplicableVoucherList;
  handleSelectVoucherInSheet: (voucherId: number) => void;
  voucherCodeInput: string;
  setVoucherCodeInput: (voucherCode: string) => void;
  inputFeedback: { message: string; type: "success" | "error" } | null;
  isVouchersLoading: boolean;
  isSearchingVoucher: boolean;
  handleSearchVoucher: () => void;
  userPoints: number;
  pointsToRedeem: string;
  pointsRedeemToCalculate: string;
  setPointsToRedeem: (points: string) => void;
  handleProceedToPayment: () => void;
  selectedAddressId: string;
  storeShipmentSelections: StoreShipmentSelection;
  totalPrice: number;
  isMobileDrawer: boolean;
  onJoinMember: () => void;
  handleApplyVouchers: () => void;
  isVouchersRefetching: boolean;
  foundVoucher: Voucher | null;
  isDialogOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isOpen: boolean;
  totalItemsPrice: number;
  totalItemsDiscountPrice: number;
  totalItemsSelected: number;
  totalDiscountAmount: number;
  totalPointsEarned: number;
  totalCouponAmount: number;
  totalPointsAmount: number;
  totalCashbackPointsEarned: number;
  totalCashbackCouponEarned: number;
  totalRedeemablePoints: number;
  isPointsEarned: boolean;
  handleRedeemPoints: () => void;
  handleCancelRedeemPoints: () => void;
  isHasPhoneNumber: boolean;
};

const OrderSummary: React.FC<OrderSummaryProps> = ({
  isHasPhoneNumber,
  isMember,
  isLoading,
  isProcessingPayment,
  checkoutSummary,
  storeGroups,
  totalSelectedVouchers,
  handleClearVouchers,
  applicableVouchers,
  handleSelectVoucherInSheet,
  voucherCodeInput,
  setVoucherCodeInput,
  inputFeedback,
  isVouchersLoading,
  isSearchingVoucher,
  handleSearchVoucher,
  userPoints,
  pointsToRedeem,
  pointsRedeemToCalculate,
  setPointsToRedeem,
  handleProceedToPayment,
  selectedAddressId,
  storeShipmentSelections,
  totalPrice,
  isMobileDrawer = false,
  onJoinMember,
  handleApplyVouchers,
  onOpenChange,
  isOpen,
  totalItemsPrice,
  totalItemsDiscountPrice,
  totalItemsSelected,
  totalDiscountAmount,
  totalPointsEarned,
  totalCouponAmount,
  totalPointsAmount,
  totalCashbackPointsEarned,
  totalRedeemablePoints,
  isPointsEarned,
  totalCashbackCouponEarned,
  handleRedeemPoints,
  handleCancelRedeemPoints,
}) => {
  const handleRedeemAllToggle = (checked: boolean) => {
    if (checked) {
      const clampedValue = Math.min(
        Math.max(0, userPoints),
        totalRedeemablePoints
      );
      setPointsToRedeem(clampedValue.toString());
    } else {
      setPointsToRedeem("");
    }
  };

  const isRedeemingAll =
    userPoints > 0 &&
    pointsToRedeem !== "" &&
    parseInt(pointsToRedeem, 10) === totalRedeemablePoints;
  const pointsAreApplied =
    parseInt(pointsRedeemToCalculate, 10) > 0 &&
    pointsToRedeem === pointsRedeemToCalculate;

  const totalDeliveryFee = checkoutSummary?.totalShippingAllFee || 0;
  const insuranceFee = checkoutSummary?.totalShippingInsuranceFee || 0;
  const shippingVat = checkoutSummary?.totalShippingVat || 0;
  const baseDeliveryFee = checkoutSummary?.totalShippingFee || 0;

  return (
    <Card
      className={cn(
        "shadow-none",
        !isMobileDrawer
          ? "bg-white border border-gray-200 rounded-sm gap-0"
          : "h-full border-none"
      )}
    >
      <div className={cn("p-4 sm:px-5", isMobileDrawer && "pt-0")}>
        <h2 className="text-lg font-medium text-gray-900">Ringkasan Belanja</h2>
        <p className="text-sm text-gray-500 mt-1">
          {totalItemsSelected} item dipilih
        </p>
      </div>

      <div className="px-4 sm:px-5 my-4">
        <VoucherTriggerSheet
          handleClearVouchers={handleClearVouchers}
          totalSelectedVouchers={totalSelectedVouchers}
          applicableVouchers={applicableVouchers || []}
          handleSelectVoucherInSheet={handleSelectVoucherInSheet}
          voucherCodeInput={voucherCodeInput}
          setVoucherCodeInput={setVoucherCodeInput}
          inputFeedback={inputFeedback}
          handleApplyVouchers={handleApplyVouchers}
          isVouchersLoading={isVouchersLoading}
          onOpenChange={onOpenChange}
          totalItemsSelected={totalItemsSelected}
          isSearchingVoucher={isSearchingVoucher}
          handleSearchVoucher={handleSearchVoucher}
          isOpen={isOpen}
        />

        {isMember && (
          <div className="mt-8">
            <div className="flex items-center justify-between">
              <label
                htmlFor="redeem-points"
                className="flex items-center text-base font-medium text-gray-900"
              >
                <span>Tukarkan Poin</span>
              </label>
              <span className="text-sm text-gray-500 inline-flex items-center gap-1">
                Poin Anda:{" "}
                <span className="font-semibold text-white bg-sunshine-700 text-xs rounded-sm px-2 py-1 inline-flex items-center gap-1">
                  <Coins className="size-3" />
                  {userPoints.toLocaleString()}
                </span>
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Maximum point yang bisa ditukarkan:{" "}
              <span className="font-semibold text-gray-900">
                {totalRedeemablePoints.toLocaleString()}
              </span>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Dapatkan potongan harga dengan menukarkan Atria Poin Anda.
            </p>

            <div className="mt-3 flex gap-2">
              <Input
                id="redeem-points"
                type="number"
                placeholder="Contoh: 5000"
                className="flex-1 bg-gray-50"
                value={pointsToRedeem}
                onChange={(e) => {
                  const value = e.target.value;
                  const numericValue = parseInt(value, 10);

                  if (value === "") {
                    setPointsToRedeem("");
                    return;
                  }

                  if (!isNaN(numericValue)) {
                    const clampedValue = Math.min(
                      Math.max(0, numericValue),
                      totalRedeemablePoints
                    );
                    setPointsToRedeem(clampedValue.toString());
                  }
                }}
                min="0"
                max={totalRedeemablePoints}
              />
              {pointsAreApplied ? (
                <Button
                  variant="destructive"
                  onClick={handleCancelRedeemPoints}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Batalkan"
                  )}
                </Button>
              ) : (
                <Button
                  variant="default_black"
                  onClick={handleRedeemPoints}
                  disabled={
                    isLoading || pointsToRedeem === pointsRedeemToCalculate
                  }
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Terapkan"
                  )}
                </Button>
              )}
            </div>
            <div className="flex items-center space-x-2 mt-3">
              <Checkbox
                id="redeem-all-points"
                checked={isRedeemingAll}
                onCheckedChange={handleRedeemAllToggle}
                disabled={userPoints === 0}
              />
              <label
                htmlFor="redeem-all-points"
                className="text-sm font-medium leading-none text-gray-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Tukarkan semua poin
              </label>
            </div>
          </div>
        )}
      </div>

      <Separator />

      <div className=" md:py-5 space-y-4 text-sm md:text-base">
        <div className="flex justify-between font-medium px-4 pb-2 md:pb-0">
          <span>Total Harga Produk</span>
          {isLoading ? (
            <Skeleton className="h-4 w-20" />
          ) : (
            <span>{formatRupiah(totalItemsPrice)}</span>
          )}
        </div>

        <Separator />

        {totalItemsDiscountPrice > 0 && (
          <div className="flex justify-between font-medium text-sm text-gray-500 px-4">
            <span>Total Diskon Produk</span>
            {isLoading ? (
              <Skeleton className="h-4 w-20" />
            ) : (
              <span>-{formatRupiah(totalItemsDiscountPrice)}</span>
            )}
          </div>
        )}

        {totalCouponAmount > 0 && (
          <div className="flex justify-between font-medium text-sm text-gray-500 px-4">
            <span>Total Potongan Kupon</span>
            {isLoading ? (
              <Skeleton className="h-4 w-20" />
            ) : (
              <span>-{formatRupiah(totalCouponAmount)}</span>
            )}
          </div>
        )}

        {totalPointsAmount > 0 && (
          <div className="flex justify-between font-medium text-sm text-gray-500 px-4">
            <span>Total Potongan Poin</span>
            {isLoading ? (
              <Skeleton className="h-4 w-20" />
            ) : (
              <span>-{formatRupiah(totalPointsAmount)}</span>
            )}
          </div>
        )}

        {/* Point earned section */}
        <div className="px-4">
          {isLoading ? (
            <Skeleton className="h-14 w-full" />
          ) : (
            <div>
              {isMember ? (
                <div>
                  {isPointsEarned ? (
                    <div className="bg-sunshine-50 border border-sunshine-200 rounded-sm p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="bg-gradient-to-r from-sunshine-600 to-yellow-600 rounded-full p-1">
                            <Star className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-gray-700 font-medium">
                            Keuntungan yang Didapatkan
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 mt-2">
                        {totalPointsEarned > 0 && (
                          <div className="flex items-center space-x-1 text-sunshine-700 justify-between text-sm">
                            <p className="text-gray-700">Loyalty Poin</p>
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">
                                +{totalPointsEarned.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        )}
                        {totalCashbackPointsEarned > 0 && (
                          <div className="flex items-center space-x-1 text-sunshine-700 justify-between text-sm">
                            <p className="text-gray-700">Cashback Poin</p>
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">
                                +{totalCashbackPointsEarned.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        )}
                        {totalCashbackCouponEarned > 0 && (
                          <div className="flex items-center space-x-1 text-sunshine-700 justify-between text-sm">
                            <p className="text-gray-700">Cashback Kupon</p>
                            <div className="flex items-center gap-1">
                              <span className="font-semibold">
                                +{totalCashbackCouponEarned.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-sunshine-700 mt-1">
                        Dapatkan keuntungan dari total pembelian sebagai reward!
                      </p>
                    </div>
                  ) : (
                    <div className="bg-sunshine-50 border border-sunshine-200 rounded-sm p-3">
                      <p className="text-sm text-sunshine-700">
                        Point tidak bisa didapatkan ketika Voucher & Points di
                        redeem bersamaan
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-sunshine-50 border border-sunshine-200 rounded-sm p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="bg-gradient-to-r from-sunshine-600 to-yellow-600 rounded-full p-1.5">
                        <UserPlus className="size-3.5 text-white" />
                      </div>
                      <span className="font-semibold text-sm text-sunshine-900">
                        Dapatkan Keuntungan Member!
                      </span>
                    </div>
                  </div>

                  <div className="text-sm text-sunshine-800 mb-3">
                    <p>Dengan mendaftar, kamu bisa dapat:</p>
                    <div className="mt-2 space-y-1.5">
                      {totalPointsEarned > 0 && (
                        <div className="flex items-center gap-2 font-medium">
                          <Coins className="w-4 h-4 shrink-0 text-sunshine-600" />
                          <span className="font-semibold">
                            +{totalPointsEarned.toLocaleString()}
                          </span>
                          <span>Loyalty Poin</span>
                        </div>
                      )}
                      {totalCashbackPointsEarned > 0 && (
                        <div className="flex items-center gap-2 font-medium">
                          <Coins className="w-4 h-4 shrink-0 text-sunshine-600" />
                          <span className="font-semibold">
                            +{totalCashbackPointsEarned.toLocaleString()}
                          </span>
                          <span>Cashback Poin</span>
                        </div>
                      )}
                      {totalCashbackCouponEarned > 0 && (
                        <div className="flex items-center gap-2 font-medium">
                          <Ticket className="w-4 h-4 shrink-0 text-sunshine-600" />
                          <span className="font-semibold">
                            +{totalCashbackCouponEarned.toLocaleString()}
                          </span>
                          <span>Cashback Kupon</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-sunshine-800 mb-3">
                    Daftar sekarang dan dapatkan semua keuntungan dari pesanan
                    ini!
                  </p>

                  <Button
                    className="w-full bg-sunshine hover:bg-sunshine/80 text-black"
                    onClick={onJoinMember}
                  >
                    Daftar Member Sekarang
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {totalDiscountAmount > 0 && (
          <div className="px-4">
            <div className="bg-gradient-to-r from-emerald-50 to-emerald-50 border border-emerald-200 rounded-sm p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-emerald-800 font-medium text-sm">
                    Total Hemat
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  {isLoading ? (
                    <Skeleton className="h-5 w-16" />
                  ) : (
                    <span className="text-emerald-700 font-semibold text-base">
                      -{formatRupiah(totalDiscountAmount)}
                    </span>
                  )}
                </div>
              </div>
              {totalDiscountAmount > 0 && !isLoading && (
                <p className="text-xs text-emerald-600 mt-1">
                  Wah, Anda berhasil menghemat{" "}
                  {formatRupiah(totalDiscountAmount)}! 🎉
                </p>
              )}
            </div>
          </div>
        )}
        <Separator />
        <div className="px-4 space-y-1">
          <div className="flex justify-between text-sm text-gray-600">
            <span className="text-gray-600">Total Ongkos Pengiriman</span>
            {isLoading ? (
              <Skeleton className="h-4 w-20" />
            ) : (
              <span>+{formatRupiah(totalDeliveryFee)}</span>
            )}
          </div>
          <div className="ml-3 space-y-0.5">
            <div className="flex justify-between text-xs text-gray-600">
              <span className="text-gray-600">Ongkis Kirim</span>
              {isLoading ? (
                <Skeleton className="h-3 w-16" />
              ) : (
                <span>+{formatRupiah(baseDeliveryFee)}</span>
              )}
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span className="text-gray-600">Asuransi Pengiriman</span>
              {isLoading ? (
                <Skeleton className="h-3 w-16" />
              ) : (
                <span>+{formatRupiah(insuranceFee)}</span>
              )}
            </div>
            <div className="flex justify-between text-xs text-gray-600">
              <span className="text-gray-600">VAT (11%)</span>
              {isLoading ? (
                <Skeleton className="h-3 w-10" />
              ) : (
                <span>+{formatRupiah(shippingVat)}</span>
              )}
            </div>
          </div>
        </div>
        <Separator className="bg-border" />
        <div className="flex justify-between text-base font-semibold pt-2 px-4">
          <span>Total</span>
          {isLoading ? (
            <Skeleton className="h-5 w-24" />
          ) : (
            <span>{formatRupiah(totalPrice)}</span>
          )}
        </div>
      </div>
      <div className="p-4 sm:p-6 border-t border-gray-100 space-y-3">
        <Button
          onClick={handleProceedToPayment}
          disabled={
            isLoading ||
            !selectedAddressId ||
            storeGroups.some(
              (store) => !storeShipmentSelections[parseInt(store.storeNo)]
            ) ||
            isProcessingPayment ||
            !isHasPhoneNumber
          }
          className="w-full h-11 rounded-full"
          variant="default_2"
        >
          {isProcessingPayment ||
            (isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />)}
          {`Bayar Sekarang (${totalItemsSelected} item)`}
        </Button>
      </div>
    </Card>
  );
};

type MobileCheckoutDrawerProps = Omit<OrderSummaryProps, "isMobileDrawer"> & {
  isDrawerOpen: boolean;
  setIsDrawerOpen: (isOpen: boolean) => void;
};

const MobileCheckoutDrawer: React.FC<MobileCheckoutDrawerProps> = ({
  isDrawerOpen,
  setIsDrawerOpen,
  ...props
}) => {
  return (
    <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
      <div>
        {Object.values(props.storeShipmentSelections).length === 0 && (
          <div className="bg-sunshine-50 px-4 w-full py-3 text-sunshine-700 rounded-sm text-sm">
            <div>Harap memilih metode pengiriman</div>
          </div>
        )}
        <div className="p-3">
          <div className="flex justify-between items-center">
            <DrawerTrigger asChild>
              <div className="flex-grow cursor-pointer">
                <div className="flex items-center text-xs text-gray-500">
                  <span>Total ({props.totalItemsSelected || 0} item)</span>
                  <ChevronUp className="w-4 h-4 ml-1" />
                </div>
                <p className="text-base font-semibold text-gray-900">
                  {formatRupiah(props.totalPrice)}
                </p>
              </div>
            </DrawerTrigger>
            <Button
              onClick={props.handleProceedToPayment}
              disabled={
                props.isLoading ||
                !props.selectedAddressId ||
                props.storeGroups.some(
                  (store) =>
                    !props.storeShipmentSelections[parseInt(store.storeNo)]
                ) ||
                props.isProcessingPayment ||
                !props.isHasPhoneNumber
              }
              className="h-10 bg-sunshine hover:bg-sunshine/70 text-black font-medium rounded-sm px-6 flex-shrink-0"
            >
              {props.isProcessingPayment ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "Bayar"
              )}
            </Button>
          </div>
        </div>
      </div>

      <DrawerContent className="max-h-[90vh]">
        <VisuallyHidden>
          <DrawerTitle>Ringkasan Belanja</DrawerTitle>
        </VisuallyHidden>
        <div className="p-1 pt-4 overflow-y-auto">
          <OrderSummary {...props} isMobileDrawer={true} />
        </div>
      </DrawerContent>
    </Drawer>
  );
};

const NoPhoneNumberWarningBanner = () => (
  <div className="bg-white rounded-sm shadow-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 w-full relative overflow-hidden">
    <div className="w-1 h-full absolute bg-red-500 left-0 top-0"></div>
    <div className="flex items-start flex-col md:flex-row gap-2 md:gap-3">
      <Phone className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
      <div>
        <h4 className="font-semibold text-gray-800">
          Anda belum mempunyai nomor telepon
        </h4>
        <p className="text-xs text-gray-700">
          Harap lengkapi nomor telepon Anda untuk melanjutkan pembelanjaan.
        </p>
      </div>
    </div>
    <Link
      href="/user/settings"
      className="w-full md:w-auto flex items-center gap-1 md:gap-2 md:px-3 py-2 rounded-sm hover:bg-gray-50"
    >
      <p className="text-xs md:text-sm">Lengkapi Nomor Telepon</p>
      <ChevronRight className="size-3 md:size-4" />
    </Link>
  </div>
);

export default function CheckoutIndex() {
  const { data: user } = useUser();

  const isHasPhoneNumber = !!(user?.phone && user?.phone.length > 0);
  const {
    data: checkoutItems,
    isLoading: isCheckoutItemsLoading,
    error: checkoutItemsError,
    refetch: refetchCheckoutItems,
    isRefetching: isCheckoutItemsRefetching,
  } = useCheckoutItems();

  const router = useRouter();
  const tl = useTranslations();
  const {
    pointsToRedeem: persistedPoints,
    setPointsToRedeem: setPersistedPoints,
    clearPointsToRedeem: clearPersistedPoints,
  } = usePointsStore();

  const [pointsToRedeem, setPointsToRedeem] = useState(persistedPoints || "");
  // Local state for the value used in API calls, also initialized
  const [pointsRedeemToCalculate, setPointsRedeemToCalculate] = useState(
    persistedPoints || ""
  );

  const {
    selectedVoucherIds,
    addVoucher,
    removeVoucher,
    resetVouchers,
    syncVouchers,
  } = useSelectedVouchersStore();

  const [voucherSheetState, setVoucherSheetState] = useState({
    isOpen: false,
    triggeredBy: "desktop" as "desktop" | "mobile",
  });

  const handleDesktopVoucherOpen = (open: boolean) => {
    setVoucherSheetState({
      isOpen: open,
      triggeredBy: "desktop",
    });
  };

  const handleMobileVoucherOpen = (open: boolean) => {
    setVoucherSheetState({
      isOpen: open,
      triggeredBy: "mobile",
    });
  };

  const {
    data: applicableVouchers,
    isLoading: isVouchersLoading,
    isRefetching: isVouchersRefetching,
    refetch: refetchApplicableVouchers,
  } = useApplicableVouchers(
    {
      selectedVoucherIds,
    },
    {
      enabled:
        voucherSheetState.isOpen &&
        !!checkoutItems &&
        checkoutItems.totalItems > 0,
    }
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [storeShipmentSelections, setStoreShipmentSelections] =
    useState<StoreShipmentSelection>({});
  const [voucherCode, setVoucherCode] = useState("");
  const [isSearchingVoucher, setIsSearchingVoucher] = useState(false);
  const [inputFeedback] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [customerNotes, setCustomerNotes] = useState<string>("");
  const [isAddressDialogOpen, setIsAddressDialogOpen] =
    useState<boolean>(false);

  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [foundVoucher, setFoundVoucher] = useState<Voucher | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("direct");
  const [nonBankProvider, setNonBankProvider] = useState<NonBankProvider>("");
  const [selectedInstallmentId, setSelectedInstallmentId] = useState<
    number | null
  >(null);

  const { data: addresses, isLoading: addressesLoading } = useUserAddresses();

  const addAddressMutation = useAddAddress();
  const updateAddressMutation = useUpdateAddress();

  const {
    data: storeShipmentMethods,
    isLoading: storeShipmentMethodsLoading,
    error: storeShipmentMethodsError,
    refetch: refetchStoreShipmentMethods,
  } = useStoreShipmentMethods(
    {
      userAddressId: selectedAddressId,
    },
    {
      enabled:
        !!selectedAddressId &&
        !!checkoutItems &&
        checkoutItems.totalItems > 0 &&
        !!user,
    }
  );

  const selectedShipmentDetail =
    storeShipmentMethods?.find(
      (method) =>
        method.id ===
        storeShipmentSelections[
          parseInt(checkoutItems?.stores[0]?.storeNo as any) as number
        ]
    ) || null;

  const handleRedeemPoints = () => {
    if (selectedVoucherIds.length > 0) {
      toast.error("You can't redeem points and voucher at the same time");
      return;
    }

    if (user?.points && user?.points < 100000) {
      toast.error("You can't redeem points below 100,000");
      return;
    }

    setPointsRedeemToCalculate(pointsToRedeem);
    setPersistedPoints(pointsToRedeem);
  };

  const handleCancelRedeemPoints = () => {
    setPointsToRedeem("");
    setPointsRedeemToCalculate("");
    clearPersistedPoints();
  };

  const {
    data: checkoutSummary,
    isLoading: isCheckoutSummaryLoading,
    error: checkoutSummaryError,
    isRefetching: isCheckoutSummaryRefetching,
    refetch: refetchCheckoutSummary,
  } = useCheckoutSummary(
    {
      selectedVoucherIds:
        applicableVouchers?.validatedVouchers
          .filter((s) => s.mv_is_selected === true)
          .map((s) => s.mv_id) || [],
      selectedShipmentDetail: selectedShipmentDetail,
      pointsToRedeem: pointsRedeemToCalculate
        ? parseInt(pointsRedeemToCalculate, 10)
        : 0,
    },
    {
      enabled: !!checkoutItems && !!user && !!selectedAddressId,
    }
  );

  useEffect(() => {
    if (applicableVouchers?.validatedVouchers) {
      const serverValidatedSelectedIds = applicableVouchers.validatedVouchers
        .filter((voucher) => voucher.mv_is_selected)
        .map((voucher) => voucher.mv_id);
      syncVouchers(serverValidatedSelectedIds);
    }
  }, [applicableVouchers, syncVouchers]);

  const isMember = user?.isMember ?? false;
  const userPoints = user?.points ?? 0;

  const summary = checkoutSummary;
  const totalItemsPrice = checkoutSummary?.totalItemsPrice || 0;
  const totalItemsDiscountPrice = summary?.totalItemsDiscountPrice || 0;
  const totalItemsSelected = summary?.totalItemsSelected || 0;
  const totalPrice = summary?.totalPrice || 0;
  const totalDiscountAmount = summary?.totalDiscountAmount || 0;
  const totalPointsEarned = summary?.totalPointsEarned || 0;
  const totalCouponAmount = summary?.totalCouponAmount || 0;
  const totalPointsAmount = summary?.totalPointsAmount || 0;
  const totalCashbackPointsEarned = summary?.totalCashbackPointsEarned || 0;
  const totalCashbackCouponEarned = summary?.totalCashbackCouponEarned || 0;
  const isPointsEarned = summary?.isPointsEarned ?? false;
  const totalRedeemablePoints = summary?.totalRedeemablePoints || 0;

  const selectedAddress = addresses?.find(
    (addr) => addr.id.toString() === selectedAddressId
  );

  const handleAddNewAddress = (newAddress: CreateAddressPayload) => {
    addAddressMutation.mutate(newAddress, {
      onSuccess: (addedAddress) => {
        setSelectedAddressId(addedAddress.id.toString());
        setIsAddressDialogOpen(false);
      },
      onError: async (error) => {
        if (error instanceof HTTPError) {
          const res = await error.response.json();
          if (res.message && res.message.includes("maximum")) {
            toast.error("Anda telah mencapai batas maksimal alamat pengiriman");
          } else {
            toast.error("Gagal menambahkan alamat.");
          }
        }
      },
    });
  };

  const handleUpdateAddress = (address: UpdateAddressPayload) => {
    updateAddressMutation.mutate(address, {
      onSuccess: (updatedAddress) => {
        toast.success("Alamat berhasil diperbarui!");
        if (selectedAddressId === updatedAddress.id.toString()) {
          setSelectedAddressId(updatedAddress.id.toString());
        }
        setIsAddressDialogOpen(false);
      },
      onError: (error) => {
        toast.error("Gagal memperbarui alamat.");
        console.error("Update address error:", error);
      },
    });
  };

  const handleStoreShipmentChange = (storeNo: number, methodId: string) => {
    setStoreShipmentSelections((prev) => ({
      ...prev,
      [storeNo]: methodId,
    }));
  };

  const handleSelectVoucherInSheet = (voucherId: number) => {
    if (selectedVoucherIds.includes(voucherId)) {
      removeVoucher(voucherId);
    } else {
      addVoucher(voucherId);
    }
  };

  const handleSearchVoucher = async () => {
    try {
      if (!voucherCode.trim()) {
        toast.error(tl("Pages.vouchers.enterVoucherCode"));
        return;
      }
      setIsSearchingVoucher(true);
      const voucher = await getVoucherByCode(voucherCode);
      if (voucher) {
        setFoundVoucher(voucher);
        setIsDialogOpen(true);
      } else {
        toast.error(tl("Pages.vouchers.voucherNotFound"));
      }
    } catch {
      toast.error(tl("Pages.vouchers.voucherNotFound"));
    } finally {
      setIsSearchingVoucher(false);
    }
  };

  const handleApplyVouchers = async () => {
    await refetchCheckoutSummary();
    await refetchApplicableVouchers();
  };

  const handleClearVouchers = async () => {
    resetVouchers();
  };

  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddressId) {
      const defaultAddress =
        addresses?.find((addr) => addr.isSelected) ||
        addresses?.find((addr) => addr.isPrimary) ||
        addresses?.[0];
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id.toString());
      }
    }
  }, [addresses, selectedAddressId]);

  const handleProceedToPayment = () => {
    if (!selectedAddressId) {
      toast.error("Mohon pilih alamat pengiriman");
      return;
    }
    const missingShipments = checkoutItems?.stores.some(
      (store) => !storeShipmentSelections[parseInt(store.storeNo)]
    );

    if (missingShipments) {
      toast.error("Pilih metode pengiriman untuk semua toko");
      return;
    }

    setIsConfirmingPayment(true);
  };

  const executePaymentProcess = async () => {
    if (!selectedAddressId) {
      toast.error("Mohon pilih alamat pengiriman");
      return;
    }
    if (!selectedShipmentDetail) {
      toast.error("Mohon pilih metode pengiriman");
      return;
    }

    let paymentTypePayload: string;
    const paymentDetails: { installmentId?: number } = {};

    switch (paymentMethod) {
      case "direct":
        paymentTypePayload = "DIRECT";
        break;
      case "bank-installment":
        if (!selectedInstallmentId) {
          toast.error("Mohon pilih opsi cicilan bank terlebih dahulu.");
          return;
        }
        paymentTypePayload = "BANK_INSTALLMENT";
        paymentDetails.installmentId = selectedInstallmentId;
        break;
      case "non-bank-installment":
        if (!nonBankProvider) {
          toast.error("Mohon pilih penyedia cicilan non-bank.");
          return;
        }
        paymentTypePayload = nonBankProvider.toUpperCase();
        break;
      default:
        toast.error("Metode pembayaran tidak valid.");
        return;
    }

    try {
      setIsProcessingPayment(true);

      const res = (await atriaApiClient.web
        .post("checkout/payment", {
          timeout: 90000,
          json: {
            userAddressId: selectedAddressId,
            pointsToRedeem: parseInt(pointsRedeemToCalculate ?? "0") || 0,
            voucherIds: selectedVoucherIds,
            customerNotes,
            shipmentDetails: selectedShipmentDetail,
            paymentType: paymentTypePayload,
            paymentDetails,
          },
        })
        .json()) as {
        data: {
          orderId: string;
          paymentUrl: string;
          paymentType: string;
          expiry: string;
        };
      };

      if (!res.data) {
        throw new Error("Payment request failed");
      }

      clearPersistedPoints();

      startTransition(() => {
        router.push(`/checkout/payment?order_id=${res.data.orderId}`);
      });
      resetVouchers();
    } catch (error: any) {
      const errorData = await error.response?.json();
      toast.error(
        errorData?.message || "Gagal memproses pembayaran. Silakan coba lagi."
      );
    } finally {
      setIsProcessingPayment(false);
      setIsConfirmingPayment(false);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setFoundVoucher(null);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      refetchCheckoutItems();
    }, 250);
    return () => {
      clearTimeout(timeout);
    };
  }, [refetchCheckoutItems]);

  const isLoading =
    isCheckoutSummaryLoading ||
    isCheckoutItemsLoading ||
    isCheckoutSummaryRefetching ||
    isCheckoutItemsRefetching;

  const summaryProps: Omit<
    OrderSummaryProps,
    "isMobileDrawer" | "isOpen" | "onOpenChange"
  > = {
    isHasPhoneNumber,
    isMember,
    isLoading,
    isProcessingPayment,
    checkoutSummary: checkoutSummary as CheckoutSummaryResponse,
    storeGroups: checkoutItems?.stores || [],
    totalSelectedVouchers: selectedVoucherIds.length,
    handleClearVouchers,
    applicableVouchers: applicableVouchers?.validatedVouchers || [],
    handleSelectVoucherInSheet,
    voucherCodeInput: voucherCode,
    setVoucherCodeInput: setVoucherCode,
    inputFeedback,
    isVouchersLoading: isVouchersLoading || isVouchersRefetching,
    isSearchingVoucher,
    handleSearchVoucher,
    userPoints,
    pointsToRedeem,
    pointsRedeemToCalculate,
    setPointsToRedeem,
    handleProceedToPayment,
    selectedAddressId,
    storeShipmentSelections,
    onJoinMember: () => router.push("/membership/register"),
    handleApplyVouchers,
    isVouchersRefetching,
    foundVoucher,
    isDialogOpen,
    totalItemsPrice,
    totalItemsDiscountPrice,
    totalItemsSelected,
    totalPrice,
    totalDiscountAmount,
    totalPointsEarned,
    totalCouponAmount,
    totalPointsAmount,
    totalCashbackPointsEarned,
    totalCashbackCouponEarned,
    isPointsEarned,
    totalRedeemablePoints,
    handleRedeemPoints,
    handleCancelRedeemPoints,
  };

  const getPaymentDisplayDetails = () => {
    const methodInfo = paymentOptionsInfo[paymentMethod];
    if (paymentMethod === "bank-installment" && selectedInstallmentId) {
      const installmentOptions: any = [];
      const selectedOption = installmentOptions.find(
        (opt: any) => opt.mbi_id === selectedInstallmentId
      );
      return {
        label: selectedOption
          ? `${selectedOption.mbi_name} - ${selectedOption.mbi_total_tenure} Bulan`
          : "Cicilan Bank",
        description: selectedOption
          ? `Cicilan ${formatRupiah(
              selectedOption.mbi_estimated_montly_rate
            )}/bulan`
          : "Pilih opsi cicilan Anda",
      };
    }
    if (
      paymentMethod === "non-bank-installment" &&
      nonBankProvider &&
      methodInfo.providers
    ) {
      return {
        label: `${methodInfo.label}: ${methodInfo.providers[nonBankProvider].label}`,
        description: `Cicilan melalui ${methodInfo.providers[nonBankProvider].label}.`,
      };
    }
    return {
      label: methodInfo.label,
      description: methodInfo.description,
    };
  };

  const paymentDisplayDetails = getPaymentDisplayDetails();

  const shippingDisplayDetails = {
    address: selectedAddress
      ? `${selectedAddress.name} (${selectedAddress.phone}) - ${selectedAddress.address}, ${selectedAddress.city}, ${selectedAddress.province}`
      : "Alamat belum dipilih",
    method: selectedShipmentDetail
      ? `${selectedShipmentDetail.name}`
      : "Metode pengiriman belum dipilih",
  };

  if (isCheckoutItemsLoading) return <CheckoutSkeleton />;

  if (
    !isCheckoutItemsLoading &&
    (checkoutItemsError || !checkoutItems || checkoutItems.stores.length === 0)
  ) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-6 min-h-[70vh]">
        <ShoppingCart className="w-20 h-20 text-gray-300 mb-4" />
        <h2 className="text-lg md:text-xl font-semibold text-gray-800">
          Gagal Memuat Data Checkout
        </h2>
        <p className="text-gray-500 mt-2 mb-6 max-w-sm text-sm md:text-base">
          Terdapat masalah saat memuat data checkout Anda. Hal ini bisa terjadi
          jika sesi Anda berakhir atau tidak ada item yang dipilih untuk
          checkout.
        </p>
        <div className="flex gap-4">
          <Button
            onClick={() => refetchCheckoutItems()}
            variant="outline"
            disabled={isCheckoutItemsLoading}
            className="text-sm"
          >
            {isCheckoutItemsLoading && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            Coba Lagi
          </Button>
          <Button
            onClick={() => router.push("/cart")}
            className="bg-sunshine hover:bg-sunshine/80 text-black text-sm"
          >
            Kembali ke Keranjang
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-8 min-h-screen">
      <div className="mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2">
          {tl("Pages.checkout.title")}
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          {tl("Pages.checkout.subtitle")}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:gap-8">
        <div className="flex-1 space-y-6 pb-28 lg:pb-0">
          {checkoutSummaryError && (
            <div className="mt-4 p-3 bg-red-500 text-white  rounded-sm text-sm flex items-center justify-between">
              <p>Gagal memuat ringkasan belanja. Silakan coba lagi.</p>
              <Button
                variant="blank"
                onClick={() => refetchCheckoutSummary()}
                className="bg-white text-red-500 rounded-sm text-sm"
              >
                Coba Lagi
              </Button>
            </div>
          )}
          {!isHasPhoneNumber && <NoPhoneNumberWarningBanner />}
          {addressesLoading ? (
            <AddressSectionSkeleton />
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <h3 className="md:text-lg font-medium text-gray-900">
                  Alamat Pengiriman
                </h3>
                <Button
                  variant="blank"
                  size="sm"
                  onClick={() => setIsAddressDialogOpen(true)}
                  className="text-sm"
                >
                  <Pencil className="w-4 h-4" />
                  Ubah Alamat
                </Button>
              </div>
              {selectedAddress ? (
                <div className="p-4 border rounded-sm bg-white relative">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-sm md:text-base font-medium text-gray-900">
                          {selectedAddress.name}
                        </h4>
                        {selectedAddress.isPrimary && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="text-xs md:text-sm text-gray-600 mb-1">
                        {selectedAddress.phone}
                      </p>
                      <p className="text-xs md:text-sm text-gray-700 mb-1">
                        {selectedAddress.address}
                      </p>
                      <p className="text-xs md:text-sm text-gray-600">
                        {selectedAddress.city}, {selectedAddress.province}{" "}
                        {selectedAddress.postalCode}
                      </p>
                    </div>
                  </div>
                  <Badge className="absolute top-0 right-4 text-xs rounded-b-md rounded-t-none bg-black text-white">
                    Dipakai
                  </Badge>
                </div>
              ) : (
                <div className="p-4 border rounded-sm bg-white relative text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    Belum ada alamat pengiriman yang dipilih.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setIsAddressDialogOpen(true)}
                  >
                    Pilih atau Tambah Alamat
                  </Button>
                </div>
              )}
            </>
          )}

          <div className="space-y-6">
            <h3 className="md:text-lg font-medium text-gray-900">
              Items dan Pengiriman per Toko
            </h3>
            {checkoutItems?.stores.map((store) => (
              <CheckoutItemsStoreShipmentSection
                key={store.storeNo}
                store={store}
                storeShipmentMethods={storeShipmentMethods}
                selectedShipmentMethod={
                  storeShipmentSelections[parseInt(store.storeNo)] || ""
                }
                onShipmentChange={handleStoreShipmentChange}
                isLoadingMethods={storeShipmentMethodsLoading}
                error={storeShipmentMethodsError}
                refetchStoreShipmentMethods={refetchStoreShipmentMethods}
              />
            ))}
          </div>

          <h3 className="md:text-lg font-medium text-gray-900 mb-4">
            Metode Pembayaran
          </h3>
          <div className="flex">
            <PaymentMethodCard
              selectedMethod={paymentMethod}
              onMethodChange={setPaymentMethod}
              selectedProvider={nonBankProvider}
              onProviderChange={setNonBankProvider}
              totalPrice={totalPrice}
              selectedInstallmentId={selectedInstallmentId}
              onInstallmentChange={setSelectedInstallmentId}
            />
          </div>

          <h3 className="md:text-lg font-medium text-gray-900 mb-4">
            Catatan Pesanan (Opsional)
          </h3>
          <Card className="shadow-none">
            <CardContent className="p-4 md:p-6">
              <Textarea
                placeholder="Tambahkan catatan khusus untuk pesanan Anda..."
                value={customerNotes}
                className="resize-none h-32 text-sm md:text-base bg-gray-50"
                onChange={(e) => setCustomerNotes(e.target.value)}
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-4">
                {customerNotes.length}/500 karakter
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="hidden lg:block w-full lg:w-96 lg:flex-shrink-0 space-y-6">
          {isLoading ? (
            <OrderSummarySkeleton />
          ) : (
            <>
              <OrderSummary
                {...summaryProps}
                isMobileDrawer={false}
                onOpenChange={handleDesktopVoucherOpen}
                isOpen={
                  voucherSheetState.isOpen &&
                  voucherSheetState.triggeredBy === "desktop"
                }
              />
            </>
          )}
        </div>
      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm z-50 border-t">
        {isLoading && !checkoutSummary ? (
          <div className="p-4">
            <Skeleton className="h-16 w-full" />
          </div>
        ) : (
          <MobileCheckoutDrawer
            isDrawerOpen={isMobileSummaryOpen}
            setIsDrawerOpen={setIsMobileSummaryOpen}
            {...summaryProps}
            onOpenChange={handleMobileVoucherOpen}
            isOpen={
              voucherSheetState.isOpen &&
              voucherSheetState.triggeredBy === "mobile"
            }
          />
        )}
      </div>

      <AddressSelectionDialog
        isOpen={isAddressDialogOpen}
        onClose={() => setIsAddressDialogOpen(false)}
        addresses={addresses || []}
        selectedAddressId={selectedAddressId}
        onSelectAddress={(id) => {
          setSelectedAddressId(id);
          setIsAddressDialogOpen(false);
        }}
        onAddAddress={handleAddNewAddress}
        onUpdateAddress={handleUpdateAddress}
      />

      <PaymentConfirmationDialog
        isOpen={isConfirmingPayment}
        onClose={() => setIsConfirmingPayment(false)}
        onConfirm={executePaymentProcess}
        totalAmount={totalPrice}
        isLoading={isProcessingPayment}
        paymentDetails={paymentDisplayDetails}
        shippingDetails={shippingDisplayDetails}
      />

      <VoucherClaimDialog
        voucher={foundVoucher}
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
      />
    </div>
  );
}
