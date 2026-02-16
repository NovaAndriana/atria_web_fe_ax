import ComproViewerIndex from "@/components/pages/compro-viewer/ComproViewerIndex";
import { getTranslations } from "next-intl/server";

export default async function ComproViewerPage() {
  const t = await getTranslations("Pages.otherPages.comproViewer");

  return (
    <div className="lg:w-2/3 mx-auto">
          <ComproViewerIndex
            translations={{
              indonesia: t("indonesia"),
              english: t("english"),
              back: t("backToHome"),
            }}
          />
        </div>
  );
}
