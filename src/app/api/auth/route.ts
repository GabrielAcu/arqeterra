import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { pin } = (await req.json()) as { pin?: string };
    const settings = await getSettings();
    if (!pin || pin.trim() !== settings.pin) {
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida' }, { status: 400 });
  }
}
