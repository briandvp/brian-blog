"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/language-context";
import { CalendarIcon, MessageSquare, User2, BookOpen } from "lucide-react";

const HOME_TOC_ITEMS = {
  es: [
    { id: "LOS_PATRONES_DEL_COMPORTAMIENTO", text: "LOS PATRONES DEL COMPORTAMIENTO" },
    { id: "ABUNDANCIA_Y_ESCASEZ", text: "ABUNDANCIA Y ESCASEZ" },
    { id: "AHORRATE_DISGUSTOS_INUTILES", text: "AHÓRRATE DISGUSTOS INÚTILES" },
    { id: "QUE_NO_DEPENDE_DE_TI", text: "¿QUÉ NO DEPENDE DE TI?" },
    { id: "LLEVALO_A_LA_PRACTICA", text: "LLÉVALO A LA PRÁCTICA" },
    { id: "TOMA_RESPONSABILIDAD", text: "TOMA RESPONSABILIDAD" },
  ],
  en: [
    { id: "LOS_PATRONES_DEL_COMPORTAMIENTO", text: "BEHAVIOR PATTERNS" },
    { id: "ABUNDANCIA_Y_ESCASEZ", text: "ABUNDANCE AND SCARCITY" },
    { id: "AHORRATE_DISGUSTOS_INUTILES", text: "SPARE YOURSELF USELESS UPSETS" },
    { id: "QUE_NO_DEPENDE_DE_TI", text: "WHAT IS NOT UP TO YOU?" },
    { id: "LLEVALO_A_LA_PRACTICA", text: "PUT IT INTO PRACTICE" },
    { id: "TOMA_RESPONSABILIDAD", text: "TAKE RESPONSIBILITY" },
  ],
};

export function ArticleHeader() {
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const [commentCount, setCommentCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchCommentCount = async () => {
      try {
        const response = await fetch("/api/home-comments?status=approved");
        if (response.ok) {
          const data = await response.json();
          setCommentCount(
            Array.isArray(data)
              ? data.reduce(
                  (sum: number, comment: { replies?: unknown[] }) =>
                    sum +
                    1 +
                    (Array.isArray(comment.replies) ? comment.replies.length : 0),
                  0
                )
              : 0
          );
        }
      } catch (error) {
        console.error("Error loading home comment count:", error);
      }
    };

    fetchCommentCount();
    const handleCommentsChanged = () => fetchCommentCount();
    window.addEventListener("home-comments-changed", handleCommentsChanged);
    return () =>
      window.removeEventListener("home-comments-changed", handleCommentsChanged);
  }, []);

  const tocItems = isEn ? HOME_TOC_ITEMS.en : HOME_TOC_ITEMS.es;

  return (
    <div className="mb-12">
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#42403e]/50 to-transparent opacity-30 rounded-xl"></div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-6 relative z-10 px-4">
          <span className="inline-block py-2 px-2 sm:px-4 border-b-4 border-[#D4AF37] break-words hyphens-auto">
            {isEn ? "BEHAVIOR PATTERNS" : "LOS PATRONES DEL COMPORTAMIENTO"}
          </span>
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-4 mb-8 text-sm relative z-10">
          <Link
            href="/blog"
            className="bg-[#42403e] text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-md hover:bg-[#36312f] transition-colors"
          >
            <BookOpen className="h-4 w-4" />
            <span className="font-medium">{t("article.principles")}</span>
          </Link>
          <div className="flex items-center text-gray-600 gap-2 px-3 py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors">
            <CalendarIcon className="h-4 w-4 text-[#D4AF37]" />
            <span className="font-medium">
              {isEn ? "April 16, 2020" : "16 abril 2020"}
            </span>
          </div>
          <div className="flex items-center text-gray-600 gap-2 px-3 py-2 rounded-full bg-gray-50">
            <User2 className="h-4 w-4 text-[#D4AF37]" />
            <span className="font-medium">Brian Gamarra</span>
          </div>
          <Link
            href="#comments"
            className="flex items-center text-gray-600 gap-2 px-3 py-2 rounded-full bg-gray-50 hover:bg-gray-100 hover:text-[#42403e] transition-all group"
          >
            <MessageSquare className="h-4 w-4 text-[#D4AF37] group-hover:scale-110 transition-transform" />
            <span className="font-medium">
              {commentCount ?? 0} {t("article.comments")}
            </span>
          </Link>
        </div>
      </div>

      <div className="prose max-w-none mb-10 bg-stone-50 p-6 rounded-xl shadow-sm border border-gray-100">
        <p className="font-medium text-lg text-center">
          <strong className="text-[#42403e]">
            {isEn
              ? "Behavior patterns shape the way we live, and although putting them into practice is not easy, neglecting them is often what causes unnecessary human suffering."
              : "Los patrones de comportamiento enmarcan nuestra forma de vivir, y aunque su aplicación no es tan fácil, la falta de ésta es lo que ocasiona muchas veces un sufrimiento humano innecesario."}
          </strong>
        </p>
      </div>

      <div className="flex justify-center mb-10 relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-200 rounded-lg blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-300"></div>
        <Image
          src="https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
          alt={
            isEn
              ? "Philosophical writing and reflection"
              : "Escritura y reflexión filosófica"
          }
          width={1024}
          height={600}
          className="relative rounded-lg shadow-lg max-w-full h-auto"
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-[#D4AF37]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h7"
            />
          </svg>
          {t("article.tableOfContents")}
        </h2>
        <ul className="space-y-3">
          {tocItems.map((item, index) => (
            <li key={item.id}>
              <Link
                href={`#${item.id}`}
                className="flex items-center gap-3 text-[#42403e] hover:text-[#B8941F] transition-colors group"
              >
                <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-stone-100 text-[#B8941F] text-xs font-semibold group-hover:bg-[#D4AF37] group-hover:text-white transition-colors">
                  {index + 1}
                </span>
                <span className="font-medium">{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
