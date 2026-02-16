import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// src/lib/utils/reseller-bank-default.ts
const KEY = (uuid: string) => `reseller_default_bank_${uuid}`;

export function getDefaultBankId(resellerUUID: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY(resellerUUID));
}

export function setDefaultBankId(resellerUUID: string, bankId: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY(resellerUUID), bankId);
}

export function clearDefaultBankId(resellerUUID: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY(resellerUUID));
}

export function cleanseAddress(address: string): string {
  if (!address) return "";
  
  return address
    .replace(/\\n/g, " ")  // Replace \n with space
    .replace(/\n/g, " ")   // Replace actual newlines with space
    .replace(/\r/g, " ")   // Replace carriage returns with space
    .replace(/\t/g, " ")   // Replace tabs with space
    .replace(/\s+/g, " ")  // Replace multiple spaces with single space
    .trim();               // Remove leading/trailing whitespace
}
