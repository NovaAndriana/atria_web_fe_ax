"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Search, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { usePendingPayments } from "@/lib/api/user/pending-payment/pending-payment-hooks";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FilterButtons,
  PaymentCard,
  PaymentStatus,
  PaymentUtils,
} from "./PendingPaymentConstant";

// ==================== MAIN COMPONENT ====================
export default function PendingPaymentIndex() {
  const t = useTranslations();
  const [filter, setFilter] = useState<PaymentStatus>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: pendingPayments, isLoading } = usePendingPayments();

  const filterCounts = useMemo(() => {
    if (!pendingPayments) return { all: 0, pending: 0, expired: 0, paid: 0 };
    return PaymentUtils.calculateCounts(pendingPayments);
  }, [pendingPayments]);

  const filteredPayments = useMemo(() => {
    if (!pendingPayments) return [];

    let filtered = PaymentUtils.filterByStatus(pendingPayments, filter);

    if (searchQuery.trim()) {
      filtered = filtered.filter((payment) =>
        PaymentUtils.searchInPayment(payment, searchQuery.trim())
      );
    }

    return filtered;
  }, [pendingPayments, filter, searchQuery]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-16 w-full" />
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="md:text-2xl text-lg font-semibold md:font-semibold flex items-center gap-2">
          {t("Pages.pendingPayment.title")}
        </h1>
        <p className="md:text-sm text-xs text-gray-600">
          {t("Pages.pendingPayment.subtitle")}
        </p>
      </div>

      {/* Search and Filter Controls */}
      <Card className="shadow-none border-gray-200 p-4">
        <CardContent className="p-0">
          <div className="flex flex-col gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t("Pages.pendingPayment.searchPlaceholder")}
                className="pl-10 text-sm md:text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <FilterButtons
              filter={filter}
              setFilter={setFilter}
              counts={filterCounts}
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Cards */}
      {filteredPayments.length > 0 ? (
        <div className="space-y-4">
          {filteredPayments.map((payment) => (
            <PaymentCard key={payment.id} payment={payment} />
          ))}
        </div>
      ) : (
        <Card className="shadow-none border-gray-200 p-12 text-center">
          <CardContent className="p-0">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchQuery
                ? t("Pages.pendingPayment.noMatchingPayments")
                : t("Pages.pendingPayment.noPaymentsTitle")}
            </h3>
            <p className="text-gray-600 mb-3">
              {searchQuery
                ? t("Pages.pendingPayment.noMatchingDescription", {
                    query: searchQuery,
                  })
                : t("Pages.pendingPayment.noPaymentsDescription")}
            </p>
            {searchQuery && (
              <div className="text-sm text-gray-500">
                <p className="mb-2">{t("Pages.pendingPayment.searchHint")}</p>
                <div className="flex flex-wrap gap-1 justify-center">
                  {PaymentUtils.getSearchableFields(t).map((field, index) => (
                    <span
                      key={field}
                      className="bg-gray-100 px-2 py-1 rounded text-xs"
                    >
                      {field}
                      {index < PaymentUtils.getSearchableFields(t).length - 1
                        ? ","
                        : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
