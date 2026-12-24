import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAuth } from '@/lib/middleware';
import { AUTHOR_PERMISSIONS } from '@/lib/permissions';

// PUT /api/home-comments/[id] - Actualizar un home comment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await withAuth(request, AUTHOR_PERMISSIONS.MODERATE_OWN_COMMENTS);
    if (auth instanceof NextResponse) return auth;

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json(
        { error: 'El estado es requerido' },
        { status: 400 }
      );
    }

    const comment = await prisma.homeComment.update({
      where: { id },
      data: { status: status.toUpperCase() }
    });

    return NextResponse.json(comment);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Comentario no encontrado' },
        { status: 404 }
      );
    }
    console.error('Error updating home comment:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

// DELETE /api/home-comments/[id] - Eliminar un home comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await withAuth(request, AUTHOR_PERMISSIONS.MODERATE_OWN_COMMENTS);
    if (auth instanceof NextResponse) return auth;

    const { id } = await params;

    // Eliminar también las respuestas asociadas
    await prisma.homeComment.deleteMany({
      where: {
        OR: [
          { id },
          { parentId: id }
        ]
      }
    });

    return NextResponse.json({ message: 'Comentario eliminado' });
  } catch (error: any) {
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: 'Comentario no encontrado' },
        { status: 404 }
      );
    }
    console.error('Error deleting home comment:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
