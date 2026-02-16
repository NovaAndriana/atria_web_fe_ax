// src/components/reseller-dashboard/TransactionHistoryList.tsx
import React from "react";
import { format } from "date-fns"; // Untuk format tanggal
import { id } from "date-fns/locale"; // Locale Indonesia
import { CommissionTransaction } from "@/lib/api/reseller/reseller-schema";
import { formatRupiah } from "@/utils/currency";

interface TransactionHistoryListProps {
  title: string;
  transactions: CommissionTransaction[];
  isLoading?: boolean;
  error?: string | null;
  showAll: boolean;
  onViewAllClick?: () => void;
  onLoadMore?: () => void;
  hasMore?: boolean; // <-- menandai apakah masih ada lebih banyak item
  isLoadingMore?: boolean; // <-- menandai loading "Load More"
}

const TransactionHistoryList: React.FC<TransactionHistoryListProps> = ({
  title,
  transactions,
  isLoading,
  error,
  onViewAllClick,
  showAll,
}) => {
  if (isLoading) {
    return (
      <div className="p-4 border rounded-sm text-center text-gray-500">
        Loading transaksi...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border rounded-sm text-red-600">
        Error loading transaksi: {error}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="p-4 border rounded-sm text-center text-gray-500">
        Belum ada transaksi komisi.
      </div>
    );
  }

  return (
    <div className="p-4 border border-gray-200 rounded-sm bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>

        {/*
          Tampilkan tombol “Lihat Semua” hanya jika `hasMore === true` *dan*
          ada prop `onViewAllClick` yang di-pass dari parent.
        */}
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

      {/*
        Jika kita ingin menyediakan “Load More” (pagination),
        kita bisa render tombol di sini.
        Tapi apabila kita hanya memakai “Lihat Semua” untuk memunculkan semua sekaligus,
        maka bagian ini bisa di‐comment out atau dihilangkan.
      */}
      {/*
      {hasMore && onLoadMore && (
        <div className="text-center mt-4">
          <button
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="px-4 py-2 bg-gray-100 rounded-sm text-gray-700 hover:bg-gray-200 transition text-sm"
          >
            {isLoadingMore ? "Memuat..." : "Muat Lebih Banyak"}
          </button>
        </div>
      )}
      */}
    </div>
  );
};

export default TransactionHistoryList;
