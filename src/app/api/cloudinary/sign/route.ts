import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      {
        configured: false,
        error:
          'Cloudinary todavía no está configurado en el servidor. Cargá CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en .env.local o en Vercel (mientras tanto podés pegar links de YouTube o Shorts).',
      },
      { status: 200 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      resourceType?: 'video' | 'image';
    };
    const resourceType = body.resourceType === 'image' ? 'image' : 'video';
    const folder =
      resourceType === 'video' ? 'arqueterra/videos' : 'arqueterra/photos';
    const timestamp = Math.floor(Date.now() / 1000);

    // Firma SHA-1 oficial de Cloudinary (parámetros ordenados alfabéticamente)
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash('sha1')
      .update(paramsToSign + apiSecret)
      .digest('hex');

    return NextResponse.json({
      configured: true,
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
      resourceType,
    });
  } catch (err) {
    console.error('POST /api/cloudinary/sign error:', err);
    return NextResponse.json(
      { configured: false, error: 'No se pudo generar la firma de subida' },
      { status: 500 }
    );
  }
}
