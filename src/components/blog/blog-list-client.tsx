"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/language-context";
import { SubscribeForm } from "@/components/subscribe-form";
import type { BlogListPost } from "@/lib/blog-data";
import {
  Calendar,
  User,
  Eye,
  MessageCircle,
  Search,
  Clock,
  BookOpen,
  ArrowRight,
  X,
  SlidersHorizontal,
} from "lucide-react";

interface BlogListClientProps {
  initialPosts: BlogListPost[];
}

const DEFAULT_CATEGORIES = [
  "General",
  "Citas estoicas",
  "Entrevistas",
  "Principios estoicos",
  "Psicología estoica",
];

const PAGE_SIZE = 9;

export function BlogListClient({ initialPosts }: BlogListClientProps) {
  const { t, language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Resolver campos localizados según el idioma activo
  const localizedPosts = useMemo(() => {
    const isEn = language === "en";
    return initialPosts.map((post) => ({
      ...post,
      displayTitle: isEn && post.titleEn ? post.titleEn : post.title,
      displayExcerpt: isEn && post.excerptEn ? post.excerptEn : post.excerpt,
      displayCategory:
        isEn && post.categoryEn ? post.categoryEn : post.category,
      displayReadingTime: isEn ? post.readingTimeEn : post.readingTime,
    }));
  }, [initialPosts, language]);

  // Categorías dinámicas a partir de los artículos reales + predefinidas
  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const post of localizedPosts) {
      if (post.displayCategory) set.add(post.displayCategory);
    }
    return ["all", ...Array.from(set)];
  }, [localizedPosts]);

  // Filtrado y ordenamiento memoizado
  const filteredAndSortedPosts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return localizedPosts
      .filter((post) => {
        const matchesSearch =
          !query ||
          post.displayTitle.toLowerCase().includes(query) ||
          post.displayExcerpt.toLowerCase().includes(query) ||
          post.displayCategory.toLowerCase().includes(query) ||
          post.author.name.toLowerCase().includes(query);
        const matchesCategory =
          categoryFilter === "all" || post.displayCategory === categoryFilter;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "oldest":
            return (
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
          case "mostViewed":
            return b.views - a.views;
          case "mostCommented":
            return b.comments - a.comments;
          case "newest":
          default:
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        }
      });
  }, [localizedPosts, searchTerm, categoryFilter, sortBy]);

  const isDefaultView =
    !searchTerm.trim() && categoryFilter === "all" && sortBy === "newest";

  const visiblePosts = filteredAndSortedPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSortedPosts.length;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(
      language === "es" ? "es-ES" : "en-US",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );

  const handleResetFilters = () => {
    setSearchTerm("");
    setCategoryFilter("all");
    setSortBy("newest");
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* Header editorial */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 text-[#42403e] text-xs font-semibold uppercase tracking-wider mb-4">
            <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" />
            {initialPosts.length}{" "}
            {language === "es" ? "artículos publicados" : "published articles"}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            {t("blog.title")}
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            {t("blog.subtitle")}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Barra de búsqueda, categorías y orden */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Búsqueda */}
            <div className="relative flex-1 max-w-lg">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder={t("blog.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full pl-10 pr-9 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Orden */}
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-gray-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Ordenar artículos"
                className="px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#42403e] focus:border-transparent"
              >
                <option value="newest">{t("blog.sort.newest")}</option>
                <option value="oldest">{t("blog.sort.oldest")}</option>
                <option value="mostViewed">{t("blog.sort.mostViewed")}</option>
                <option value="mostCommented">
                  {t("blog.sort.mostCommented")}
                </option>
              </select>
            </div>
          </div>

          {/* Pills de categorías */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {categories.map((category) => {
              const active = categoryFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(category);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#42403e] text-white shadow-sm"
                      : "bg-stone-100 text-gray-700 hover:bg-stone-200"
                  }`}
                >
                  {category === "all" ? t("blog.allCategories") : category}
                </button>
              );
            })}

            {(searchTerm || categoryFilter !== "all" || sortBy !== "newest") && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-auto text-xs font-medium text-[#42403e] hover:underline"
              >
                {language === "es" ? "Restablecer filtros" : "Reset filters"}
              </button>
            )}
          </div>
        </div>

        {/* Estado vacío */}
        {filteredAndSortedPosts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm text-center py-16 px-6">
            <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
              <Search className="h-7 w-7 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("blog.noArticles")}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || categoryFilter !== "all"
                ? t("blog.adjustFilters")
                : t("blog.noArticlesYet")}
            </p>
            {(searchTerm || categoryFilter !== "all") && (
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white"
              >
                {language === "es" ? "Ver todos los artículos" : "View all articles"}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Grilla uniforme y balanceada de artículos */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {visiblePosts.map((post, index) => {
                const isLatest = isDefaultView && index === 0;
                return (
                  <article
                    key={post.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col h-full group"
                  >
                    <Link
                      href={`/blog/${post.id}`}
                      className="relative h-52 w-full bg-stone-200 overflow-hidden block shrink-0"
                    >
                      {post.featuredImage ? (
                        <img
                          src={post.featuredImage}
                          alt={post.displayTitle}
                          loading={index < 3 ? "eager" : "lazy"}
                          decoding="async"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#42403e] to-[#2b2927] flex items-center justify-center">
                          <BookOpen className="h-10 w-10 text-[#D4AF37]/80" />
                        </div>
                      )}
                    </Link>

                    <div className="p-5 flex-1 flex flex-col">
                      {/* Categoría + metadatos arriba del título (sin tapar la imagen) */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="text-xs font-medium text-white bg-[#42403e] px-2.5 py-0.5 rounded-full">
                          {post.displayCategory}
                        </span>
                        {isLatest && (
                          <span className="text-[11px] font-semibold text-[#7a5c00] bg-amber-100 px-2.5 py-0.5 rounded-full">
                            {language === "es" ? "Más reciente" : "Latest"}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 leading-snug">
                        <Link
                          href={`/blog/${post.id}`}
                          className="hover:text-[#42403e] transition-colors"
                        >
                          {post.displayTitle}
                        </Link>
                      </h2>

                      <p className="text-sm text-gray-600 mb-4 line-clamp-3 leading-relaxed flex-1">
                        {post.displayExcerpt}
                      </p>

                      {/* Fecha + tiempo de lectura */}
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(post.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {post.displayReadingTime} {t("blog.min")}
                        </span>
                      </div>

                      {/* Footer con autor, stats y acción */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex items-center gap-1 truncate max-w-[110px]">
                            <User className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{post.author.name}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" />
                            {post.views}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle className="h-3.5 w-3.5" />
                            {post.comments}
                          </span>
                        </div>

                        <Link
                          href={`/blog/${post.id}`}
                          className="inline-flex items-center gap-1 font-semibold text-[#42403e] hover:text-[#D4AF37] transition-colors shrink-0"
                        >
                          {t("blog.readMore")}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Cargar más */}
            {hasMore && (
              <div className="text-center pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="border-[#42403e] text-[#42403e] hover:bg-[#42403e] hover:text-white px-8"
                >
                  {language === "es"
                    ? `Cargar más artículos (${filteredAndSortedPosts.length - visibleCount} restantes)`
                    : `Load more articles (${filteredAndSortedPosts.length - visibleCount} remaining)`}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Call to action */}
        {initialPosts.length > 0 && (
          <div className="text-center mt-14 bg-[#42403e] rounded-2xl p-8 sm:p-10 text-white shadow-sm">
            <h3 className="text-2xl font-bold mb-3">{t("blog.cta.title")}</h3>
            <p className="text-base sm:text-lg mb-6 text-stone-200 max-w-2xl mx-auto">
              {t("blog.cta.subtitle")}
            </p>
            <div className="max-w-md mx-auto">
              <SubscribeForm variant="default" className="text-white" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
