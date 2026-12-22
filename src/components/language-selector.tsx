"use client";

import { useState } from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { useLanguage, Language } from "@/contexts/language-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface LanguageSelectorProps {
  variant?: "navbar" | "desktop" | "mobile";
}

export function LanguageSelector({
  variant = "navbar",
}: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setIsOpen(false);
    window.dispatchEvent(new Event("languagechange"));
  };

  // Variante compacta para el header oscuro (#42403e), visible para todo el público
  if (variant === "navbar") {
    return (
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={t("language.change")}
            className="text-white hover:text-[#D4AF37] hover:bg-white/10 transition-colors font-medium flex items-center gap-1.5 px-2.5 h-9 border border-white/15 rounded-lg"
          >
            <Globe className="h-4 w-4 text-[#D4AF37]" />
            <span className="text-xs font-semibold tracking-wide">
              {language.toUpperCase()}
            </span>
            <ChevronDown className="h-3.5 w-3.5 opacity-75" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-40 bg-[#42403e] text-white border-gray-600 shadow-xl"
        >
          <DropdownMenuItem
            onClick={() => handleLanguageChange("es")}
            className={`hover:bg-white/10 cursor-pointer focus:bg-white/10 focus:text-white transition-colors ${
              language === "es" ? "bg-white/10 text-[#D4AF37]" : ""
            }`}
          >
            <span className="flex items-center justify-between w-full text-sm">
              <span>Español (ES)</span>
              {language === "es" && <Check className="h-4 w-4 text-[#D4AF37]" />}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleLanguageChange("en")}
            className={`hover:bg-white/10 cursor-pointer focus:bg-white/10 focus:text-white transition-colors ${
              language === "en" ? "bg-white/10 text-[#D4AF37]" : ""
            }`}
          >
            <span className="flex items-center justify-between w-full text-sm">
              <span>English (EN)</span>
              {language === "en" && <Check className="h-4 w-4 text-[#D4AF37]" />}
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  if (variant === "mobile") {
    return (
      <div className="px-3 py-2">
        <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2 flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-[#D4AF37]" />
          {t("nav.language")}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleLanguageChange("es")}
            className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors border ${
              language === "es"
                ? "bg-[#D4AF37] text-[#2b2927] border-[#D4AF37]"
                : "bg-white/5 text-white border-white/15 hover:bg-white/10"
            }`}
          >
            Español
          </button>
          <button
            type="button"
            onClick={() => handleLanguageChange("en")}
            className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors border ${
              language === "en"
                ? "bg-[#D4AF37] text-[#2b2927] border-[#D4AF37]"
                : "bg-white/5 text-white border-white/15 hover:bg-white/10"
            }`}
          >
            English
          </button>
        </div>
      </div>
    );
  }

  // Variante desktop clara (para formularios / página de cuenta)
  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full justify-between text-gray-700 hover:bg-gray-50 transition-all duration-300 font-medium flex items-center gap-2 px-4 py-2"
        >
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-gray-500" />
            <span>{t("nav.language")}</span>
          </div>
          <span className="text-sm text-gray-500">
            {language.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-56 bg-white text-gray-900 border-gray-200 shadow-xl"
      >
        <DropdownMenuItem
          onClick={() => handleLanguageChange("es")}
          className={`hover:bg-gray-100 cursor-pointer focus:bg-gray-100 transition-colors ${
            language === "es" ? "bg-gray-50" : ""
          }`}
        >
          <span className="flex items-center justify-between w-full">
            <span>{t("language.spanish")}</span>
            {language === "es" && (
              <Check className="h-4 w-4 text-[#42403e]" />
            )}
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleLanguageChange("en")}
          className={`hover:bg-gray-100 cursor-pointer focus:bg-gray-100 transition-colors ${
            language === "en" ? "bg-gray-50" : ""
          }`}
        >
          <span className="flex items-center justify-between w-full">
            <span>{t("language.english")}</span>
            {language === "en" && (
              <Check className="h-4 w-4 text-[#42403e]" />
            )}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
