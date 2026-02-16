export function formatRupiah(
  amount: number,
  withSymbol: boolean = true,
  decimalDigits: number = 0
): string {
  if (isNaN(amount)) {
    return withSymbol ? "Rp 0" : "0";
  }

  const formattedAmount = Math.round(amount).toLocaleString("id-ID", {
    minimumFractionDigits: decimalDigits,
    maximumFractionDigits: decimalDigits,
  });

  return withSymbol ? `Rp. ${formattedAmount}` : formattedAmount;
}
