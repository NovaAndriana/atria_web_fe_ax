// src/components/reseller/PayoutRequestModal.tsx

import React, { useState, FormEvent } from "react";

// Optional: Interface untuk data yang dikirim ke Modal Payout (sesuaikan dengan kebutuhan backend)
// Pastikan ini sesuai dengan PayoutRequestData di page.tsx
interface PayoutRequestData {
  accountNumber: string;
  bankCode: string;
  accountHolderName: string; // Tambahkan field ini agar sesuai dengan interface di page.tsx
}

// Interface untuk props komponen PayoutRequestModal
export interface PayoutRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Prop onSubmit yang akan dipanggil dari page.tsx
  // Mengharapkan amount (number) dan bankInfo (object PayoutRequestData)
  // Mengembalikan Promise<void> karena page.tsx tidak mengharapkan nilai kembalian
  onSubmit: (amount: number, bankInfo: PayoutRequestData) => Promise<void>;
  isLoading: boolean; // Prop untuk menunjukkan status loading dari page.tsx
  currentCommissionBalance: number;
}

const PayoutRequestModal: React.FC<PayoutRequestModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}) => {
  const [amount, setAmount] = useState<number>(0);
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [bankCode, setBankCode] = useState<string>("");
  const [accountHolderName, setAccountHolderName] = useState<string>(""); // State untuk nama pemilik rekening

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // Lakukan validasi sederhana di sini jika perlu
    if (amount <= 0 || !accountNumber || !bankCode || !accountHolderName) {
      alert("Mohon lengkapi semua data!");
      return;
    }

    const bankInfo: PayoutRequestData = {
      accountNumber,
      bankCode,
      accountHolderName,
    };

    await onSubmit(amount, bankInfo);
    // Setelah submit berhasil, reset form (opsional, tergantung kebutuhan)
    // onClose(); // Biasanya onClose dipanggil setelah onSubmit selesai dan modal ditutup dari parent
    // setAmount(0);
    // setAccountNumber('');
    // setBankCode('');
    // setAccountHolderName('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-sm shadow-lg w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Ajukan Penarikan Dana</h2>
        <form onSubmit={handleFormSubmit}>
          <div className="mb-4">
            <label
              htmlFor="amount"
              className="block text-sm font-medium text-gray-700"
            >
              Jumlah (Rp)
            </label>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
              min="0" // Minimum jumlah
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="accountNumber"
              className="block text-sm font-medium text-gray-700"
            >
              Nomor Rekening
            </label>
            <input
              type="text"
              id="accountNumber"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="accountHolderName"
              className="block text-sm font-medium text-gray-700"
            >
              Nama Pemilik Rekening
            </label>
            <input
              type="text"
              id="accountHolderName"
              value={accountHolderName}
              onChange={(e) => setAccountHolderName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="bankCode"
              className="block text-sm font-medium text-gray-700"
            >
              Kode Bank / Nama Bank
            </label>
            <input
              type="text"
              id="bankCode"
              value={bankCode}
              onChange={(e) => setBankCode(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-green-500 text-white rounded-sm hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading} // Gunakan prop isLoading di sini
            >
              {isLoading ? "Memproses..." : "Ajukan Penarikan"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-2 px-4 py-2 bg-gray-300 text-gray-800 rounded-sm hover:bg-gray-400 transition-colors"
              disabled={isLoading} // Nonaktifkan tombol batal juga saat loading
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PayoutRequestModal;
