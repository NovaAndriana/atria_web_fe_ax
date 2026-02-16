"use client";

import { useTransition, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useLocale } from "next-intl";
import { setUserLocale } from "@/i18n/locale";

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "id", name: "Indonesia", flag: "🇮🇩" },
];

export default function LanguageSwitcher() {
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  const currentLanguage =
    languages.find((lang) => lang.code === locale) || languages[0];

  function handleLanguageChange(languageCode: string) {
    setIsOpen(false);
    startTransition(() => {
      setUserLocale(languageCode as "en" | "id");
    });
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="blank"
          size="sm"
          className="h-9 px-3 transition-all duration-200 ease-in-out"
          disabled={isPending}
        >
          <span className="font-medium">{currentLanguage.flag}</span>
          <span className="hidden sm:inline font-medium">
            {currentLanguage.code.toUpperCase()}
          </span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-48 p-1 bg-white border border-gray-200 shadow-lg rounded-sm"
        sideOffset={4}
      >
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            className={`
              flex items-center justify-between px-3 py-2.5 cursor-pointer rounded-sm transition-colors duration-150
              ${
                locale === language.code
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              }
            `}
          >
            <div className="flex items-center">
              <span className="mr-3 text-base">{language.flag}</span>
              <span className="font-medium text-sm">{language.name}</span>
            </div>
            {locale === language.code && (
              <Check className="w-4 h-4 text-gray-600" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
