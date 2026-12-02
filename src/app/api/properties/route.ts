import { NextRequest, NextResponse } from 'next/server';
import {
  createProperty,
  getAllProperties,
  getPublishedProperties,
} from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const includeAll = req.nextUrl.searchParams.get('all') === '1';
    const properties = includeAll
      ? await getAllProperties()
      : await getPublishedProperties();
    return NextResponse.json(properties);
  } catch (err) {
    console.error('GET /api/properties error:', err);
    return NextResponse.json(
      { error: 'No se pudieron cargar las propiedades' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.name || !String(body.name).trim()) {
      return NextResponse.json(
        { error: 'El nombre de la propiedad es obligatorio' },
        { status: 400 }
      );
    }

    const created = await createProperty({
      name: String(body.name).trim(),
      category: body.category || 'Urbano / Residencial',
      subType: body.subType || 'Casa',
      op: body.op || 'venta',
      salePrice: body.salePrice ?? null,
      saleCur: body.saleCur || 'USD',
      rentPrice: body.rentPrice ?? null,
      rentCur: body.rentCur || 'ARS',
      rentUnit: body.rentUnit || 'día',
      guests: body.guests ?? null,
      address: body.address || '',
      locality: body.locality || '',
      province: body.province || 'Buenos Aires',
      coords: body.coords || '',
      totalAreaM2: body.totalAreaM2 ?? null,
      coveredAreaM2: body.coveredAreaM2 ?? null,
      semiCoveredAreaM2: body.semiCoveredAreaM2 ?? null,
      rooms: body.rooms ?? null,
      bedrooms: body.bedrooms ?? null,
      bathrooms: body.bathrooms ?? null,
      garages: body.garages ?? null,
      ageYears: body.ageYears ?? null,
      orientation: body.orientation || '',
      condition: body.condition || 'Muy bueno',
      features: Array.isArray(body.features) ? body.features : [],
      services: body.services || {
        agua: false,
        gas: false,
        electricidad: false,
        cloacas: false,
        internet: false,
        pavimento: false,
        alumbradoPublico: false,
      },
      legal: body.legal || {
        escritura: false,
        planoAprobado: false,
        reglamentoCopropiedad: false,
        hipoteca: false,
        embargos: false,
        sucesion: false,
        aptoCredito: false,
      },
      description: body.description || '',
      seoTitle: body.seoTitle || '',
      seoDescription: body.seoDescription || '',
      banner: Boolean(body.banner),
      published: body.published !== false,
      photos: Array.isArray(body.photos) ? body.photos : [],
      videos: Array.isArray(body.videos) ? body.videos : [],
      booked: Array.isArray(body.booked) ? body.booked : [],
      appraisal: body.appraisal || {},
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error('POST /api/properties error:', err);
    return NextResponse.json(
      { error: 'No se pudo crear la propiedad' },
      { status: 500 }
    );
  }
}
