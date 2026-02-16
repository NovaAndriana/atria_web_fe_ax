"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import LangSwitcher from "@/components/partials/navbar/LangSwitcher";
import { useTranslations } from "next-intl";
import { generateCloudfrontUrl } from "@/utils/url";

interface CheckoutLayoutProps {
  children: React.ReactNode;
}

export default function CheckoutLayout({ children }: CheckoutLayoutProps) {
  const tl = useTranslations();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Simplified Navbar */}
      <header className="bg-sunshine w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <div className="relative h-10 md:h-14 w-24 md:w-32">
                <Image
                  src={generateCloudfrontUrl(
                    "/web-assets/images/atria-logo.png"
                  )}
                  alt="Atria"
                  fill
                  sizes="150px"
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Language Switcher */}
            <div className="flex items-center">
              <LangSwitcher />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              {/* Copyright */}
              <div className="text-sm text-gray-600 text-start sm:text-left">
                {tl("Footer.copyrightNotice", {
                  year: new Date().getFullYear(),
                })}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
