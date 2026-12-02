import { NextRequest, NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/lib/db';

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json(settings);
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await updateSettings({
      whatsapp: typeof body.whatsapp === 'string' ? body.whatsapp.trim() : undefined,
      email: typeof body.email === 'string' ? body.email.trim() : undefined,
      pin: typeof body.pin === 'string' && body.pin.trim() ? body.pin.trim() : undefined,
      brandName: typeof body.brandName === 'string' ? body.brandName.trim() : undefined,
      cityBase: typeof body.cityBase === 'string' ? body.cityBase.trim() : undefined,
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: 'No se pudo guardar la configuración' },
      { status: 500 }
    );
  }
}
