"use client";
import { Button } from "@/components/ui/button";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { useTranslations } from "next-intl";
import { useMutation, useQuery } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { startTransition, useState } from "react";
import { toast } from "sonner";
import {
  CreditCard,
  CheckCircle,
  Star,
  Gift,
  Briefcase,
  ClipboardList,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function MembershipRegisterPayment() {
  const t = useTranslations();

  const { data: paymentStatus, isLoading: isPaymentStatusLoading } = useQuery({
    queryKey: ["membership-payment-status"],
    queryFn: async () => {
      const response = (await atriaApiClient.web
        .get("user/membership/pay/status")
        .json()) as {
        data: {
          status: string;
          invoiceId: string;
          paymentUrl: string;
        };
      };
      return response.data;
    },
    refetchOnWindowFocus: true,
    refetchInterval: 10000,
  });

  const { mutate: handlePay, isPending } = useMutation({
    mutationFn: async () => {
      const response = await atriaApiClient.web.post("user/membership/pay");
      return response.json() as Promise<{
        data: {
          paymentUrl: string;
          invoiceId: string;
        };
      }>;
    },
    onSuccess: (data) => {
      startTransition(() => {
        window.open(data.data.paymentUrl, "_blank");
      });
    },
    onError: async (error) => {
      console.error(error);
      if (error instanceof HTTPError) {
        const errorMsg = ((await error.response.json()) as any)
          .message as string;
        if (errorMsg.toLowerCase().includes("pending")) {
          toast.error(t("Pages.membershipRegisterPayment.pending"));
        }
      } else {
        toast.error(t("Pages.membershipRegisterPayment.error"));
      }
    },
  });

  const [redirectCountdown] = useState(5);

  const isLoading = isPaymentStatusLoading || isPending;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 py-12 md:py-24">
        <div className="container mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4">
          <div className="w-full overflow-hidden rounded-sm border border-slate-200/60 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-10 text-center">
              <Skeleton className="mx-auto mb-4 h-16 w-16 rounded-full bg-white/20" />
              <Skeleton className="mx-auto h-8 w-1/2 rounded-sm bg-white/20" />
              <Skeleton className="mx-auto mt-3 h-4 w-3/4 rounded-sm bg-white/20" />
            </div>
            <div className="px-8 pb-5 pt-8">
              <div className="mb-8 space-y-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-1/2 rounded-sm" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-1/2 rounded-sm" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-5 rounded-full" />
                  <Skeleton className="h-4 w-1/2 rounded-sm" />
                </div>
              </div>
              <div className="space-y-4">
                <Skeleton className="h-14 w-full rounded-sm" />
                <Skeleton className="mx-auto h-3 w-1/3 rounded-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (paymentStatus?.status === "PENDING") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 py-12 md:py-24">
        <div className="container mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4">
          <div className="w-full overflow-hidden rounded-sm border border-slate-200/60 bg-white text-center">
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-10">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
                <ClipboardList className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold text-white">
                {t("Pages.membershipRegisterPayment.pendingPaymentTitle")}
              </h1>
              <p className="mt-3 text-gray-300">
                {t("Pages.membershipRegisterPayment.pendingPaymentDescription")}
              </p>
            </div>
            <div className="px-8 pb-8 pt-8">
              <div className="flex flex-col items-center justify-center space-y-4">
                <p className="text-sm text-gray-600">
                  {t("Pages.membershipRegisterPayment.invoiceId")}:{" "}
                  <span className="font-medium text-gray-900">
                    {paymentStatus.invoiceId}
                  </span>
                </p>
                {/* TAMBAHAN: Kotak Peringatan */}
                <div className="w-full max-w-xs rounded-sm border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
                  <div className="flex items-center">
                    <p>
                      Pembayaran harus dilakukan dalam 24 jam, jika tidak maka
                      akan dibatalkan.
                    </p>
                  </div>
                </div>
                {/* AKHIR TAMBAHAN */}
                <Button
                  variant="default_black"
                  className="group relative h-12 w-full max-w-xs rounded-full"
                  onClick={() => {
                    window.open(paymentStatus.paymentUrl, "_blank");
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-semibold">
                      {t("Pages.membershipRegisterPayment.payNowButton")}
                    </span>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (paymentStatus?.status === "PAID") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 py-12 md:py-24">
        <div className="container mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4">
          <div className="w-full overflow-hidden rounded-sm border border-slate-200/60 bg-white text-center">
            <div className="px-8 py-10 bg-gradient-to-r from-gray-900 to-gray-800">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <h1 className="text-3xl font-semibold text-white">
                {t("Pages.membershipRegisterPayment.paymentCompletedTitle")}
              </h1>
              <p className="mt-3 text-gray-300">
                {t(
                  "Pages.membershipRegisterPayment.paymentCompletedDescription"
                )}
              </p>
              <p className="mt-4 text-sm text-gray-300">
                {t("Pages.membershipRegisterPayment.redirectingIn")}{" "}
                {redirectCountdown}{" "}
                {t("Pages.membershipRegisterPayment.seconds")}
              </p>
            </div>
            <div className="border-t border-gray-200 bg-white px-8 pb-8 pt-6">
              <div className="flex flex-col items-center justify-center space-y-6">
                <p className="text-sm text-gray-600">
                  {t("Pages.membershipRegisterPayment.invoiceId")}:{" "}
                  <span className="font-medium text-gray-900">
                    {paymentStatus.invoiceId}
                  </span>
                </p>
                <Button
                  variant="default_black"
                  className="group relative h-12 w-full max-w-xs rounded-full"
                  onClick={() => {
                    window.location.href = "/membership";
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-semibold">
                      {t("Pages.membershipRegisterPayment.goToDashboardButton")}
                    </span>
                  </div>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/50 py-12 md:py-24">
      <div className="container mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4">
        <div className="w-full overflow-hidden rounded-sm border border-slate-200/60 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-10 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm">
              <CreditCard className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold text-white">
              {t("Pages.membershipRegisterPayment.title")}
            </h1>
            <p className="mt-3 text-gray-300 text-sm md:text-base">
              {t("Pages.membershipRegisterPayment.description")}
            </p>
          </div>
          <div className="px-8 pb-5 pt-8">
            <div className="mb-8 space-y-4">
              <div className="flex items-center gap-3 text-gray-700">
                <Star className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium">
                  {t("Pages.membershipRegisterPayment.earnPoints")}{" "}
                </span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <Gift className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium">
                  {t("Pages.membershipRegisterPayment.exclusivePromos")}{" "}
                </span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <Briefcase className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium">
                  {t("Pages.membershipRegisterPayment.resellerOpportunity")}{" "}
                </span>
              </div>
            </div>
            <div className="space-y-4">
              <Button
                variant="default_black"
                className="group relative h-14 w-full overflow-hidden rounded-full"
                onClick={() => handlePay()}
                disabled={isPending || isLoading}
              >
                <div className="flex items-center justify-center gap-2">
                  {isPending || isLoading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <CreditCard className="h-5 w-5" />
                  )}
                  <span className="font-semibold">
                    {isPending || isLoading
                      ? t("Pages.membershipRegisterPayment.processing")
                      : t("Pages.membershipRegisterPayment.payButton")}
                  </span>
                </div>
              </Button>
              <p className="text-center text-xs text-gray-500">
                {t("Pages.membershipRegisterPayment.redirectingNotice")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
