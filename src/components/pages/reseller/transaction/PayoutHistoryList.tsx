import { format } from "date-fns";
import { id } from "date-fns/locale";
import { PayoutItem } from "@/lib/api/reseller/reseller-transaction-schema";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export interface PayoutHistoryListProps {
  title: string;
  payouts: PayoutItem[];
  isLoading: boolean;
  onViewAllClick: () => void;
  showAll: boolean;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  error?: string;
}

export function PayoutHistoryList({
  title,
  payouts,
  isLoading,
  error,
  onViewAllClick,
  showAll,
  onLoadMore,
  hasMore,
  isLoadingMore,
}: PayoutHistoryListProps) {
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
        Error loading riwayat penarikan: {error}
      </div>
    );
  }

  if (payouts.length === 0 && !isLoading && !error) {
    return (
      <div className="p-4 border rounded-lg text-center text-gray-500">
        Belum ada riwayat penarikan dana.
      </div>
    );
  }

  const getStatusColor = (status: PayoutItem["mwr_status"]) => {
    switch (status) {
      case "completed":
        return "text-green-600";
      case "pending":
        return "text-yellow-600";
      case "failed":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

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
        {payouts.map((item) => (
          <li
            key={item.mwr_uuid}
            className="py-3 flex justify-between items-center text-sm"
          >
            <div>
              <p className="font-medium text-gray-800">
                Penarikan Dana Sejumlah Rp
                {item.mwr_amount.toLocaleString("id-ID")}
              </p>
              {item.mwr_bank_name && (
                <p className="text-xs text-gray-500 mt-1">
                  {item.mwr_bank_name}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                {format(new Date(item.mwr_created_date), "dd MMM yyyy HH:mm", {
                  locale: id,
                })}
              </p>
            </div>
            <div className={`font-semibold ${getStatusColor(item.mwr_status)}`}>
              {item.mwr_status.charAt(0).toUpperCase() +
                item.mwr_status.slice(1)}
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
