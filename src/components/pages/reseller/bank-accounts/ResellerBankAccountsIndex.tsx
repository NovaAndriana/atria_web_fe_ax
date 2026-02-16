// src/components/pages/reseller/bank-accounts/ResellerBankAccountsIndex.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronsUpDown, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useReseller } from "@/lib/api/reseller/reseller-hooks";
import {
  useResellerBankAccounts,
  useCreateResellerBankAccount,
  useDeleteResellerBankAccount,
} from "@/lib/api/reseller/reseller-bank-hooks";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { CommandEmpty } from "cmdk";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

/** Props opsional: kalau tidak dikirim, akan di-resolve otomatis di wrapper */
export type ResellerBankAccountsIndexProps = {
  resellerUUID?: string;
};
export type BankItem = { code: string; name: string };
/** Daftar bank (subset — lanjutkan sesuai kebutuhanmu) */
export const BANKS: BankItem[] = [
  {
    "code": "aceh",
    "name": "PT. BANK ACEH"
  },
  {
    "code": "aceh_syar",
    "name": "PT. BPD ISTIMEWA ACEH SYARIAH"
  },
  {
    "code": "agris",
    "name": "PT BANK IBK INDONESIA TBK"
  },
  {
    "code": "agroniaga",
    "name": "PT. BANK RAYA INDONESIA, TBK"
  },
  {
    "code": "aladin_syar",
    "name": "PT. BANK ALADIN SYARIAH TBK"
  },
  {
    "code": "allo",
    "name": "PT. ALLO BANK INDONESIA TBK."
  },
  {
    "code": "amar",
    "name": "PT. BANK AMAR INDONESIA"
  },
  {
    "code": "andara",
    "name": "PT. BANK ANDARA"
  },
  {
    "code": "anglomas",
    "name": "PT. BANK AMAR INDONESIA"
  },
  {
    "code": "antar_daerah",
    "name": "PT. BANK ANTAR DAERAH"
  },
  {
    "code": "anz",
    "name": "PT. BANK ANZ INDONESIA"
  },
  {
    "code": "artajasa",
    "name": "PT. ARTAJASA"
  },
  {
    "code": "artha",
    "name": "PT. BANK ARTHA GRAHA INTERNASIONAL TBK."
  },
  {
    "code": "bali",
    "name": "PT. BANK PEMBANGUNAN DAERAH BALI"
  },
  {
    "code": "bangkok",
    "name": "BANGKOK BANK PUBLIC CO.LTD"
  },
  {
    "code": "banten",
    "name": "PT. BANK BANTEN"
  },
  {
    "code": "barclays",
    "name": "PT BANK BARCLAYS INDONESIA"
  },
  {
    "code": "bca",
    "name": "PT. BANK CENTRAL ASIA TBK."
  },
  {
    "code": "bca_va",
    "name": "PT. BANK CENTRAL ASIA TBK. - VIRTUAL ACCOUNT"
  },
  {
    "code": "bcad",
    "name": "PT. BANK DIGITAL BCA"
  },
  {
    "code": "bca_syar",
    "name": "PT. BANK BCA SYARIAH"
  },
  {
    "code": "bengkulu",
    "name": "PT. BPD BENGKULU"
  },
  {
    "code": "bisnis",
    "name": "PT. BANK BISNIS INTERNASIONAL"
  },
  {
    "code": "bjb",
    "name": "PT. BANK PEMBANGUNAN DAERAH JABAR DAN BANTEN"
  },
  {
    "code": "bjb_syar",
    "name": "PT. BANK JABAR BANTEN SYARIAH"
  },
  {
    "code": "bni",
    "name": "PT. BANK NEGARA INDONESIA (PERSERO)"
  },
  {
    "code": "bnp",
    "name": "PT. BANK NUSANTARA PARAHYANGAN"
  },
  {
    "code": "bnp_paribas",
    "name": "PT. BANK BNP PARIBAS INDONESIA"
  },
  {
    "code": "boa",
    "name": "BANK OF AMERICA NA"
  },
  {
    "code": "bri",
    "name": "PT. BANK RAKYAT INDONESIA (PERSERO)"
  },
  {
    "code": "bri_va",
    "name": "PT. BANK RAKYAT INDONESIA (PERSERO) - VIRTUAL ACCOUNT"
  },
  {
    "code": "bsi",
    "name": "PT. BANK SYARIAH INDONESIA TBK."
  },
  {
    "code": "btn",
    "name": "PT. BANK TABUNGAN NEGARA (PERSERO)"
  },
  {
    "code": "btn_syar",
    "name": "PT. BANK TABUNGAN NEGARA (PERSERO) UNIT USAHA SYARIAH"
  },
  {
    "code": "btpn",
    "name": "PT. BANK SMBC Indonesia Tbk"
  },
  {
    "code": "btpn_syar",
    "name": "PT. BANK TABUNGAN PENSIUNAN NASIONAL SYARIAH"
  },
  {
    "code": "bukopin",
    "name": "PT BANK KB BUKOPIN TBK."
  },
  {
    "code": "bukopin_syar",
    "name": "PT. BANK SYARIAH BUKOPIN"
  },
  {
    "code": "bumiputera",
    "name": "PT. BANK BUMIPUTERA"
  },
  {
    "code": "bumi_artha",
    "name": "PT. BANK BUMI ARTA"
  },
  {
    "code": "capital",
    "name": "PT BANK CAPITAL INDONESIA"
  },
  {
    "code": "centratama",
    "name": "PT. CENTRATAMA NASIONAL BANK"
  },
  {
    "code": "chase",
    "name": "JP MORGAN CHASE BANK, N.A"
  },
  {
    "code": "china",
    "name": "BANK OF CHINA"
  },
  {
    "code": "china_cons",
    "name": "CHINA CONSTRUCTION"
  },
  {
    "code": "chinatrust",
    "name": "PT. BANK CTBC INDONESIA"
  },
  {
    "code": "cimb",
    "name": "PT. BANK CIMB NIAGA TBK."
  },
  {
    "code": "cimb_syar",
    "name": "PT. BANK CIMB NIAGA TBK. - UNIT USAHA SYARIAH"
  },
  {
    "code": "cimb_rekening_ponsel",
    "name": "PT. BANK CIMB NIAGA TBK. - REKENING PONSEL"
  },
  {
    "code": "cimb_va",
    "name": "PT. BANK CIMB NIAGA TBK. - VIRTUAL ACCOUNT."
  },
  {
    "code": "citibank",
    "name": "CITIBANK, NA"
  },
  {
    "code": "commonwealth",
    "name": "PT. BANK OCBC NISP, Tbk."
  },
  {
    "code": "danamon",
    "name": "PT. BANK DANAMON INDONESIA TBK."
  },
  {
    "code": "danamon_syar",
    "name": "PT. BANK DANAMON INDONESIA UNIT USAHA SYARIAH"
  },
  {
    "code": "dbs",
    "name": "PT. BANK DBS INDONESIA"
  },
  {
    "code": "deutsche",
    "name": "DEUTSCHE BANK AG."
  },
  {
    "code": "dipo",
    "name": "PT. BANK DIPO INTERNATIONAL"
  },
  {
    "code": "diy",
    "name": "PT. BANK PEMBANGUNAN DAERAH DIY"
  },
  {
    "code": "diy_syar",
    "name": "PT.BANK PEMBANGUNAN DAERAH DIY UNIT USAHA SYARIAH"
  },
  {
    "code": "dki",
    "name": "PT. BANK DKI"
  },
  {
    "code": "dki_syar",
    "name": "PT. BANK DKI UNIT USAHA SYARIAH"
  },
  {
    "code": "ekonomi",
    "name": "PT. BANK EKONOMI RAHARJA"
  },
  {
    "code": "fama",
    "name": "PT. BANK FAMA INTERNATIONAL"
  },
  {
    "code": "ganesha",
    "name": "PT. BANK GANESHA"
  },
  {
    "code": "gopay",
    "name": "GoPay"
  },
  {
    "code": "hana",
    "name": "PT. BANK KEB HANA INDONESIA"
  },
  {
    "code": "hs_1906",
    "name": "PT. BANK WOORI SAUDARA INDONESIA 1906,TBK"
  },
  {
    "code": "hsbc",
    "name": "PT. BANK HSBC INDONESIA"
  },
  {
    "code": "icbc",
    "name": "PT. BANK ICBC INDONESIA"
  },
  {
    "code": "ina_perdana",
    "name": "PT. BANK INA PERDANA"
  },
  {
    "code": "index_selindo",
    "name": "BANK INDEX SELINDO"
  },
  {
    "code": "india",
    "name": "PT. BANK OF INDIA INDONESIA TBK."
  },
  {
    "code": "jago",
    "name": "PT. BANK JAGO TBK."
  },
  {
    "code": "jago_syar",
    "name": "PT. BANK JAGO UNIT USAHA SYARIAH"
  },
  {
    "code": "jambi",
    "name": "PT.BANK PEMBANGUNAN DAERAH JAMBI"
  },
  {
    "code": "jasa_jakarta",
    "name": "PT. BANK JASA JAKARTA"
  },
  {
    "code": "jateng",
    "name": "PT. BANK PEMBANGUNAN DAERAH JAWA TENGAH"
  },
  {
    "code": "jateng_syar",
    "name": "PT. BANK PEMBANGUNAN DAERAH JAWA TENGAH"
  },
  {
    "code": "jatim",
    "name": "PT. BANK PEMBANGUNAN DAERAH JATIM"
  },
  {
    "code": "jatim_syar",
    "name": "PT.BANK PEMBANGUNAN DAERAH JATIM - UNIT USAHA SYARIAH"
  },
  {
    "code": "jtrust",
    "name": "PT. BANK JTRUST INDONESIA TBK."
  },
  {
    "code": "kalbar",
    "name": "PT.BANK PEMBANGUNAN DAERAH KALBAR"
  },
  {
    "code": "kalbar_syar",
    "name": "PT.BANK PEMBANGUNAN DAERAH KALBAR UUS"
  },
  {
    "code": "kalsel",
    "name": "PT. BANK PEMBANGUNAN DAERAH KALSEL"
  },
  {
    "code": "kalsel_syar",
    "name": "PT. BANK PEMBANGUNAN DAERAH KALSEL - UNIT USAHA SYARIAH"
  },
  {
    "code": "kalteng",
    "name": "PT. BPD KALIMANTAN TENGAH"
  },
  {
    "code": "kaltim",
    "name": "PT.BANK PEMBANGUNAN DAERAH KALTIM"
  },
  {
    "code": "kaltim_syar",
    "name": "PT.BANK PEMBANGUNAN DAERAH KALTIM - UNIT USAHA SYARIAH"
  },
  {
    "code": "lampung",
    "name": "PT.BANK PEMBANGUNAN DAERAH LAMPUNG"
  },
  {
    "code": "maluku",
    "name": "PT.BANK PEMBANGUNAN DAERAH MALUKU"
  },
  {
    "code": "mandiri",
    "name": "PT. BANK MANDIRI (PERSERO) TBK."
  },
  {
    "code": "mandiri_taspen",
    "name": "PT. BANK MANDIRI TASPEN POS"
  },
  {
    "code": "maspion",
    "name": "PT. BANK MASPION"
  },
  {
    "code": "mayapada",
    "name": "PT. BANK MAYAPADA TBK."
  },
  {
    "code": "maybank",
    "name": "PT. BANK MAYBANK INDONESIA TBK."
  },
  {
    "code": "maybank_syar",
    "name": "PT. BANK MAYBANK SYARIAH INDONESIA"
  },
  {
    "code": "maybank_uus",
    "name": "PT. BANK MAYBANK INDONESIA TBK. UNIT USAHA SYARIAH"
  },
  {
    "code": "mayora",
    "name": "PT. BANK MAYORA"
  },
  {
    "code": "mega_syar",
    "name": "PT. BANK MEGA SYARIAH"
  },
  {
    "code": "mega_tbk",
    "name": "PT. BANK MEGA TBK."
  },
  {
    "code": "mestika",
    "name": "PT. BANK MESTIKA DHARMA"
  },
  {
    "code": "metro",
    "name": "PT. BANK METRO EXPRESS"
  },
  {
    "code": "mitraniaga",
    "name": "PT. BANK MITRANIAGA"
  },
  {
    "code": "mitsubishi",
    "name": "THE BANK OF TOKYO MITSUBISHI UFJ LTD."
  },
  {
    "code": "mizuho",
    "name": "PT. BANK MIZUHO INDONESIA"
  },
  {
    "code": "mnc",
    "name": "PT. BANK MNC INTERNASIONAL TBK."
  },
  {
    "code": "muamalat",
    "name": "PT. BANK MUAMALAT INDONESIA"
  },
  {
    "code": "multiarta",
    "name": "PT. BANK MULTI ARTA SENTOSA"
  },
  {
    "code": "mutiara",
    "name": "PT. BANK JTRUST INDONESIA, TBK"
  },
  {
    "code": "niaga_syar",
    "name": "PT. BANK NIAGA TBK. SYARIAH"
  },
  {
    "code": "nagari",
    "name": "PT. BANK NAGARI"
  },
  {
    "code": "nobu",
    "name": "PT. BANK NATIONALNOBU"
  },
  {
    "code": "ntb",
    "name": "PT. BANK PEMBANGUNAN DAERAH NTB"
  },
  {
    "code": "ntt",
    "name": "PT.BANK PEMBANGUNAN DAERAH NTT"
  },
  {
    "code": "ocbc",
    "name": "PT. BANK OCBC NISP TBK."
  },
  {
    "code": "ocbc_syar",
    "name": "PT. BANK OCBC NISP TBK. - UNIT USAHA SYARIAH"
  },
  {
    "code": "ok",
    "name": "PT. BANK OKE INDONESIA"
  },
  {
    "code": "ovo",
    "name": "OVO (See the Transfer to OVO notes)"
  },
  {
    "code": "panin",
    "name": "PT. PANIN BANK TBK."
  },
  {
    "code": "panin_syar",
    "name": "PT. BANK PANIN SYARIAH"
  },
  {
    "code": "papua",
    "name": "PT.BANK PEMBANGUNAN DAERAH PAPUA"
  },
  {
    "code": "permata",
    "name": "PT. BANK PERMATA TBK."
  },
  {
    "code": "permata_syar",
    "name": "PT. BANK PERMATA TBK. UNIT USAHA SYARIAH"
  },
  {
    "code": "permata_va",
    "name": "PT. BANK PERMATA TBK. - VIRTUAL ACCOUNT"
  },
  {
    "code": "prima_master",
    "name": "PT. PRIMA MASTER BANK"
  },
  {
    "code": "pundi",
    "name": "PT. BANK PUNDI INDONESIA"
  },
  {
    "code": "purba",
    "name": "PT. BANK PURBA DANARTA"
  },
  {
    "code": "qnb",
    "name": "PT. BANK QNB INDONESIA TBK."
  },
  {
    "code": "rabobank",
    "name": "PT. BANK RABOBANK INTERNATIONAL INDONESIA"
  },
  {
    "code": "rbos",
    "name": "THE ROYAL BANK OF SCOTLAND N.V."
  },
  {
    "code": "resona",
    "name": "PT. BANK RESONA PERDANIA"
  },
  {
    "code": "riau",
    "name": "PT. BANK PEMBANGUNAN DAERAH RIAU KEPRI"
  },
  {
    "code": "riau_syar",
    "name": "PT. BANK PEMBANGUNAN DAERAH RIAU KEPRI SYARIAH"
  },
  {
    "code": "sampoerna",
    "name": "PT. BANK SAHABAT SAMPOERNA"
  },
  {
    "code": "sbi",
    "name": "PT. BANK SBI INDONESIA"
  },
  {
    "code": "seabank",
    "name": "PT. BANK SEABANK INDONESIA"
  },
  {
    "code": "shinhan",
    "name": "PT. BANK SHINHAN INDONESIA"
  },
  {
    "code": "sinarmas",
    "name": "PT. BANK SINARMAS"
  },
  {
    "code": "sinarmas_syar",
    "name": "PT. BANK SINARMAS UNIT USAHA SYARIAH"
  },
  {
    "code": "stanchard",
    "name": "STANDARD CHARTERED BANK"
  },
  {
    "code": "sulselbar",
    "name": "PT. BANK SULSELBAR"
  },
  {
    "code": "sulselbar_syar",
    "name": "PT. BANK SULSELBAR UNIT USAHA SYARIAH"
  },
  {
    "code": "sulteng",
    "name": "PT. BPD SULAWESI TENGAH"
  },
  {
    "code": "sultenggara",
    "name": "PT. BPD SULAWESI TENGGARA"
  },
  {
    "code": "sulut",
    "name": "PT. BANK SULUTGO"
  },
  {
    "code": "sumbar",
    "name": "BPD SUMATERA BARAT"
  },
  {
    "code": "sumitomo",
    "name": "PT. BANK SUMITOMO MITSUI INDONESIA"
  },
  {
    "code": "sumsel_babel",
    "name": "PT. BPD SUMSEL DAN BABEL"
  },
  {
    "code": "sumsel_babel_syar",
    "name": "PT. BPD SUMSEL DAN BABEL UNIT USAHA SYARIAH"
  },
  {
    "code": "sumut",
    "name": "PT. BANK PEMBANGUNAN DAERAH SUMUT"
  },
  {
    "code": "sumut_syar",
    "name": "PT. BANK PEMBANGUNAN DAERAH SUMUT UUS"
  },
  {
    "code": "uob",
    "name": "PT. BANK UOB INDONESIA"
  },
  {
    "code": "victoria",
    "name": "PT. BANK VICTORIA INTERNATIONAL"
  },
  {
    "code": "victoria_syar",
    "name": "PT. BANK VICTORIA SYARIAH"
  },
  {
    "code": "woori",
    "name": "PT. BANK WOORI SAUDARA INDONESIA 1906 TBK."
  },
  {
    "code": "yudha_bhakti",
    "name": "PT. BANK NEO COMMERCE, TBK."
  }
];


const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/[^a-z0-9]/g, ""); // buang spasi & simbol

/** Ambil kode di dalam tanda kurung, contoh: "… (BNI)" -> "BNI" */
const codeInsideParens = (s: string) => {
  const m = s.match(/\(([^)]+)\)/);
  return m?.[1]?.trim() ?? null;
};

/**
 * Mengembalikan kode bank (mis. "BNI") dari input nama/singkatan.
 * Return null jika tidak ketemu.
 */
export function getBankCodeFromName(input?: string | null): string | null {
  if (!input) return null;

  // 1) Kalau ada kode di dalam kurung.
  const paren = codeInsideParens(input);
  if (paren) {
    const hit = BANKS.find((b) => b.code.toLowerCase() === paren.toLowerCase());
    if (hit) return hit.code;
  }

  const n = normalize(input);

  // 2) Persis kodenya (user ketik "bca", "BNI", dst).
  const direct = BANKS.find((b) => b.code.toLowerCase() === n);
  if (direct) return direct.code;

  // 3) Cocokkan via nama yang dinormalisasi.
  const byNameExact = BANKS.find((b) => normalize(b.name) === n);
  if (byNameExact) return byNameExact.code;

  // 4) Fuzzy mengandung.
  const byNameFuzzy = BANKS.find(
    (b) =>
      normalize(b.name).includes(n) ||
      n.includes(normalize(b.name.replace(/\(.*?\)/g, "")))
  );
  return byNameFuzzy?.code ?? null;
}
export default function ResellerBankAccountsIndex(
  props: ResellerBankAccountsIndexProps = {}
) {
  const { resellerUUID: propRid } = props;

  // Ambil user UUID dari membership
  const { data: memberInfo, isLoading: loadingMember } = useMembershipInfo();
  const userUuid = memberInfo?.mmi_user_uuid ?? "";

  // Ambil data reseller untuk dapat UUID reseller
  const { data: resellerData, isLoading: loadingReseller } = useReseller(userUuid);

  const resolvedRid = propRid || resellerData?.uuid;

  if (loadingMember || loadingReseller || !resolvedRid) {
    return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
  }

  return <ResellerBankAccountsInner resellerUUID={resolvedRid} />;
}

/* =========================
 * INNER: semua hook rekening dipanggil DI SINI (aman dari early return)
 * ========================= */
function ResellerBankAccountsInner({ resellerUUID }: { resellerUUID: string }) {
  // Query daftar rekening
  const { data: accounts = [], isLoading } = useResellerBankAccounts(resellerUUID);

  // Mutations
  const { mutate: createAccount, isPending: creating } =
    useCreateResellerBankAccount(resellerUUID);
  const { mutate: deleteAccount, isPending: deleting } =
    useDeleteResellerBankAccount(resellerUUID);

  // State modal/form
  const [open, setOpen] = useState(false);
  const [bankCode, setBankCode] = useState<string>("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [bankSearchOpen, setBankSearchOpen] = useState(false);

  // Jika belum ada rekening sama sekali, auto-centang default saat modal dibuka
  useEffect(() => {
    if (open) setIsDefault(accounts.length === 0);
  }, [open, accounts.length]);

  // Nama bank yang akan DIKIRIM ke BE (BE butuh bank_name, bukan code)
  const bankNameToSend = useMemo(
    () => BANKS.find((b) => b.code === bankCode)?.name ?? "",
    [bankCode]
  );

  const resetForm = () => {
    setBankCode("");
    setAccountNumber("");
    setAccountName("");
    setIsDefault(false);
  };

  const handleCreate = () => {
    if (!bankCode || !accountNumber || !accountName) {
      toast.error("Lengkapi semua field.");
      return;
    }

    // Catatan: BE schema { bank_name, account_number, account_name }.
    // Flag `is_default` hanya untuk FE (hook-mu menandai di cache), jadi aman dikirim sebagai `any`.
    createAccount(
      {
        bank_name: bankNameToSend,
        account_number: accountNumber,
        account_name: accountName,
        is_default: isDefault || accounts.length === 0, // FE-only
      } as any,
      {
        onSuccess: () => {
          toast.success("Rekening berhasil ditambahkan");
          setOpen(false);
          resetForm();
        },
        onError: (e: any) => toast.error(e?.message ?? "Gagal menambah rekening"),
      }
    );
  };

  return (
    <div className="p-4 sm:p-6">
      {/* Header + tombol tambah */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Reseller Bank Accounts</h1>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Bank Account
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Bank Account</DialogTitle>
            </DialogHeader>

            <div className="space-y-3">
              <div className="grid gap-1.5">
                <Label>Bank</Label>
                <Popover open={bankSearchOpen} onOpenChange={setBankSearchOpen} modal={true}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={bankSearchOpen}
                      className="w-full justify-between"
                    >
                      {bankCode
                        ? BANKS.find((bank) => bank.code === bankCode)?.name
                        : "Choose bank..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0">
                    <Command>
                      <CommandInput placeholder="Search bank..." />
                      <CommandEmpty>No bank found.</CommandEmpty>
                      <ScrollArea className="h-80 overflow-scroll">
                        <CommandGroup>
                          {BANKS.map((bank) => (
                          <CommandItem
                            key={bank.code}
                            value={bank.name}
                            onSelect={() => {
                              setBankCode(bank.code)
                              setBankSearchOpen(false)
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                bankCode === bank.code ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {bank.code} - {bank.name}
                          </CommandItem>
                        ))}
                        </CommandGroup>
                      </ScrollArea>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid gap-1.5">
                <Label>Account Number</Label>
                <Input
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g. 1234567890"
                  inputMode="numeric"
                />
              </div>

              <div className="grid gap-1.5">
                <Label>Account Holder Name</Label>
                <Input
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="is_default"
                  checked={isDefault}
                  onCheckedChange={(v) => setIsDefault(Boolean(v))}
                />
                <Label htmlFor="is_default">Set as default</Label>
              </div>
            </div>

            <DialogFooter>
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={creating}>
                {creating ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* List rekening */}
      <div className="rounded-md border">
        {isLoading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : accounts.length > 0 ? (
          <ul className="divide-y">
            {accounts.map((acc: any) => (
              <li key={acc.id} className="flex items-center justify-between p-4">
                <div>
                  <div className="font-medium">
                    {/* Tampilkan nama bank • no. rek */}
                    {(acc.bank_name || acc.bank_code) ?? "-"} &nbsp;•&nbsp;{" "}
                    {acc.account_number ?? "-"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {/* Nama pemilik; fallback ke field lain bila berbeda */}
                    {acc.account_name || acc.account_holder_name || "-"}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Badge default (FE) */}
                  {acc.is_default && (
                    <Badge
                      variant="member"
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      Default
                    </Badge>
                  )}

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => deleteAccount(acc.id)}
                    disabled={deleting}
                    aria-label="Delete bank account"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6 text-sm text-muted-foreground">
            Belum ada rekening tersimpan.
          </div>
        )}
      </div>
    </div>
  );
}
