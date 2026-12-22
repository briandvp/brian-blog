import type { Metadata } from "next";
import { getPublishedPostsForBlog } from "@/lib/blog-data";
import { BlogListClient } from "@/components/blog/blog-list-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog Estoico | brian-blog",
  description:
    "Explora artículos sobre filosofía estoica, desarrollo personal y sabiduría ancestral.",
};

export default async function BlogPage() {
  const posts = await getPublishedPostsForBlog();
  return <BlogListClient initialPosts={posts} />;
}
