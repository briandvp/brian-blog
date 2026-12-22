import { ArticleHeader } from "@/components/article-header";
import { ArticleContent } from "@/components/article-content";
import { HomeArticleComments } from "@/components/home-article-comments";
import { ContentSidebar } from "@/components/content-sidebar";

export default function Home() {
  return (
    <div className="bg-stone-50">
      <div className="max-w-5xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        <div className="xl:grid xl:grid-cols-4 xl:gap-8 items-start">
          {/* Sidebar única visible en pantallas grandes */}
          <aside className="hidden xl:block xl:col-span-1 sticky top-24">
            <ContentSidebar />
          </aside>

          {/* Contenido principal montado una sola vez (sin IDs ni fetches duplicados) */}
          <main className="xl:col-span-3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 sm:p-8">
              <ArticleHeader />
              <ArticleContent />
              <HomeArticleComments />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
