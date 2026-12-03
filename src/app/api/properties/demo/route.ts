import { NextResponse } from 'next/server';
import { removeDemoProperties } from '@/lib/db';

export async function DELETE() {
  try {
    const removed = await removeDemoProperties();
    return NextResponse.json({ ok: true, removed });
  } catch (err) {
    console.error('DELETE /api/properties/demo error:', err);
    return NextResponse.json(
      { error: 'No se pudieron eliminar los ejemplos demo' },
      { status: 500 }
    );
  }
}
