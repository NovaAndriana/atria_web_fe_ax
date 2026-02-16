"use client";

import React, { useState, useCallback } from "react";
import { toast } from "sonner";
import { IoWalletOutline } from "react-icons/io5";
import { useTranslations } from "next-intl";

import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useReseller } from "@/lib/api/reseller/reseller-hooks";
import {
  useWalletBalance,
  useCommissionTransactions,
  usePayoutHistory,
  useRequestPayout,
} from "@/lib/api/reseller/reseller-transaction-hooks";

import { getBankCodeFromName } from "../bank-accounts/ResellerBankAccountsIndex";

import { useResellerBankAccounts } from "@/lib/api/reseller/reseller-bank-hooks";
import { getDefaultBankId } from "@/lib/utils";

import { formatRupiah } from "@/utils/currency";
import { ResellerBalanceCard } from "./ResellerBalanceCard";
import { TransactionHistoryList } from "./TransactionHistoryList";
import { PayoutHistoryList } from "./PayoutHistoryList";
import { PayoutRequestModal, PayoutRequestData } from "./PayoutRequestModal";
import { LowBalanceModal } from "./LowBalanceModal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ResellerTransactionIndex() {
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [showAllPayouts, setShowAllPayouts] = useState(false);
  const [showLowBalanceModal, setShowLowBalanceModal] = useState(false);

  const { data: userMembershipInfo, isLoading: isLoadingMember } = useMembershipInfo();
  const { data: resellerData, isLoading: isLoadingReseller } = useReseller(
    userMembershipInfo?.mmi_user_uuid ?? ""
  );
  const resellerUUID = resellerData?.uuid ?? "";

  const tl = useTranslations();

  const { data: balanceData } = useWalletBalance(resellerUUID);
  const commissionBalance = balanceData?.mrw_balance ?? 0;

  // === daftar rekening untuk modal ===
  const { data: bankAccounts = [], isLoading: isLoadingBankAcc } = useResellerBankAccounts(resellerUUID);
  const defaultBankId = getDefaultBankId(resellerUUID) ?? null;

  const {
    data: commissionData,
    isLoading: isLoadingTransactions,
    fetchNextPage: fetchNextPageTransactions,
    hasNextPage: hasNextPageTransactions,
    isFetchingNextPage: isFetchingNextPageTransactions,
  } = useCommissionTransactions(resellerUUID);

  const {
    data: payoutData,
    isLoading: isLoadingPayoutHistory,
    fetchNextPage: fetchNextPagePayouts,
    hasNextPage: hasNextPagePayouts,
    isFetchingNextPage: isFetchingNextPagePayouts,
  } = usePayoutHistory(resellerUUID);

  const { mutate: requestPayout, isPending: isLoadingPayoutRequest } = useRequestPayout();

  const handleCairkanKomisi = useCallback(() => {
    if (commissionBalance < 50000) {
      setShowLowBalanceModal(true);
      return;
    }
    setIsPayoutModalOpen(true);
  }, [commissionBalance]);

  const handleViewAllTransactions = useCallback(() => {
    setShowAllTransactions((prev) => !prev);
  }, []);

  const handleViewAllPayouts = useCallback(() => {
    setShowAllPayouts((prev) => !prev);
  }, []);

  const handlePayoutRequestSubmit = useCallback(
    async (amount: number, bankInfo: PayoutRequestData) => {
      if (isLoadingPayoutRequest || !resellerUUID) return;

    // ambil kode dari input modal (bankInfo.bankName)
    const bankCode =
      // kalau kamu nanti menambahkan bankInfo.bankCode, pakai itu dulu:
      (bankInfo as any).bankCode ??
      getBankCodeFromName(bankInfo.bankName);

    if (!bankCode) {
      toast.error("Kode bank tidak dikenali. Pilih bank yang valid.");
      return;
    }

      requestPayout(
        {
          reseller_uuid: resellerUUID,
          amount,
        // kirim KODE di field bank_name sesuai keinginanmu
        bank_name: bankCode,           // <-- pakai name
          account_name: bankInfo.accountHolderName,
          account_number: bankInfo.accountNumber,
        },
        {
          onSuccess: () => {
            toast.success("Permintaan penarikan dana berhasil diajukan!");
            setIsPayoutModalOpen(false);
          },
onError: (error) => {
  toast.error(error instanceof Error ? error.message : String(error));
}

        }
      );
    },
    [requestPayout, resellerUUID, isLoadingPayoutRequest]
  );

  if (isLoadingMember || isLoadingReseller) {
    return (
      <div className="container mx-auto py-8 text-center">
        <Spinner />
      </div>
    );
  }

  if (!userMembershipInfo || !resellerData) {
    return (
      <div className="container mx-auto py-8 text-center text-red-600">
        <h1 className="text-2xl font-bold mb-4">Kesalahan Akses</h1>
        <p>Data Reseller Anda tidak ditemukan. Mohon coba login kembali.</p>
      </div>
    );
  }

  const commissionTransactions =
    commissionData?.pages.flatMap((page: any) => page.data) ?? [];
  const displayedCommissionTransactions = showAllTransactions
    ? commissionTransactions
    : commissionTransactions.slice(0, 3);

  const payoutHistory =
    payoutData?.pages.flatMap((page: any) => page.data) ?? [];
  const displayedPayoutHistory = showAllPayouts
    ? payoutHistory
    : payoutHistory.slice(0, 3);

  return (
    <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <LowBalanceModal
        open={showLowBalanceModal}
        onClose={() => setShowLowBalanceModal(false)}
        saldo={formatRupiah(commissionBalance)}
      />

      <div className="flex items-center gap-2 mb-4">
        <h1 className="text-2xl font-bold">
          Dashboard Reseller – {resellerData.reseller_name}
        </h1>
      </div>

      <section className="mb-4 flex flex-col items-center gap-3">
        <div className="w-full max-w-sm bg-gradient-to-r from-green-400 to-green-600 p-4 rounded-lg shadow-md">
          <ResellerBalanceCard
            title="Saldo Komisi"
            value={formatRupiah(commissionBalance)}
            icon={<IoWalletOutline className="text-2xl text-white" />}
          />
        </div>
        <Button
          onClick={handleCairkanKomisi}
          className="w-full max-w-sm bg-gradient-to-r from-yellow-400"
          disabled={isLoadingPayoutRequest || isLoadingBankAcc}
        >
        {tl("Pages.productDetail.actions.disburseCommission")}
        </Button>
      </section>

      <section className="mb-4" id="section-transaction-history">
        <h2 className="text-xl font-semibold mb-4">Riwayat Transaksi Komisi Terbaru</h2>
        <TransactionHistoryList
          title="Riwayat Transaksi Komisi Terbaru"
          transactions={displayedCommissionTransactions}
          isLoading={isLoadingTransactions}
          onViewAllClick={handleViewAllTransactions}
          showAll={showAllTransactions}
          onLoadMore={() => fetchNextPageTransactions()}
          hasMore={hasNextPageTransactions}
          isLoadingMore={isFetchingNextPageTransactions}
        />
      </section>

      <section className="mb-4" id="section-payout-history">
        <h2 className="text-xl font-semibold mb-4">Riwayat Penarikan Dana Terbaru</h2>
        <PayoutHistoryList
          title="Riwayat Penarikan Dana Terbaru"
          payouts={displayedPayoutHistory}
          isLoading={isLoadingPayoutHistory}
          onViewAllClick={handleViewAllPayouts}
          showAll={showAllPayouts}
          onLoadMore={() => fetchNextPagePayouts()}
          hasMore={hasNextPagePayouts}
          isLoadingMore={isFetchingNextPagePayouts}
        />
      </section>

      <PayoutRequestModal
        isOpen={isPayoutModalOpen}
        onClose={() => setIsPayoutModalOpen(false)}
        onSubmit={handlePayoutRequestSubmit}
        isLoading={isLoadingPayoutRequest}
        currentCommissionBalance={commissionBalance}
        accounts={bankAccounts}
        defaultBankId={defaultBankId}
      />
    </div>
  );
}
