import React from "react";
import { getTranslations } from "next-intl/server";

export default async function KetentuanUmumPage() {
  const t = await getTranslations("Pages.otherPages.generalTerms");

  return (
    <div className="text-gray-800">
      <div className="max-w-4xl mx-auto">
        <div>
          <div>
            <h1 className="lg:text-4xl text-2xl font-semibold text-center mb-8 text-gray-900">
              {t("title")}
            </h1>

            <section className="space-y-8">
              <div className="border-b border-gray-100 pb-6">
                <p className="text-gray-600 leading-relaxed">
                  {t("description1")}
                </p>
              </div>

              <div className="border-b border-gray-100 pb-6">
                <p className="text-gray-600 leading-relaxed">
                  {t("description2")}
                </p>
              </div>

              <div className="border-b border-gray-100 pb-6">
                <p className="text-gray-600 leading-relaxed">
                  {t("description3")}
                </p>
              </div>

              <div>
                <p className="text-gray-600 leading-relaxed">
                  {t("description4")}
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
