import { getTranslations } from "next-intl/server";
import React from "react";

const KebijakanPrivasiPage = async () => {
  const t = await getTranslations("Pages.otherPages.privacyPolicy");
  const atria = "Atria";

  return (
    <div className="text-gray-800">
      <h1 className="lg:text-4xl text-2xl font-semibold text-center mb-6">
        {t("title")}
      </h1>
      <section className="space-y-6">
        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("generalPolicy")}
          </h2>
          <p className="text-gray-600 leading-relaxed">
            {t("generalPolicyDescription1")}
            <span className="font-semibold"> {atria} </span>
            {t("generalPolicyDescription2")}
          </p>
          <p className="text-gray-600 leading-relaxed">
            {t("generalPolicyDescription3")}
          </p>
        </div>

        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("registration")}
          </h2>
          <p className="text-gray-600 leading-relaxed">
            {t("registrationDescription1")}
            <span className="font-semibold"> {atria}</span>
            {t("registrationDescription2")}
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-600">
            <li>{t("fullName")}</li>
            <li>{t("emailAddress")}</li>
            <li>{t("shippingAddress")}</li>
            <li>{t("phoneNumber")}</li>
            <li>{t("mobileNumber")}</li>
            <li>{t("dateOfBirth")}</li>
            <li>{t("gender")}</li>
          </ul>
          <p className="text-gray-600 leading-relaxed">
            {t("registrationDescription3")}
          </p>
        </div>

        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("useAndDisclosure")}
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-600">
            <li>{t("useAndDisclosureList1")}</li>

            <li>{t("useAndDisclosureList3")}</li>
            <li>{t("useAndDisclosureList4")}</li>
            <li>{t("useAndDisclosureList5")}</li>
          </ul>
        </div>

        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("personalInformationSecurity")}
          </h2>
          <p className="text-gray-600 leading-relaxed">
            {t("personalInformationSecurityDescription")}
          </p>
        </div>

        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("dataCollection")}
          </h2>
          <p className="text-gray-600 leading-relaxed">
            {t("dataCollectionDescription1")}
            <span className="font-semibold"> {atria}</span>
            {t("dataCollectionDescription2")}
          </p>
        </div>

        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("linksToOtherWebsites")}
          </h2>
          <p className="text-gray-600 leading-relaxed">
            {t("linksToOtherWebsitesDescription")}
          </p>
        </div>

        <div>
          <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-2">
            {t("governingLaw")}
          </h2>
          <p className="text-gray-600 leading-relaxed">
            {t("governingLawDescription")}
          </p>
        </div>
      </section>
    </div>
  );
};

export default KebijakanPrivasiPage;
