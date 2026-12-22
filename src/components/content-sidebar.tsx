"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, List, ArrowUp } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";

type TableOfContentsItem = {
  id: string;
  textEs: string;
  textEn: string;
};

const tocItems: TableOfContentsItem[] = [
  {
    id: "LOS_PATRONES_DEL_COMPORTAMIENTO",
    textEs: "Los patrones del comportamiento",
    textEn: "Behavior patterns",
  },
  {
    id: "ABUNDANCIA_Y_ESCASEZ",
    textEs: "Abundancia y escasez",
    textEn: "Abundance and scarcity",
  },
  {
    id: "AHORRATE_DISGUSTOS_INUTILES",
    textEs: "Ahórrate disgustos inútiles",
    textEn: "Spare yourself useless upsets",
  },
  {
    id: "QUE_NO_DEPENDE_DE_TI",
    textEs: "¿Qué no depende de ti?",
    textEn: "What is not up to you?",
  },
  {
    id: "LLEVALO_A_LA_PRACTICA",
    textEs: "Llévalo a la práctica",
    textEn: "Put it into practice",
  },
  {
    id: "TOMA_RESPONSABILIDAD",
    textEs: "Toma responsabilidad",
    textEn: "Take responsibility",
  },
];

export function ContentSidebar() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const [activeSection, setActiveSection] = useState(tocItems[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-15% 0px -60% 0px",
      }
    );

    tocItems.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [language]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
        <List className="h-5 w-5 text-[#D4AF37]" />
        <h3 className="font-semibold text-gray-800 text-sm">
          {isEn ? "Contents" : "Contenido"}
        </h3>
      </div>

      <nav
        className="space-y-1 max-h-[65vh] overflow-y-auto"
        aria-label={isEn ? "Table of contents" : "Tabla de contenidos"}
      >
        {tocItems.map((item, index) => {
          const active = activeSection === item.id;
          return (
            <Link
              key={item.id}
              href={`#${item.id}`}
              className={`block py-2 px-3 rounded-lg text-sm transition-all duration-200 group ${
                active
                  ? "bg-amber-50 text-[#42403e] font-medium border-l-2 border-[#D4AF37]"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-xs ${
                    active
                      ? "border-[#D4AF37] bg-[#D4AF37] text-white"
                      : "border-gray-300 text-gray-400 group-hover:border-gray-400"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="flex-1 leading-tight">
                  {isEn ? item.textEn : item.textEs}
                </span>
                <ChevronRight
                  className={`h-3 w-3 transition-transform ${
                    active
                      ? "text-[#D4AF37] rotate-90"
                      : "text-transparent group-hover:text-gray-400"
                  }`}
                />
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={scrollToTop}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-stone-50 hover:bg-[#42403e] hover:text-white rounded-lg transition-colors duration-200 text-sm text-gray-600"
        >
          <ArrowUp className="h-4 w-4" />
          {isEn ? "Back to top" : "Volver arriba"}
        </button>
      </div>
    </div>
  );
}
