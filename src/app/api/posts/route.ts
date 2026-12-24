import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { notifySubscribersAboutNewPost } from '@/lib/smtp-notifications';
import { createPlainExcerpt } from '@/lib/blog-utils';
import { withAuth } from '@/lib/middleware';
import { AUTHOR_PERMISSIONS } from '@/lib/permissions';

// GET /api/posts - Obtener todos los posts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    console.log('Fetching posts with params:', { status, category, search, page, limit });

    // Construir filtros para Prisma
    const where: any = {};

    if (status === 'published') {
      where.published = true;
    } else if (status === 'draft') {
      where.published = false;
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Obtener posts con paginación
    const skip = (page - 1) * limit;

    const [posts, totalCount] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.post.count({ where })
    ]);

    // Conteo real de comentarios aprobados (incluye respuestas) por post
    const approvedCounts = posts.length > 0
      ? await prisma.comment.groupBy({
          by: ['postId'],
          where: {
            postId: { in: posts.map(post => post.id) },
            status: 'APPROVED'
          },
          _count: { _all: true }
        })
      : [];
    const commentCountByPost = new Map<string, number>(
      approvedCounts.map(count => [count.postId, count._count._all])
    );

    // Transformar datos para mantener compatibilidad con el frontend
    const transformedPosts = posts.map(post => ({
      id: post.id,
      title: post.title,
      content: post.content,
      excerpt: createPlainExcerpt(null, post.content),
      featuredImage: post.featuredImage,
      category: post.category,
      status: post.published ? 'published' : 'draft',
      views: post.views,
      comments: commentCountByPost.get(post.id) ?? 0,
      author: {
        id: post.author.id,
        name: post.author.name || 'Autor',
        email: post.author.email
      },
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString()
    }));

    // Calcular estadísticas
    const [publishedCount, draftCount, totalViews] = await Promise.all([
      prisma.post.count({ where: { published: true } }),
      prisma.post.count({ where: { published: false } }),
      prisma.post.aggregate({
        _sum: { views: true }
      })
    ]);

    const stats = {
      total: totalCount,
      published: publishedCount,
      drafts: draftCount,
      totalViews: totalViews._sum.views || 0
    };

    console.log('Posts fetched:', transformedPosts.length);

    return NextResponse.json({
      posts: transformedPosts,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      },
      stats
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// POST /api/posts - Crear nuevo post
export async function POST(request: NextRequest) {
  try {
    const auth = await withAuth(request, AUTHOR_PERMISSIONS.CREATE_POSTS);
    if (auth instanceof NextResponse) return auth;

    const body = await request.json();
    const { title, content, excerpt, category, featuredImage, status = 'draft', titleEn, contentEn, excerptEn, categoryEn } = body;

    console.log('Creating new post:', { title, status, category });

    // Validar campos requeridos
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Título y contenido son requeridos' },
        { status: 400 }
      );
    }

    // Crear nuevo post en la base de datos con el usuario autenticado
    const newPost = await prisma.post.create({
      data: {
        title,
        content,
        excerpt: createPlainExcerpt(null, content),
        featuredImage: featuredImage || null,
        category: category || 'General',
        titleEn: titleEn || null,
        contentEn: contentEn || null,
        excerptEn: contentEn ? createPlainExcerpt(null, contentEn) : null,
        categoryEn: categoryEn || null,
        published: status === 'published',
        authorId: auth.user.id
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    // Transformar para mantener compatibilidad con el frontend
    const transformedPost = {
      id: newPost.id,
      title: newPost.title,
      content: newPost.content,
      excerpt: createPlainExcerpt(null, newPost.content),
      featuredImage: newPost.featuredImage,
      category: newPost.category,
      status: newPost.published ? 'published' : 'draft',
      views: newPost.views,
      comments: newPost.comments,
      author: {
        id: newPost.author.id,
        name: newPost.author.name || 'Autor',
        email: newPost.author.email
      },
      createdAt: newPost.createdAt.toISOString(),
      updatedAt: newPost.updatedAt.toISOString()
    };

    console.log('Post created successfully:', transformedPost);

    // Notificar a los suscriptores si el post se publicó
    if (status === 'published') {
      console.log('Post is published, notifying subscribers...');
      // Ejecutar en segundo plano para no bloquear la respuesta
      notifySubscribersAboutNewPost({
        id: newPost.id,
        title: newPost.title,
        content: newPost.content,
        excerpt: newPost.excerpt || undefined,
        category: newPost.category || undefined,
        author: {
          name: newPost.author.name || undefined,
          email: newPost.author.email || undefined
        }
      }).then(result => {
        if (result.success) {
          console.log('Subscribers notified successfully:', 'sent' in result ? `${result.sent}/${result.total}` : result.message);
        } else {
          console.error('Error notifying subscribers:', result.error);
        }
      }).catch(error => {
        console.error('Error in notification process:', error);
      });
    }

    return NextResponse.json({
      message: 'Post creado exitosamente',
      post: transformedPost
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
