import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getBlogPostById } from "@/lib/blog-data";
import { BlogPostClient } from "@/components/blog/blog-post-client";

export const dynamic = "force-dynamic";

interface PostPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getBlogPostById(id);

  if (!result) {
    return {
      title: "Artículo no encontrado | brian-blog",
    };
  }

  const { post } = result;
  return {
    title: `${post.title} | brian-blog`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.createdAt,
      images: post.featuredImage ? [{ url: post.featuredImage }] : undefined,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const result = await getBlogPostById(id);

  if (!result) {
    return (
      <div className="bg-stone-50 min-h-screen py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10">
            <h1 className="text-2xl font-bold text-gray-900 mb-3">
              Post no encontrado
            </h1>
            <p className="text-gray-600 mb-6">
              El artículo que buscas no existe o ha sido eliminado.
            </p>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 bg-[#42403e] text-white px-6 py-3 rounded-lg hover:bg-[#36312f] transition-colors font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al Blog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BlogPostClient post={result.post} relatedPosts={result.relatedPosts} />
  );
}
