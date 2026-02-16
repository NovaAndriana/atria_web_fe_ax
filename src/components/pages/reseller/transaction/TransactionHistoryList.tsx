import { format } from "date-fns";
import { id } from "date-fns/locale";

import { CommissionTransactionItem } from "@/lib/api/reseller/reseller-transaction-schema";
import { formatRupiah } from "@/utils/currency";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface TransactionHistoryListProps {
  title: string;
  transactions: CommissionTransactionItem[];
  isLoading?: boolean;
  error?: string | null;
  showAll: boolean;
  onViewAllClick?: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

export function TransactionHistoryList({
  title,
  transactions,
  isLoading,
  error,
  onViewAllClick,
  onLoadMore,
  hasMore,
  isLoadingMore,
  showAll,
}: TransactionHistoryListProps) {
  if (isLoading) {
    return (
      <div className="p-4 border rounded-lg text-center text-gray-500">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border rounded-lg text-red-600">
        Error loading transaksi: {error}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="p-4 border rounded-lg text-center text-gray-500">
        Belum ada transaksi komisi.
      </div>
    );
  }

  return (
    <div className="p-4 border border-gray-200 rounded-lg bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>

        {onViewAllClick && (
          <Button variant="link" onClick={onViewAllClick}>
            {showAll ? "Sembunyikan" : "Lihat Semua"}
          </Button>
        )}
      </div>

      <ul className="divide-y divide-gray-200">
        {transactions.map((item) => (
          <li
            key={`${item.mor_order_uuid}-${item.mor_product_sku}`}
            className="py-3 text-sm"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1 pr-4">
                <p className="font-medium text-gray-800">
                  {item.mor_product_name}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  SKU: {item.mor_product_sku}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {format(new Date(item.mor_created_date), "dd MMM HH:mm", {
                    locale: id,
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-700">
                  Harga: {formatRupiah(item.mor_product_price)}
                </p>
                <p className="text-gray-700 mt-1">
                  Total: {formatRupiah(item.mor_total_amount)}
                </p>
                <p className="font-semibold text-green-600 mt-1">
                  + {formatRupiah(item.mor_total_amount_commission)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {showAll && hasMore && onLoadMore && (
        <div className="text-center mt-4">
          <Button onClick={onLoadMore} disabled={isLoadingMore}>
            {isLoadingMore ? <Spinner /> : "Muat Lebih Banyak"}
          </Button>
        </div>
      )}
    </div>
  );
}
