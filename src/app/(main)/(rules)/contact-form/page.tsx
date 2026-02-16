import ContactFormIndex from "@/components/pages/contact-form/ContactFormIndex";
import { getTranslations } from "next-intl/server";
import React from "react";

export default async function ContactForm() {
  const t = await getTranslations("Pages.otherPages.contactForm");

  return (
    <section className="text-gray-600 font-sans py-10">
      <div>
        <div className="flex flex-col text-center w-full mb-12">
          <h1 className="sm:text-4xl text-2xl font-medium title-font mb-4 text-gray-900">
            {t("title")}
          </h1>
          <p className="lg:w-2/3 mx-auto leading-relaxed text-base text-gray-600">
            {t("description")}
          </p>
        </div>

        <div className="lg:w-2/3 mx-auto">
          <ContactFormIndex
            translations={{
              name: t("name"),
              email: t("email"),
              phoneNumber: t("phoneNumber"),
              message: t("message"),
              send: t("send"),
              workingHours: t("workingHours"),
            }}
          />

          {/* Contact Information */}
          <div className="mt-12 w-full flex flex-col items-start">
            <div className="text-left">
              <h3 className="text-lg font-medium text-gray-900 mb-6">
                Informasi Kontak
              </h3>

              <div className="flex flex-col items-start gap-6">
                <div className="flex flex-row items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-sm flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h4 className="font-medium text-gray-900 mb-1">
                      Jam Kerja
                    </h4>
                    <p className="text-sm text-gray-600">{t("workingHours")}</p>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-sm flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h4 className="font-medium text-gray-900 mb-1">Alamat</h4>
                    <p className="text-sm text-gray-600">
                      Jl. Lingkar Luar Barat No.108
                      <br />
                      Kembangan Selatan, Jakarta Barat
                    </p>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-sm flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                  </div>
                  <div className="text-left">
                    <h4 className="font-medium text-gray-900 mb-1">WhatsApp</h4>
                    <p className="text-sm text-gray-600 font-medium">
                      0817-555-699
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
