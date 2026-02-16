// src/app/(main)/reseller/bank-accounts/page.tsx
import ResellerBankAccountsIndex from "@/components/pages/reseller/bank-accounts/ResellerBankAccountsIndex";

export const metadata = { title: "Reseller • Bank Accounts" };

export default function Page() {
  // Tidak perlu session di server; komponen client akan ambil resellerUUID sendiri.
  return <ResellerBankAccountsIndex />;
}
