import { NextRequest, NextResponse } from 'next/server';
import {
  deleteProperty,
  getPropertyByIdOrSlug,
  updateProperty,
} from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const property = await getPropertyByIdOrSlug(id);
  if (!property) {
    return NextResponse.json(
      { error: 'Propiedad no encontrada' },
      { status: 404 }
    );
  }
  return NextResponse.json(property);
}

export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await updateProperty(id, body);
    if (!updated) {
      return NextResponse.json(
        { error: 'Propiedad no encontrada' },
        { status: 404 }
      );
    }
    return NextResponse.json(updated);
  } catch (err) {
    console.error('PUT /api/properties/[id] error:', err);
    return NextResponse.json(
      { error: 'No se pudo actualizar la propiedad' },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const ok = await deleteProperty(id);
  if (!ok) {
    return NextResponse.json(
      { error: 'Propiedad no encontrada' },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
