// src/components/reseller-dashboard/ResellerBalanceCard.tsx
import React from "react";

interface ResellerBalanceCardProps {
  title: string;
  value: string; // Gunakan string untuk format Rupiah
  icon?: React.ReactNode; // Atau gunakan type IconBaseProps jika konsisten
  description?: string; // Opsional, misal untuk keterangan di bawah saldo
  actionLinkText?: string; // Opsional: teks link aksi (misal "Lihat Detail")
  onActionClick?: () => void; // Opsional: handler klik link aksi
}

const ResellerBalanceCard: React.FC<ResellerBalanceCardProps> = ({
  title,
  value,
  icon,
  description,
  actionLinkText,
  onActionClick,
}) => {
  return (
    <div className="flex flex-col p-4 border border-gray-200 rounded-sm shadow-sm bg-white h-full">
      <div className="flex items-center gap-3 mb-2">
        {icon && <div className="text-xl text-gray-600">{icon}</div>}
        <p className="text-sm font-semibold text-gray-700">{title}</p>
      </div>
      <div className="flex-grow mb-3">
        <p className="text-xl md:text-2xl font-semibold text-green-600">
          {value}
        </p>{" "}
        {/* Warna hijau untuk komisi */}
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </div>
      {actionLinkText && onActionClick && (
        <button
          onClick={onActionClick}
          className="text-sm font-semibold text-blue-600 hover:underline text-left p-0 mt-auto" // mt-auto untuk mendorong ke bawah
        >
          {actionLinkText}
        </button>
      )}
    </div>
  );
};

export default ResellerBalanceCard;
