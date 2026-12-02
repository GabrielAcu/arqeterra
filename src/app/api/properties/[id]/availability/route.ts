import { NextRequest, NextResponse } from 'next/server';
import { getPropertyByIdOrSlug, updateProperty } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const { date } = (await req.json()) as { date?: string };
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'Fecha inválida' }, { status: 400 });
    }

    const prop = await getPropertyByIdOrSlug(id);
    if (!prop) {
      return NextResponse.json(
        { error: 'Propiedad no encontrada' },
        { status: 404 }
      );
    }

    const exists = prop.booked.includes(date);
    const booked = exists
      ? prop.booked.filter((d) => d !== date)
      : [...prop.booked, date].sort();

    await updateProperty(prop.id, { booked });
    return NextResponse.json({ booked });
  } catch (err) {
    console.error('PATCH /api/properties/[id]/availability error:', err);
    return NextResponse.json(
      { error: 'No se pudo actualizar la disponibilidad' },
      { status: 500 }
    );
  }
}
