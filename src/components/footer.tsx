"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/language-context";

export function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#42403e] text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link
              href="/politica-privacidad/"
              className="text-gray-300 hover:text-white text-sm"
            >
              {t("footer.privacy")}
            </Link>
            <Link
              href="/aviso-legal/"
              className="text-gray-300 hover:text-white text-sm"
            >
              {t("footer.legal")}
            </Link>
            <Link
              href="/politica-de-cookies/"
              className="text-gray-300 hover:text-white text-sm"
            >
              {t("footer.cookies")}
            </Link>
            <Link
              href="/condiciones-de-venta/"
              className="text-gray-300 hover:text-white text-sm"
            >
              {t("footer.terms")}
            </Link>
          </div>

          <p className="text-sm text-gray-300">{currentYear} brian-blog</p>

          <div className="mt-4 text-xs text-gray-400 max-w-2xl text-center">
            <p>
              {t("footer.cookieNotice")}{" "}
              <Link
                href="/politica-de-cookies/"
                className="text-[#D4AF37] hover:underline"
              >
                {t("footer.here")}
              </Link>
              .
            </p>
            <div className="flex justify-center space-x-4 mt-2">
              <button
                type="button"
                className="text-[#D4AF37] hover:underline"
              >
                {t("footer.settings")}
              </button>
              <button
                type="button"
                className="text-[#D4AF37] hover:underline"
              >
                {t("footer.accept")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
