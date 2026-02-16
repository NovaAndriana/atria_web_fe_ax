export function decimalToPercent(decimal: number) {
  const percent = decimal * 100;
  const formattedPercent =
    percent % 1 === 0 ? percent.toFixed(0) : percent.toFixed(1);
  return formattedPercent + "%";
}
