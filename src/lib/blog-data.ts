import { prisma } from "@/lib/prisma";
import { calculateReadingTime, createPlainExcerpt } from "@/lib/blog-utils";

export interface BlogListPost {
  id: string;
  title: string;
  titleEn: string | null;
  excerpt: string;
  excerptEn: string | null;
  category: string;
  categoryEn: string | null;
  featuredImage: string | null;
  views: number;
  comments: number;
  readingTime: number;
  readingTimeEn: number;
  author: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface BlogDetailPost extends BlogListPost {
  content: string;
  contentEn: string | null;
}

export async function getPublishedPostsForBlog(): Promise<BlogListPost[]> {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      select: {
        id: true,
        title: true,
        titleEn: true,
        excerpt: true,
        excerptEn: true,
        content: true,
        contentEn: true,
        category: true,
        categoryEn: true,
        featuredImage: true,
        views: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (posts.length === 0) return [];

    const approvedCounts = await prisma.comment.groupBy({
      by: ["postId"],
      where: {
        postId: { in: posts.map((p) => p.id) },
        status: "APPROVED",
      },
      _count: { _all: true },
    });

    const commentCountByPost = new Map<string, number>(
      approvedCounts.map((c) => [c.postId, c._count._all])
    );

    return posts.map((post) => ({
      id: post.id,
      title: post.title,
      titleEn: post.titleEn,
      excerpt: createPlainExcerpt(null, post.content),
      excerptEn: post.contentEn
        ? createPlainExcerpt(null, post.contentEn)
        : null,
      category: post.category,
      categoryEn: post.categoryEn,
      featuredImage: post.featuredImage,
      views: post.views,
      comments: commentCountByPost.get(post.id) ?? 0,
      readingTime: calculateReadingTime(post.content),
      readingTimeEn: calculateReadingTime(post.contentEn || post.content),
      author: {
        id: post.author.id,
        name: post.author.name || "Autor",
      },
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error("[blog-data] Error loading published posts:", error);
    return [];
  }
}

export async function getBlogPostById(
  postId: string
): Promise<{ post: BlogDetailPost; relatedPosts: BlogListPost[] } | null> {
  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        title: true,
        titleEn: true,
        content: true,
        contentEn: true,
        excerpt: true,
        excerptEn: true,
        category: true,
        categoryEn: true,
        featuredImage: true,
        published: true,
        views: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!post) return null;

    const [commentCount, rawRelated] = await Promise.all([
      prisma.comment.count({
        where: { postId, status: "APPROVED" },
      }),
      prisma.post.findMany({
        where: {
          published: true,
          id: { not: postId },
        },
        select: {
          id: true,
          title: true,
          titleEn: true,
          excerpt: true,
          excerptEn: true,
          content: true,
          contentEn: true,
          category: true,
          categoryEn: true,
          featuredImage: true,
          views: true,
          createdAt: true,
          updatedAt: true,
          author: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: [{ createdAt: "desc" }],
        take: 6,
      }),
    ]);

    // Priorizar artículos de la misma categoría
    const sortedRelated = [...rawRelated]
      .sort((a, b) => {
        const aSame = a.category === post.category ? 1 : 0;
        const bSame = b.category === post.category ? 1 : 0;
        return bSame - aSame;
      })
      .slice(0, 3);

    const relatedCounts =
      sortedRelated.length > 0
        ? await prisma.comment.groupBy({
            by: ["postId"],
            where: {
              postId: { in: sortedRelated.map((r) => r.id) },
              status: "APPROVED",
            },
            _count: { _all: true },
          })
        : [];
    const relatedCountMap = new Map<string, number>(
      relatedCounts.map((c) => [c.postId, c._count._all])
    );

    const detailPost: BlogDetailPost = {
      id: post.id,
      title: post.title,
      titleEn: post.titleEn,
      content: post.content,
      contentEn: post.contentEn,
      excerpt: createPlainExcerpt(null, post.content),
      excerptEn: post.contentEn
        ? createPlainExcerpt(null, post.contentEn)
        : null,
      category: post.category,
      categoryEn: post.categoryEn,
      featuredImage: post.featuredImage,
      views: post.views,
      comments: commentCount,
      readingTime: calculateReadingTime(post.content),
      readingTimeEn: calculateReadingTime(post.contentEn || post.content),
      author: {
        id: post.author.id,
        name: post.author.name || "Autor",
      },
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    };

    const relatedPosts: BlogListPost[] = sortedRelated.map((r) => ({
      id: r.id,
      title: r.title,
      titleEn: r.titleEn,
      excerpt: createPlainExcerpt(null, r.content, 120),
      excerptEn: r.contentEn
        ? createPlainExcerpt(null, r.contentEn, 120)
        : null,
      category: r.category,
      categoryEn: r.categoryEn,
      featuredImage: r.featuredImage,
      views: r.views,
      comments: relatedCountMap.get(r.id) ?? 0,
      readingTime: calculateReadingTime(r.content),
      readingTimeEn: calculateReadingTime(r.contentEn || r.content),
      author: {
        id: r.author.id,
        name: r.author.name || "Autor",
      },
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));

    return { post: detailPost, relatedPosts };
  } catch (error) {
    console.error("[blog-data] Error loading post by id:", error);
    return null;
  }
}
