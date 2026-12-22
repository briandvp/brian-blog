"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/language-context";
import { ArticleComments } from "@/components/article-comments";
import { processArticleHtml } from "@/lib/blog-utils";
import type { BlogDetailPost, BlogListPost } from "@/lib/blog-data";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  User,
  Eye,
  MessageCircle,
  Clock,
  Share2,
  List,
  ArrowUp,
  BookOpen,
} from "lucide-react";

interface BlogPostClientProps {
  post: BlogDetailPost;
  relatedPosts: BlogListPost[];
}

export function BlogPostClient({ post, relatedPosts }: BlogPostClientProps) {
  const { t, language } = useLanguage();
  const [views, setViews] = useState(post.views);
  const [readProgress, setReadProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState("");
  const articleRef = useRef<HTMLElement | null>(null);
  const incrementedRef = useRef(false);

  const isEn = language === "en";
  const displayTitle = isEn && post.titleEn ? post.titleEn : post.title;
  const displayContent = isEn && post.contentEn ? post.contentEn : post.content;
  const displayCategory =
    isEn && post.categoryEn ? post.categoryEn : post.category;
  const displayReadingTime = isEn ? post.readingTimeEn : post.readingTime;

  const { html: processedHtml, headings } = useMemo(
    () => processArticleHtml(displayContent),
    [displayContent]
  );

  // Incrementar vistas en segundo plano una vez por sesión sin bloquear el render inicial
  useEffect(() => {
    if (incrementedRef.current) return;
    incrementedRef.current = true;

    try {
      const viewed: string[] = JSON.parse(
        sessionStorage.getItem("viewedPosts") || "[]"
      );
      if (viewed.includes(post.id)) return;

      fetch(`/api/posts/${post.id}?lang=${language}&incrementViews=true`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.post?.views) {
            setViews(data.post.views);
          }
          viewed.push(post.id);
          sessionStorage.setItem("viewedPosts", JSON.stringify(viewed));
        })
        .catch(() => {});
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }, [post.id, language]);

  // Barra de progreso de lectura
  useEffect(() => {
    const updateProgress = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.65);
      const passed = Math.max(0, -rect.top);
      setReadProgress(Math.min(100, Math.round((passed / scrollable) * 100)));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  // Resaltar sección activa en la tabla de contenidos
  useEffect(() => {
    if (headings.length < 2) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHeadingId(entry.target.id);
          }
        }
      },
      { rootMargin: "-15% 0px -65% 0px" }
    );

    for (const h of headings) {
      const node = document.getElementById(h.id);
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [headings]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(isEn ? "en-US" : "es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: displayTitle,
          text: isEn && post.excerptEn ? post.excerptEn : post.excerpt,
          url,
        });
        return;
      } catch {
        // Usuario canceló o falló share nativo
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(
        isEn ? "Link copied to clipboard" : "Enlace copiado al portapapeles"
      );
    } catch {
      toast.error(isEn ? "Could not copy link" : "No se pudo copiar el enlace");
    }
  };

  const scrollToComments = () => {
    const el = document.getElementById("article-comments");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const hasToc = headings.length >= 2;

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* Barra de progreso de lectura */}
      <div
        className="fixed top-0 left-0 right-0 h-1 z-[60] bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-[#D4AF37] transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navegación superior */}
        <div className="max-w-4xl mx-auto lg:max-w-none flex items-center justify-between mb-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#42403e] hover:text-[#D4AF37] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("article.backToBlog")}
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-[#42403e] bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            <Share2 className="h-4 w-4" />
            {isEn ? "Share" : "Compartir"}
          </button>
        </div>

        <div
          className={
            hasToc
              ? "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              : "max-w-4xl mx-auto"
          }
        >
          {/* Sidebar de Tabla de Contenidos (solo si el post tiene >= 2 encabezados) */}
          {hasToc && (
            <aside className="hidden lg:block lg:col-span-3 sticky top-24">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-100">
                  <List className="h-4 w-4 text-[#D4AF37]" />
                  <h2 className="text-sm font-semibold text-gray-900">
                    {t("article.tableOfContents")}
                  </h2>
                </div>
                <nav
                  className="space-y-1 max-h-[60vh] overflow-y-auto pr-1"
                  aria-label={t("article.tableOfContents")}
                >
                  {headings.map((h) => {
                    const active = activeHeadingId === h.id;
                    return (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className={`block py-1.5 px-2.5 rounded-md text-xs leading-snug transition-colors ${
                          h.level === 3 ? "pl-5" : ""
                        } ${
                          active
                            ? "bg-amber-50 text-[#42403e] font-semibold border-l-2 border-[#D4AF37]"
                            : "text-gray-600 hover:text-gray-900 hover:bg-stone-50"
                        }`}
                      >
                        {h.text}
                      </a>
                    );
                  })}
                </nav>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-stone-50 hover:bg-[#42403e] hover:text-white text-xs font-medium text-gray-600 transition-colors"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    {isEn ? "Back to top" : "Volver arriba"}
                  </button>
                </div>
              </div>
            </aside>
          )}

          {/* Artículo principal */}
          <div className={hasToc ? "lg:col-span-9 min-w-0" : "min-w-0"}>
            <article
              ref={articleRef}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
            >
              {/* Imagen destacada */}
              {post.featuredImage && (
                <div className="relative aspect-[16/9] max-h-[440px] w-full bg-stone-200 overflow-hidden">
                  <img
                    src={post.featuredImage}
                    alt={displayTitle}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Header del artículo */}
              <header className="p-6 sm:p-10 border-b border-gray-100">
                <div className="mb-4">
                  <span className="inline-block bg-[#42403e] text-white text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
                    {displayCategory}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-5 leading-tight tracking-tight">
                  {displayTitle}
                </h1>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1.5 text-gray-700 font-medium">
                    <User className="h-4 w-4 text-[#D4AF37]" />
                    {post.author.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {formatDate(post.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {displayReadingTime} {t("article.readingTime")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-4 w-4" />
                    {views} {t("article.views")}
                  </span>
                  <button
                    type="button"
                    onClick={scrollToComments}
                    className="inline-flex items-center gap-1.5 hover:text-[#42403e] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {post.comments} {t("article.comments")}
                  </button>
                </div>

                {/* TOC compacto en móvil */}
                {hasToc && (
                  <details className="lg:hidden mt-6 bg-stone-50 border border-gray-200 rounded-xl p-4">
                    <summary className="text-sm font-semibold text-gray-800 cursor-pointer flex items-center gap-2">
                      <List className="h-4 w-4 text-[#D4AF37]" />
                      {t("article.tableOfContents")}
                    </summary>
                    <ul className="mt-3 space-y-1.5 pl-1">
                      {headings.map((h) => (
                        <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
                          <a
                            href={`#${h.id}`}
                            className="text-sm text-gray-600 hover:text-[#42403e] hover:underline"
                          >
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </header>

              {/* Cuerpo del artículo */}
              <div className="p-6 sm:p-10">
                <div
                  className="article-content max-w-none text-gray-700 text-[17px] leading-relaxed break-words overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: processedHtml }}
                />
              </div>

              {/* Footer del artículo */}
              <footer className="p-6 sm:p-8 border-t border-gray-100 bg-stone-50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-[#42403e] rounded-full flex items-center justify-center ring-2 ring-[#D4AF37]/40">
                      <span className="text-[#D4AF37] font-bold text-base">
                        {post.author.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {post.author.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t("article.author")}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <Link
                      href="/blog"
                      className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {t("article.morePosts")}
                    </Link>
                    <button
                      type="button"
                      onClick={scrollToComments}
                      className="inline-flex items-center gap-2 bg-[#42403e] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#36312f] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {t("article.comment")}
                    </button>
                  </div>
                </div>
              </footer>
            </article>

            {/* Artículos relacionados */}
            {relatedPosts.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-bold text-gray-900 mb-5">
                  {isEn ? "Related Articles" : "Artículos relacionados"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {relatedPosts.map((rel) => {
                    const relTitle =
                      isEn && rel.titleEn ? rel.titleEn : rel.title;
                    const relCategory =
                      isEn && rel.categoryEn ? rel.categoryEn : rel.category;
                    return (
                      <Link
                        key={rel.id}
                        href={`/blog/${rel.id}`}
                        className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col group"
                      >
                        <div className="aspect-[16/10] bg-stone-200 overflow-hidden">
                          {rel.featuredImage ? (
                            <img
                              src={rel.featuredImage}
                              alt={relTitle}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#42403e] to-[#2b2927] flex items-center justify-center">
                              <BookOpen className="h-8 w-8 text-[#D4AF37]/80" />
                            </div>
                          )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                          <span className="text-[11px] font-semibold text-[#42403e] uppercase tracking-wide mb-1">
                            {relCategory}
                          </span>
                          <h3 className="text-sm font-bold text-gray-900 line-clamp-2 group-hover:text-[#42403e] mb-2">
                            {relTitle}
                          </h3>
                          <span className="mt-auto text-xs text-gray-500 inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {isEn ? rel.readingTimeEn : rel.readingTime}{" "}
                            {t("blog.min")}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Sección de comentarios */}
            <div id="article-comments" className="scroll-mt-24">
              <ArticleComments postId={post.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
