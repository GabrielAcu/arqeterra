import type { Database } from '@/types/property';
import { DEMO_PROPERTIES } from './demo-properties';

// Cambiar a false (y borrar src/lib/demo-properties.ts) cuando terminen las pruebas
// para dejar únicamente las 2 propiedades reales (Calle 34 y Calle 8).
export const INCLUDE_DEMO_PROPERTIES = true;

function rangeDates(startIso: string, endIso: string): string[] {
  const dates: string[] = [];
  const cur = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  while (cur <= end) {
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const d = String(cur.getDate()).padStart(2, '0');
    dates.push(`${y}-${m}-${d}`);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

// Disponibilidad transcripta del cuaderno del propietario (temporada 2026/2027)
// Calle 34 N° 619:
// - Libre del 6 de diciembre al 8 de enero (ocupado 1-5 dic)
// - Libre del 21 al 30 de enero (ocupado 9-20 ene y 31 ene)
// - Libre desde el 6 de febrero 10hs y todo febrero (ocupado 1-5 feb)
const CALLE34_BOOKED = [
  ...rangeDates('2026-12-01', '2026-12-05'),
  ...rangeDates('2027-01-09', '2027-01-20'),
  ...rangeDates('2027-01-31', '2027-02-05'),
];

// Calle 8 N° 565:
// - Libre del 9 al 27 de diciembre (ocupado 1-8 dic y 28-31 dic)
// - Libre del 4 al 8 de enero (ocupado 1-3 ene)
// - Libre del 17 al 30 de enero (ocupado 9-16 ene y 31 ene)
// - Libre desde el 6 de febrero 10hs y todo febrero (ocupado 1-5 feb)
const CALLE8_BOOKED = [
  ...rangeDates('2026-12-01', '2026-12-08'),
  ...rangeDates('2026-12-28', '2027-01-03'),
  ...rangeDates('2027-01-09', '2027-01-16'),
  ...rangeDates('2027-01-31', '2027-02-05'),
];

const NOW = '2026-12-02T00:00:00.000Z';

export const SEED_DB: Database = {
  settings: {
    brandName: 'Arqeterra Bienes Raíces',
    whatsapp: '5491128745163',
    email: 'contacto@arqeterra.com.ar',
    pin: '1234',
    cityBase: 'Quilmes & Santa Teresita, Buenos Aires',
  },
  properties: [
    {
      id: 'calle34',
      slug: 'casa-y-2-deptos-en-block-calle-34-619-santa-teresita',
      name: 'Casa + 2 Deptos en block · Calle 34 N° 619',
      category: 'Urbano / Residencial',
      subType: 'Casa + Departamentos',
      op: 'ambas',
      salePrice: 60000,
      saleCur: 'USD',
      rentPrice: null,
      rentCur: 'ARS',
      rentUnit: 'día',
      guests: null,
      address: 'Calle 34 N° 619',
      locality: 'Santa Teresita',
      province: 'Buenos Aires',
      coords: '-36.5366941,-56.6968227',
      totalAreaM2: 110,
      coveredAreaM2: 93,
      semiCoveredAreaM2: null,
      rooms: 3,
      bedrooms: 2,
      bathrooms: 3,
      garages: 1,
      ageYears: null,
      orientation: 'Sur',
      condition: 'Muy bueno',
      features: [
        'Patio',
        'Parrilla',
        'Balcón',
        'Calefacción',
        '1 cochera',
        'Apto crédito',
        'Gas natural',
        'Cloacas',
        'Lavadero',
        'Terraza',
        'Espacio de guardado (~8 m²)',
      ],
      services: {
        agua: true,
        gas: true,
        electricidad: true,
        cloacas: true,
        internet: false,
        pavimento: false,
        alumbradoPublico: true,
      },
      legal: {
        escritura: true,
        planoAprobado: false,
        reglamentoCopropiedad: false,
        hipoteca: false,
        embargos: false,
        sucesion: false,
        aptoCredito: true,
      },
      description: `VENTA EN BLOCK OPORTUNIDAD!!

CASA EN PLANTA BAJA
- Cocina comedor
- 2 dormitorios
- Baño completo
- Patio con parrilla
- Lavadero
- Gas natural
- Cloacas
- Espacio vehicular

2 DPTOS DE DOS AMBIENTES (UNO EN PLANTA BAJA Y OTRO EN 1° PISO)
- Cocina comedor
- Baño completo
- Dormitorio
- Gas natural
- Cloacas
- Terraza
- Espacio de guardado de aprox. 8 m²

Ideal para inversores o renta temporaria. Consulte su propuesta.`,
      seoTitle: 'Venta y Alquiler en Santa Teresita | Casa + 2 Deptos en Block Calle 34 N° 619 — USD 60.000',
      seoDescription:
        'Oportunidad inversor en Santa Teresita: Casa en PB + 2 departamentos de 2 ambientes en block en Calle 34 N° 619. 110 m² totales, gas natural, cloacas, apto crédito. Venta USD 60.000 y alquiler temporario.',
      banner: true,
      published: true,
      photos: Array.from({ length: 24 }, (_, i) => {
        const num = String(i + 1).padStart(2, '0');
        return `https://staticbp.com/img/prop_new_b/650/00650980-${num}.jpg`;
      }),
      videos: ['https://www.youtube.com/shorts/iX3A_VHD_-U'],
      booked: CALLE34_BOOKED,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: 'calle8',
      slug: 'alquiler-temporario-calle-8-565-santa-teresita',
      name: 'Calle 8 N° 565',
      category: 'Urbano / Residencial',
      subType: 'Casa',
      op: 'alquiler',
      salePrice: null,
      saleCur: 'USD',
      rentPrice: 80000,
      rentCur: 'ARS',
      rentUnit: 'día',
      guests: null,
      address: 'Calle 8 N° 565',
      locality: 'Santa Teresita',
      province: 'Buenos Aires',
      coords: '',
      totalAreaM2: null,
      coveredAreaM2: null,
      semiCoveredAreaM2: null,
      rooms: null,
      bedrooms: null,
      bathrooms: null,
      garages: null,
      ageYears: null,
      orientation: '',
      condition: 'Muy bueno',
      features: [],
      services: {
        agua: true,
        gas: true,
        electricidad: true,
        cloacas: true,
        internet: false,
        pavimento: false,
        alumbradoPublico: true,
      },
      legal: {
        escritura: false,
        planoAprobado: false,
        reglamentoCopropiedad: false,
        hipoteca: false,
        embargos: false,
        sucesion: false,
        aptoCredito: false,
      },
      description: 'Alquiler temporario por día en Santa Teresita. Consultá fechas disponibles en el calendario.',
      seoTitle: 'Alquiler Temporario en Santa Teresita | Calle 8 N° 565 — Arqeterra',
      seoDescription:
        'Alquiler temporario por día en Calle 8 N° 565, Santa Teresita. Consultá disponibilidad en línea y reservá por WhatsApp con Arqeterra.',
      banner: false,
      published: true,
      photos: [],
      videos: [],
      booked: CALLE8_BOOKED,
      createdAt: NOW,
      updatedAt: NOW,
    },
    ...(INCLUDE_DEMO_PROPERTIES ? DEMO_PROPERTIES : []),
  ],
};
