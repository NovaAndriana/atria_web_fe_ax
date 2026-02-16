import React from "react";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { generateCloudfrontUrl } from "@/utils/url";
import { link } from "fs";

const contactItems = [
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 512"
        className="size-5"
      >
        <path
          fill="currentColor"
          d="M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z"
        />
      </svg>
    ),
    linkTo: "",
    label: "Footer.facebookLabel",
    initialClasses: "bg-blue-600 text-white",
    hoverClasses: "hover:bg-transparent hover:text-blue-600",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 448 512"
        className="size-5"
      >
        <path
          fill="currentColor"
          d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z"
        />
      </svg>
    ),
    linkTo: "",
    label: "Footer.tiktokLabel",
    initialClasses: "bg-black text-white",
    hoverClasses: "hover:bg-transparent hover:text-black",
  },
  {
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 448 512"
        className="size-5"
      >
        <path
          fill="currentColor"
          d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"
        />
      </svg>
    ),
    linkTo: "https://www.instagram.com/atria_furnishings/",
    label: "Footer.instagramLabel",
    initialClasses: "bg-rose-600 text-white",
    hoverClasses: "hover:bg-transparent hover:text-rose-600",
  },
] as const;

const paymentMethods = [
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Clip+path+group.png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle.png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Group+(2).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(1).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Group+(3).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Group+(4).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/DANAMON_LOGO_COLOR.png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(2).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(3).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(4).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Group+(5).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(5).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(6).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Clip+path+group+(1).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(7).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(8).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Clip+path+group+(2).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(9).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Clip+path+group+(3).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(10).png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Group.png",
  "https://atria-icon.s3.ap-southeast-2.amazonaws.com/LOGO-BANK/LOGO+BANK/Rectangle+(11).png",
];

const footerLinks = {
  support: [
    {
      type: "internal",
      title: "Footer.companyProfile",
      // link: "https://drive.google.com/uc?export=download&id=10SECm2q0QeHEPCrRwbtOS_HH6dNRZptV",
      link: "/compro-viewer",
      download: "null",
    },
    {
      type: "internal",
      title: "Footer.contactUs",
      link: "/contact-form",
      download: null,
    },
    {
      type: "internal",
      title: "Footer.deliveryPolicy",
      link: "/kebijakan-pengiriman",
      download: null,
    },
  ],
  shopping: [
    { type: "internal", title: "Footer.atriaStore", link: "/showroom" },
    { type: "internal", title: "Footer.reseller", link: "/reseller" },
  ],
  company: [
    { type: "internal", title: "Footer.generalTerms", link: "/ketentuan-umum" },
    {
      type: "internal",
      title: "Footer.termsAndConditions",
      link: "/syarat-dan-ketentuan",
    },
    {
      type: "internal",
      title: "Footer.privacyPolicy",
      link: "/kebijakan-privasi",
    },
  ],
} as const;

export default async function Footer() {
  const tl = await getTranslations();

  return (
    <footer className="border-t bg-white px-4 sm:px-6 lg:px-8 w-full flex flex-col items-center relative overflow-hidden">
      <div className="max-w-7xl w-full relative">
        {/* Main Footer Content */}
        <div className="py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Brand Section */}
            <div className="lg:col-span-4 space-y-6">
              <div className="space-y-4 flex flex-col items-start">
                <div>
                  <Image
                    src={generateCloudfrontUrl(
                      "/web-assets/images/atria-latest-logo.webp"
                    )}
                    alt="Atria Logo"
                    height={160}
                    width={85}
                    className="h-12 md:h-16 w-auto object-contain"
                  />
                </div>
                <p className="text-neutral-600 text-sm md:text-base font-medium leading-relaxed max-w-sm">
                  {tl("Footer.brandDescription")}
                </p>
              </div>
            </div>

            {/* Links Sections */}
            <div className="lg:col-span-8 space-y-12">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                {/* Support & Services */}
                <div className="space-y-4">
                  <h3 className="font-medium text-neutral-900 md:text-lg">
                    {tl("Footer.supportSectionTitle")}
                  </h3>
                  <ul className="space-y-2">
                    {footerLinks.support.map((link, index) => (
                      <li key={index}>
                        {link.type === "internal" ? (
                          <a
                            href={link.link}
                            // target="_blank"
                            // rel="noopener noreferrer"
                            // download={link.download}
                            className="text-sm md:text-base text-neutral-600 hover:text-neutral-700 transition-colors"
                          >
                            {tl(link.title)}
                          </a>
                        ) : (
                          <Link
                            href={link.link}
                            className="text-sm md:text-base text-neutral-600 hover:text-neutral-700 transition-colors"
                          >
                            {tl(link.title)}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Shopping */}
                <div className="space-y-4">
                  <h3 className="font-medium text-neutral-900 md:text-lg">
                    {tl("Footer.shoppingSectionTitle")}
                  </h3>
                  <ul className="space-y-2">
                    {footerLinks.shopping.map((link, index) => (
                      <li key={index}>
                        <Link
                          href={link.link}
                          className="text-sm md:text-base text-neutral-600 hover:text-neutral-700 transition-colors"
                        >
                          {tl(link.title)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Company Info */}
                <div className="space-y-4">
                  <h3 className="font-medium text-neutral-900 md:text-lg">
                    {tl("Footer.companySectionTitle")}
                  </h3>
                  <ul className="space-y-2">
                    {footerLinks.company.map((link, index) => (
                      <li key={index}>
                        <Link
                          href={link.link}
                          className="text-sm md:text-base text-neutral-600 hover:text-neutral-700 transition-colors"
                        >
                          {tl(link.title)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                {/* Payment Methods Section */}
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-medium text-neutral-900 md:text-lg">
                      {tl("Footer.paymentMethodsTitle")}{" "}
                      <span>{tl("Footer.installmentPlan")}</span> +{" "}
                      <span>{tl("Footer.freeInstallment")}</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-4">
                    {paymentMethods.map((src, index) => (
                      <div
                        key={index}
                        className="aspect-[3/2] flex items-center justify-center bg-white p-2"
                      >
                        <Image
                          src={src}
                          alt={`Payment method ${index + 1}`}
                          className="max-w-full max-h-full object-contain"
                          height={100}
                          width={200}
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="text-sm md:text-base font-medium text-neutral-600">
                      {tl("Footer.termsNote")}
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-10">
                {/* Social Media */}
                <div className="space-y-3">
                  <h3 className="font-medium text-neutral-900 text-sm md:text-base">
                    {tl("Footer.followUs")}
                  </h3>
                  <div className="flex gap-3">
                    {contactItems.map((item, index) => (
                      <Button
                        key={index}
                        size="sm"
                        className={`w-10 h-10 p-0 border border-transparent hover:shadow-md transition-none hover:border-neutral-300 ${item.initialClasses} ${item.hoverClasses}`}
                        asChild
                      >
                        <a href={item.linkTo} aria-label={tl(item.label)}>
                          {item.icon}
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Store className="size-6 text-neutral-500 stroke-[1.5] mt-0.5 flex-shrink-0" />
                    <div className="text-sm md:text-base font-medium text-neutral-600">
                      <p className="font-medium text-neutral-900 mb-1">
                        {tl("Footer.headOfficeLabel")}
                      </p>
                      <p>{tl("Footer.officeAddress")}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 448 512"
                      className="size-6 fill-neutral-500"
                    >
                      <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                    </svg>
                    <div className="text-sm md:text-base font-medium">
                      <span className="font-medium text-neutral-900">
                        {tl("Footer.phoneNumber")}
                      </span>
                      <span className="text-neutral-600">
                        {" "}
                        | {tl("Footer.website")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Separator className="bg-neutral-200" />

        {/* Copyright */}
        <div className="py-6">
          <div className="flex flex-col items-start sm:flex-row justify-between md:items-center gap-4">
            <p className="text-sm font-medium text-neutral-600">
              {tl("Footer.copyrightNotice", {
                year: new Date().getFullYear(),
              })}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
