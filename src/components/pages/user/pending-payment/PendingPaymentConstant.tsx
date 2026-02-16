"use client";
import { PendingPayment } from "@/lib/api/user/pending-payment/pending-payment-schema";
import { useTranslations } from "next-intl";
import { Clock, Copy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/utils/currency";
import Image from "next/image";
import { WHATSAPP_NUMBER } from "@/config";
import { generateCloudfrontUrl } from "@/utils/url";

// ==================== CONSTANTS ====================
const PAYMENT_EXPIRY_HOURS = 24;

// ==================== TYPES ====================
export type PaymentStatus = "pending" | "paid" | "expired" | "all";

export interface PaymentCounts {
  all: number;
  pending: number;
  paid: number;
  expired: number;
}

export interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

const CountdownTimer = ({ expiryDate }: { expiryDate: string }) => {
  const t = useTranslations();
  const [timeLeft, setTimeLeft] = useState(() =>
    PaymentUtils.calculateTimeLeft(expiryDate)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = PaymentUtils.calculateTimeLeft(expiryDate);
      setTimeLeft(newTimeLeft);

      // Stop timer if expired
      if (
        newTimeLeft.hours === 0 &&
        newTimeLeft.minutes === 0 &&
        newTimeLeft.seconds === 0
      ) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiryDate]);

  const isExpired =
    timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0;

  const timerComponents = useMemo(() => {
    if (isExpired) return null;

    return Object.entries(timeLeft).map(([interval, value]) => (
      <span key={interval} className="font-mono text-red-600">
        {String(value).padStart(2, "0")}
        {interval !== "seconds" ? ":" : ""}
      </span>
    ));
  }, [timeLeft, isExpired]);

  return (
    <div className="flex items-center gap-2 text-sm">
      <Clock className="h-4 w-4 text-red-500" />
      <span className="text-gray-600">
        {t("Pages.pendingPayment.timeRemaining")}:
      </span>
      <div className="font-semibold">
        {timerComponents || <span>{t("Pages.pendingPayment.expired")}</span>}
      </div>
    </div>
  );
};

const PaymentStatusBadge = ({ payment }: { payment: PendingPayment }) => {
  const t = useTranslations();
  const status = PaymentUtils.getPaymentStatus(payment);

  const variants = {
    expired: "destructive",
    pending: "secondary",
    paid: "default",
  } as const;

  const labels = {
    expired: t("Pages.pendingPayment.status.expired"),
    pending: t("Pages.pendingPayment.status.pending"),
    paid: t("Pages.pendingPayment.status.adminConfirming"),
  };

  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
};

const PaymentCard = ({ payment }: { payment: PendingPayment }) => {
  const t = useTranslations();
  const [_, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(t("Pages.pendingPayment.copied"));
    setTimeout(() => setCopied(false), 2000);
  };

  const isPending = PaymentUtils.isPending(payment);

  return (
    <Card className="shadow-none border-gray-200">
      <CardHeader className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-start md:items-center gap-4 w-full justify-between">
            {/* <Image
              src={PaymentUtils.getPaymentIcon(payment.shipperName)}
              alt={payment.shipperName}
              width={40}
              height={40}
              className="object-contain"
            /> */}
            <div className="flex flex-col md:flex-row md:items-center gap-2">
              <div>
                <p className="font-semibold text-gray-800">
                  {payment.storeName} - {payment.shipperName}
                </p>
                <p className="text-sm text-gray-500">
                  {t("Pages.pendingPayment.orderId")}: {payment.invoiceId}
                </p>
              </div>
            </div>
            <PaymentStatusBadge payment={payment} />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-sm text-gray-600">
              {t("Pages.pendingPayment.totalAmount")}
            </p>
            <p className="text-lg md:text-2xl font-semibold text-gray-900">
              {formatRupiah(payment.totalPrice)}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">
              {t("Pages.pendingPayment.paymentId")}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm md:text-base tracking-wider p-2 bg-gray-100 rounded-sm">
                {payment.invoiceId}
              </span>
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleCopy(payment.invoiceId)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {isPending && (
          <div className="mt-4">
            <CountdownTimer
              expiryDate={PaymentUtils.getExpiryDate(payment.createdDate)}
            />
          </div>
        )}
      </CardContent>

      <div className="p-4 border-t border-gray-200 flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Pay Now Button - Only for pending payments */}
          {isPending && (
            <Button
              variant="default_2"
              className="flex-1 h-11"
              onClick={() => window.open(payment.paymentLink, "_blank")}
            >
              {t("Pages.pendingPayment.payNow")}
            </Button>
          )}

          {/* WhatsApp Contact Button - Always available */}
          <Button
            variant="blank"
            className="flex items-center gap-2 flex-1 h-11 bg-emerald-50 text-emerald-500 hover:bg-emerald-100"
            onClick={() => {
              const message = `Halo Atria, saya ingin bertanya tentang pembayaran dengan ID: ${payment.id}`;
              window.open(
                `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  message
                )}`,
                "_blank"
              );
            }}
          >
            <Image
              src={generateCloudfrontUrl("/web-assets/images/wa-logo-tiny.png")}
              alt="WhatsApp"
              width={20}
              height={20}
              className="object-contain border rounded-full"
            />
            {t("Pages.pendingPayment.contactAdmin")}
          </Button>
        </div>

        {/* Payment Detail Button - Only for pending payments */}
        {isPending && (
          <Button
            variant="outline"
            className="flex-1 h-11"
            onClick={() =>
              window.open(
                `/checkout/payment?order_id=${payment.invoiceId}`,
                "_blank"
              )
            }
          >
            {t("Pages.pendingPayment.seeDetail")}
          </Button>
        )}

        {/* Different kind of seeDetail button, appear only if payment is not in pending state */}
        {!isPending && (
          <Button
            variant="outline"
            className="flex-1 h-11"
            onClick={() =>
              window.open(
                `/user/order/detail?orderId=${payment.invoiceId}&type=1`,
                "_blank"
              )
            }
          >
            {t("Pages.pendingPayment.seeDetail")}
          </Button>
        )}
      </div>
    </Card>
  );
};

const FilterButtons = ({
  filter,
  setFilter,
  counts,
}: {
  filter: PaymentStatus;
  setFilter: (filter: PaymentStatus) => void;
  counts: PaymentCounts;
}) => {
  const t = useTranslations();
  const buttons = [
    {
      key: "all" as const,
      label: t("Pages.pendingPayment.filters.all"),
      count: counts.all,
    },
    {
      key: "pending" as const,
      label: t("Pages.pendingPayment.filters.pending"),
      count: counts.pending,
    },
    {
      key: "paid" as const,
      label: t("Pages.pendingPayment.filters.paid"),
      count: counts.paid,
    },
    {
      key: "expired" as const,
      label: t("Pages.pendingPayment.filters.expired"),
      count: counts.expired,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 items-center gap-2 w-full sm:w-auto">
      {buttons.map(({ key, label, count }) => (
        <Button
          key={key}
          variant={filter === key ? "default_black" : "outline"}
          onClick={() => setFilter(key)}
          className="flex-1 sm:flex-initial text-xs md:text-sm"
        >
          {label} ({count})
        </Button>
      ))}
    </div>
  );
};

// ==================== UTILITY FUNCTIONS ====================
const PaymentUtils = {
  getExpiryDate: (createdDate: string): string => {
    const expiryTime =
      +new Date(createdDate) + PAYMENT_EXPIRY_HOURS * 60 * 60 * 1000;
    return new Date(expiryTime).toISOString();
  },

  isExpired: (createdDate: string): boolean => {
    const expiryDate = PaymentUtils.getExpiryDate(createdDate);
    return +new Date(expiryDate) <= +new Date();
  },

  isPending: (payment: PendingPayment): boolean => {
    return !PaymentUtils.isExpired(payment.createdDate) && payment.status === 0;
  },

  isPaid: (payment: PendingPayment): boolean => {
    return payment.status === 1;
  },

  getPaymentStatus: (
    payment: PendingPayment
  ): "expired" | "pending" | "paid" => {
    if (PaymentUtils.isPaid(payment)) return "paid";
    if (PaymentUtils.isExpired(payment.createdDate)) return "expired";
    return "pending";
  },

  calculateTimeLeft: (expiryDate: string): TimeLeft => {
    const difference = +new Date(expiryDate) - +new Date();

    if (difference <= 0) {
      return { hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  },

  getPaymentIcon: (provider: string): string => {
    const lowerProvider = provider.toLowerCase();
    if (lowerProvider.includes("bca")) {
      return generateCloudfrontUrl("/web-assets/images/payments/bca.webp");
    }
    if (lowerProvider.includes("indomaret")) {
      return generateCloudfrontUrl("/web-assets/images/payments/indomaret.png");
    }
    return generateCloudfrontUrl("/web-assets/images/payments/qris.png");
  },

  searchInPayment: (payment: PendingPayment, searchQuery: string): boolean => {
    const searchLower = searchQuery.toLowerCase().trim();
    if (!searchLower) return true;

    // Helper function to safely check if a value contains the search term
    const contains = (value: any): boolean => {
      if (value === null || value === undefined) return false;
      return value.toString().toLowerCase().includes(searchLower);
    };

    return (
      // Payment identifiers
      contains(payment.id) ||
      contains(payment.invoiceId) ||
      // Store and shipping info
      contains(payment.storeName) ||
      // Receiver information
      contains(payment.receiverInfo?.name) ||
      contains(payment.receiverInfo?.phone) ||
      // Sender information
      contains(payment.senderInfo?.name) ||
      contains(payment.senderInfo?.phone) ||
      // Product information
      payment.productList?.some((product) => contains(product.name))
    );
  },

  filterByStatus: (
    payments: PendingPayment[],
    status: PaymentStatus
  ): PendingPayment[] => {
    if (status === "all") return payments;

    return payments.filter((payment) => {
      switch (status) {
        case "pending":
          return PaymentUtils.isPending(payment);
        case "paid":
          return PaymentUtils.isPaid(payment);
        case "expired":
          return PaymentUtils.isExpired(payment.createdDate);
        default:
          return false;
      }
    });
  },

  calculateCounts: (payments: PendingPayment[]): PaymentCounts => {
    return payments.reduce(
      (counts, payment) => {
        counts.all++;

        if (PaymentUtils.isPaid(payment)) {
          counts.paid++;
        } else if (PaymentUtils.isPending(payment)) {
          counts.pending++;
        } else if (PaymentUtils.isExpired(payment.createdDate)) {
          counts.expired++;
        }

        return counts;
      },
      { all: 0, pending: 0, paid: 0, expired: 0 }
    );
  },

  getSearchableFields: (t: any): string[] => {
    return [
      t("Pages.pendingPayment.searchFields.paymentId"),
      t("Pages.pendingPayment.searchFields.invoiceId"),
      t("Pages.pendingPayment.searchFields.storeName"),
      t("Pages.pendingPayment.searchFields.receiverName"),
      t("Pages.pendingPayment.searchFields.receiverPhone"),
      t("Pages.pendingPayment.searchFields.totalAmount"),
      t("Pages.pendingPayment.searchFields.productName"),
    ];
  },
};

export {
  PaymentUtils,
  PaymentCard,
  FilterButtons,
  PaymentStatusBadge,
  CountdownTimer,
};
