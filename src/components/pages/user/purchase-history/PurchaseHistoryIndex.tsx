"use client";

import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Search, AlertCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { usePurchaseHistory } from "@/lib/api/user/purchase-history/purchase-history-hooks";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FilterButtons,
  PaymentCard,
  PaymentStatus,
  PaymentUtils,
} from "./PurchaseHistoryConstant";

// ==================== MAIN COMPONENT ====================
export default function PurchaseHistoryIndex() {
  const t = useTranslations();
  const [filter, setFilter] = useState<PaymentStatus>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [displayCount, setDisplayCount] = useState(10);
  const { data: PurchaseHistories, isLoading } = usePurchaseHistory();

  const filterCounts = useMemo(() => {
    if (!PurchaseHistories)
      return {
        all: 0,
        packaging: 0,
        sending: 0,
        received: 0,
        confirmed: 0,
        installment: 0,
        refunded: 0,
        refundCancel: 0,
        preorder: 0,
        rejected: 0,
      };
    return PaymentUtils.calculateCounts(PurchaseHistories);
  }, [PurchaseHistories]);

  const filteredPayments = useMemo(() => {
    if (!PurchaseHistories) return [];

    let filtered = PaymentUtils.filterByStatus(PurchaseHistories, filter);

    if (searchQuery.trim()) {
      filtered = filtered.filter((payment) =>
        PaymentUtils.searchInPayment(payment, searchQuery.trim())
      );
    }

    return filtered;
  }, [PurchaseHistories, filter, searchQuery]);

  // Reset display count when filter or search changes
  const resetDisplayCount = () => {
    setDisplayCount(10);
  };

  // Handle filter change
  const handleFilterChange = (newFilter: PaymentStatus) => {
    setFilter(newFilter);
    resetDisplayCount();
  };

  // Handle search change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    resetDisplayCount();
  };

  // Handle load more
  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + 10);
  };

  // Get paginated payments
  const paginatedPayments = useMemo(() => {
    return filteredPayments.slice(0, displayCount);
  }, [filteredPayments, displayCount]);

  // Check if there are more items to load
  const hasMoreItems = displayCount < filteredPayments.length;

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
          {t("Pages.purchaseHistory.title")}
        </h1>
        <p className="md:text-sm text-xs text-gray-600">
          {t("Pages.purchaseHistory.subtitle")}
        </p>
      </div>

      {/* Search and Filter Controls */}
      <Card className="shadow-none border-gray-200 p-4">
        <CardContent className="p-0">
          <div className="flex flex-col gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder={t("Pages.purchaseHistory.searchPlaceholder")}
                className="pl-10 text-sm md:text-base placeholder:max-w-full placeholder:truncate"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            <FilterButtons
              filter={filter}
              setFilter={handleFilterChange}
              counts={filterCounts}
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Cards */}
      {paginatedPayments.length > 0 ? (
        <div className="space-y-4">
          {paginatedPayments.map((payment) => (
            <PaymentCard key={payment.id} payment={payment} />
          ))}

          {/* Load More Button */}
          {hasMoreItems && (
            <div className="flex justify-center pt-4">
              <Button
                onClick={handleLoadMore}
                variant="outline"
                className="flex items-center gap-2 px-8 py-3"
              >
                <Loader2 className="h-4 w-4" />
                {t("Pages.purchaseHistory.loadMore")} (
                {filteredPayments.length - displayCount}{" "}
                {t("Pages.purchaseHistory.remaining")})
              </Button>
            </div>
          )}

          {/* Show total count when all items are loaded */}
          {!hasMoreItems && filteredPayments.length > 0 && (
            <div className="text-center pt-4">
              <p className="text-sm text-gray-500">
                {t("Pages.purchaseHistory.showingAll")} (
                {filteredPayments.length}{" "}
                {t("Pages.purchaseHistory.totalOrders")})
              </p>
            </div>
          )}
        </div>
      ) : (
        <Card className="shadow-none border-gray-200 p-12 text-center">
          <CardContent className="p-0">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {searchQuery
                ? t("Pages.purchaseHistory.noMatchingPayments")
                : t("Pages.purchaseHistory.noOrdersTitle")}
            </h3>
            <p className="text-gray-600 mb-3">
              {searchQuery
                ? t("Pages.purchaseHistory.noMatchingDescription", {
                    query: searchQuery,
                  })
                : t("Pages.purchaseHistory.noOrdersDescription")}
            </p>
            {searchQuery && (
              <div className="text-sm text-gray-500">
                <p className="mb-2">{t("Pages.purchaseHistory.searchHint")}</p>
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
