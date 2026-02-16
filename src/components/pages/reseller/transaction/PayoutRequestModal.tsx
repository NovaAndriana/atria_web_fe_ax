"use client";

import React, { useEffect, useMemo, useState, FormEvent } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

import type { BankAccount } from "@/lib/api/reseller/reseller-bank-hooks";

export interface PayoutRequestData {
  accountNumber: string;
  bankName: string;
  accountHolderName: string;
}

export interface PayoutRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (amount: number, bankInfo: PayoutRequestData) => Promise<void>;
  isLoading: boolean;
  currentCommissionBalance: number; // saldo komisi (rupiah)
  accounts: BankAccount[];
  defaultBankId: string | null;
}

const MIN_WITHDRAW = 50_000;

function formatIDR(n: number) {
  if (!Number.isFinite(n) || n <= 0) return "";
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

export function PayoutRequestModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  accounts,
  defaultBankId,
  currentCommissionBalance,
}: PayoutRequestModalProps) {
  // amount disimpan sebagai digit saja; input menampilkan versi terformat
  const [amountDigits, setAmountDigits] = useState<string>(""); // e.g. "150000"
  const amount = amountDigits ? parseInt(amountDigits, 10) : 0;

  const [selectedId, setSelectedId] = useState<string>("");

  const resetForm = () => {
    setAmountDigits("");
    setSelectedId("");
  };

  // default rekening saat modal dibuka
  useEffect(() => {
    if (!isOpen) return;
    if (accounts.length === 0) {
      setSelectedId("");
      return;
    }
    const hasDefault = defaultBankId && accounts.find(a => String(a.id) === String(defaultBankId));
    const def = hasDefault ? String(defaultBankId) : String(accounts[0].id);
    setSelectedId(def);
  }, [isOpen, accounts, defaultBankId]);

  const selected = useMemo(
    () => accounts.find((a) => String(a.id) === selectedId),
    [accounts, selectedId]
  );

  // ——— input handler: hanya digit, auto-clamp ke saldo, auto-format saat tampil ———
  const handleAmountChange = (raw: string) => {
    let digits = raw.replace(/[^\d]/g, ""); // keep numbers only
    if (digits.length > 1 && digits.startsWith("0")) {
      // hilangkan leading zero
      digits = String(parseInt(digits, 10));
    }
    if (digits) {
      const max = Math.floor(currentCommissionBalance || 0);
      const num = parseInt(digits, 10);
      if (num > max) digits = String(max); // ❗️tidak bisa melebihi saldo
    }
    setAmountDigits(digits);
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (amount < MIN_WITHDRAW) {
      alert("Minimal penarikan adalah Rp50.000.");
      return;
    }
    if (amount > currentCommissionBalance) {
      alert("Jumlah melebihi saldo komisi.");
      return;
    }
    if (!selected) {
      alert("Pilih rekening tujuan terlebih dahulu.");
      return;
    }

    try {
      await onSubmit(amount, {
        bankName: selected.bank_name,
        accountNumber: selected.account_number,
        accountHolderName: selected.account_name,
      });
      resetForm();
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  const hasAccounts = accounts.length > 0;
  const isBelowMin = amount > 0 && amount < MIN_WITHDRAW;
  const exceedsBalance = amount > currentCommissionBalance;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          resetForm();
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Ajukan Penarikan Dana</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleFormSubmit}>
          <div className="grid gap-4 py-4">
            {/* Amount */}
            <div className="grid grid-cols-12 items-center gap-4">
              <Label
                htmlFor="amount"
                className="col-span-4 sm:col-span-3 text-right whitespace-nowrap"
              >
                Jumlah (Rp)
              </Label>
              <div className="col-span-8 sm:col-span-9">
                <Input
                  id="amount"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Rp 0"
                  value={amountDigits ? formatIDR(amount) : ""}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  onPaste={(e) => {
                    e.preventDefault();
                    const t = (e.clipboardData || window.clipboardData).getData("text");
                    handleAmountChange(t);
                  }}
                  aria-invalid={isBelowMin || exceedsBalance || amount === 0}
                  aria-describedby="amount-help"
                  className={`w-full ${
                    isBelowMin || exceedsBalance ? "ring-1 ring-red-500" : ""
                  }`}
                />
                <div id="amount-help" className="mt-1 text-xs">
                  <span
                    className={`${
                      isBelowMin ? "text-red-600" : "text-muted-foreground"
                    }`}
                  >
                    Minimal penarikan {formatIDR(MIN_WITHDRAW)}.
                  </span>
                  <span className="text-muted-foreground"> • </span>
                  <span
                    className={`${exceedsBalance ? "text-red-600" : "text-muted-foreground"}`}
                  >
                    Maksimal {formatIDR(currentCommissionBalance)}
                  </span>
                </div>
              
              </div>
            </div>

            {/* Rekening */}
            {hasAccounts ? (
              <div className="grid grid-cols-12 items-center gap-4">
                <Label className="col-span-4 sm:col-span-3 text-right whitespace-nowrap">
                  Rekening Tujuan
                </Label>
                <div className="col-span-8 sm:col-span-9 flex items-center gap-3">
                  <div className="flex-1">
                    <Select value={selectedId} onValueChange={(v) => setSelectedId(v)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Pilih rekening" />
                      </SelectTrigger>
                      <SelectContent className="max-h-64">
                        {accounts.map((a) => (
                          <SelectItem key={String(a.id)} value={String(a.id)}>
                            {a.bank_name} • {a.account_number} ({a.account_name})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
               
                </div>
              </div>
            ) : (
              <div className="rounded-md border p-3 text-sm">
                Kamu belum menambahkan rekening bank.
                <div className="mt-2">
                  <Button asChild size="sm" className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
                    <Link href="/reseller/bank-accounts">Tambah Rekening</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              disabled={isLoading}
              className="bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-200"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                isLoading ||
                !hasAccounts ||
                amount < MIN_WITHDRAW ||
                amount > currentCommissionBalance
              }
              className="bg-emerald-600 text-white hover:bg-emerald-700"
              title={
                amount < MIN_WITHDRAW
                  ? "Minimal penarikan Rp50.000"
                  : amount > currentCommissionBalance
                  ? "Jumlah melebihi saldo komisi"
                  : undefined
              }
            >
              {isLoading ? <Spinner /> : "Ajukan Penarikan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
