import React from "react";
import { getTranslations } from "next-intl/server";

export default async function SyaratDanKetentuanPage() {
  const t = await getTranslations("Pages.otherPages.termsAndConditions");

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div>
        <div className="max-w-4xl mx-auto pb-8">
          <h1 className="text-3xl lg:text-4xl font-semibold text-gray-900 text-center">
            {t("title")}
          </h1>
          <p className="text-gray-600 text-base text-center mt-2 max-w-lg mx-auto">
            Harap membaca dengan seksama syarat dan ketentuan berikut sebelum
            menggunakan layanan kami
          </p>
        </div>
      </div>

      {/* Content */}
      <div>
        <div>
          <div>
            {/* Last Updated */}
            <div className="mb-8 pb-6 border-b border-gray-200">
              <p className="text-base text-gray-500">
                <strong>Terakhir diperbarui:</strong> 27 Agustus 2025
              </p>
            </div>

            <div className="space-y-8">
              {/* Section 1 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  1. {t("useRightAndObligation")}
                </h2>
                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-700 text-base mb-4">
                    Dengan menggunakan layanan kami, Anda setuju untuk mematuhi
                    hak dan kewajiban berikut:
                  </p>
                  <ul className="space-y-3 text-gray-700 text-base">
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        1
                      </span>
                      <span>{t("useRightAndObligationList1")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        2
                      </span>
                      <span>{t("useRightAndObligationList2")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        3
                      </span>
                      <span>{t("useRightAndObligationList3")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        4
                      </span>
                      <span>{t("useRightAndObligationList4")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        5
                      </span>
                      <span>{t("useRightAndObligationList5")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        6
                      </span>
                      <span>{t("useRightAndObligationList6")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-base font-medium mr-3 mt-0.5">
                        7
                      </span>
                      <span>{t("useRightAndObligationList7")}</span>
                    </li>
                  </ul>
                </div>
              </section>

              {/* Section 2 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  2. {t("registeredUser")}
                </h2>
                <div className="max-w-none">
                  <p className="text-gray-700 text-base mb-4 leading-relaxed">
                    {t("registeredUserDescription")}
                  </p>
                  <div className="bg-gray-50 border border-gray-200 p-4 rounded-sm">
                    <ul className="space-y-2 text-gray-700 text-base">
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("registeredUserList1")}</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("registeredUserList2")}</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("registeredUserList3")}</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("registeredUserList4")}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 3 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  3. {t("shippingTerms")}
                </h2>
                <div className="grid md:grid-cols-1 gap-4">
                  <div className="bg-gray-50 border border-gray-200 rounded-sm p-4">
                    <ul className="space-y-2 text-gray-700 text-base">
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("shippingTermsList1")}</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("shippingTermsList2")}</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-gray-600 mr-2">•</span>
                        <span>{t("shippingTermsList3")}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              {/* Section 4 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  4. {t("paymentTerms")}
                </h2>
                <div className="bg-gray-50 border border-gray-200 rounded-sm p-4">
                  <ul className="space-y-2 text-gray-700 text-base">
                    <li className="flex items-start">
                      <span className="text-gray-600 mr-2">•</span>
                      <span>{t("paymentTermsList1")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-600 mr-2">•</span>
                      <span>{t("paymentTermsList2")}</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-600 mr-2">•</span>
                      <span>{t("paymentTermsList3")}</span>
                    </li>
                  </ul>
                </div>
              </section>

              {/* Section 5 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  5. {t("copyright")}
                </h2>
                <div className="bg-gray-50 border border-gray-200 rounded-sm p-4">
                  <div className="flex items-start">
                    <svg
                      className="w-6 h-6 text-gray-600 mr-3 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-gray-700 text-base leading-relaxed">
                      {t("copyrightDescription")}
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 6 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  6. {t("linksToThirdPartyWebsites")}
                </h2>
                <div className="bg-gray-50 border border-gray-200 rounded-sm p-4">
                  <div className="flex items-start">
                    <svg
                      className="w-6 h-6 text-gray-600 mr-3 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-gray-700 text-base leading-relaxed">
                      {t("linksToThirdPartyWebsitesDescription")}
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 7 */}
              <section>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-400">
                  7. {t("termination")}
                </h2>
                <div className="bg-gray-50 border border-gray-200 rounded-sm p-4">
                  <p className="text-gray-700 text-base leading-relaxed">
                    {t("terminationDescription")}
                  </p>
                </div>
              </section>
            </div>

            {/* Footer */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="bg-gray-50 rounded-sm p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Kontak Kami
                </h3>
                <p className="text-gray-600 text-base mb-2">
                  Jika Anda memiliki pertanyaan mengenai syarat dan ketentuan
                  ini, silakan hubungi kami:
                </p>
                <div className="text-base text-gray-500">
                  <p>Email: support@example.com</p>
                  <p>Telepon: +62 21 1234 5678</p>
                  <p>Alamat: Jakarta, Indonesia</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
