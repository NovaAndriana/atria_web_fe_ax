"use client";

import { useTransition } from "react";
import { useLocale } from "next-intl";
import { setUserLocale } from "@/i18n/locale";
import { Button } from "@/components/ui/button";

export default function LangSwitcher() {
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();

  const handleLanguageChange = (languageCode: "en" | "id") => {
    startTransition(() => {
      setUserLocale(languageCode);
    });
  };

  return (
    <div className="flex items-center">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleLanguageChange("en")}
        disabled={isPending}
        className={`
          px-2 py-1 text-sm transition-opacity text-gray-950
          ${locale === "en" ? "opacity-100" : "opacity-50"}
        `}
      >
        EN
      </Button>

      <span className="mx-1 text-gray-400">|</span>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleLanguageChange("id")}
        disabled={isPending}
        className={`
          px-2 py-1 text-sm transition-opacity text-gray-950
          ${locale === "id" ? "opacity-100" : "opacity-50"}
        `}
      >
        ID
      </Button>
    </div>
  );
}
