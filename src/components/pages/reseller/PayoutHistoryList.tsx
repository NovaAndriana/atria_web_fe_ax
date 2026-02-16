// src/components/reseller-dashboard/PayoutHistoryList.tsx
import React from "react";
import { format } from "date-fns"; // Contoh format tanggal
import { id } from "date-fns/locale"; // Locale Indonesia
import { PayoutItem } from "@/lib/api/reseller/reseller-schema";

// Interface untuk item payout (contoh placeholder structure)
interface PlaceholderPayoutItem {
  id: string;
  date: Date;
  amount: number; // Jumlah payout
  status: "pending" | "completed" | "failed" | "APPROVE" | "REJECT"; // Status payout
  bank_info?: string; // Opsional: Info bank tujuan
}

// Sesudah:
export interface PayoutHistoryListProps {
  title: string;
  payouts: PayoutItem[];
  isLoading: boolean;
  onViewAllClick: () => void;
  showAll: boolean;
  onLoadMore: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  error?: string; // <--- TAMBAHKAN INI JIKA MAU
}

const PayoutHistoryList: React.FC<PayoutHistoryListProps> = ({
  title,
  payouts,
  isLoading,
  error,
  onViewAllClick,
  showAll, // <<< ini bikin error hilang!
}) => {
  const dataToDisplay = payouts;

  if (isLoading) {
    return (
      <div className="p-4 border rounded-sm text-center text-gray-500">
        Loading riwayat penarikan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border rounded-sm text-red-600">
        Error loading riwayat penarikan: {error}
      </div>
    );
  }

  if (dataToDisplay.length === 0 && !isLoading && !error) {
    return (
      <div className="p-4 border rounded-sm text-center text-gray-500">
        Belum ada riwayat penarikan dana.
      </div>
    );
  }

  const getStatusColor = (status: PlaceholderPayoutItem["status"]) => {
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
    <div className="p-4 border border-gray-200 rounded-sm bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {onViewAllClick && (
          <button
            onClick={onViewAllClick}
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            {showAll ? "Sembunyikan" : "Lihat Semua"}
          </button>
        )}
      </div>
      <ul className="divide-y divide-gray-200">
        {dataToDisplay.map((item) => (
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
                {format(item.mwr_created_date, "dd MMM yyyy HH:mm", {
                  locale: id,
                })}{" "}
                {/* Format tanggal */}
              </p>
            </div>
            <div
              className={`font-semibold ${getStatusColor(
                item.mwr_status as any
              )}`}
            >
              {item.mwr_status.charAt(0).toUpperCase() +
                item.mwr_status.slice(1)}{" "}
              {/* Kapitalisasi status */}
            </div>
          </li>
        ))}
      </ul>
      {/* Opsional: Tombol Load More jika menggunakan pagination */}
      {/* <div className="text-center mt-4">
                <button className="text-blue-600">Load More</button>
            </div> */}
    </div>
  );
};

export default PayoutHistoryList;
