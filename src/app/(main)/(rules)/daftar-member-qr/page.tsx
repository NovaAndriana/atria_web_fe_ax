import DaftarMemberQrIndex from "@/components/pages/daftar-member-qr/DaftarMemberQrIndex";
import { getTranslations } from "next-intl/server";

export default async function ComproViewerPage() {
  const t = await getTranslations("Pages.otherPages.daftarMemberQr");

  return <DaftarMemberQrIndex />;
}
