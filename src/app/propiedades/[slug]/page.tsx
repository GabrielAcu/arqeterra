import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPropertyByIdOrSlug, getSettings } from '@/lib/db';
import {
  buildWhatsAppUrl,
  formatPropertyPrice,
  fullAddress,
  OP_LABELS,
} from '@/lib/format';
import PropertyGallery from '@/components/PropertyGallery';
import AvailabilityCalendar from '@/components/AvailabilityCalendar';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPropertyByIdOrSlug(slug);
  if (!p) return { title: 'Propiedad no encontrada' };

  const title = p.seoTitle || `${p.name} — ${OP_LABELS[p.op]}`;
  const description =
    p.seoDescription ||
    `${p.name} en ${fullAddress(p)}. ${formatPropertyPrice(p)}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: p.photos[0] ? [{ url: p.photos[0] }] : undefined,
      type: 'article',
      locale: 'es_AR',
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const [p, settings] = await Promise.all([
    getPropertyByIdOrSlug(slug),
    getSettings(),
  ]);

  if (!p) notFound();

  const addr = fullAddress(p);
  const mapQuery = encodeURIComponent(p.coords || addr);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.name,
    description: p.description,
    image: p.photos,
    address: {
      '@type': 'PostalAddress',
      streetAddress: p.address,
      addressLocality: p.locality,
      addressRegion: p.province,
      addressCountry: 'AR',
    },
    ...(p.salePrice
      ? {
          offers: {
            '@type': 'Offer',
            price: p.salePrice,
            priceCurrency: p.saleCur,
            availability: 'https://schema.org/InStock',
          },
        }
      : {}),
  };

  const specs: Array<{ label: string; value: string }> = [
    { label: 'Categoría', value: p.category },
    { label: 'Tipo', value: p.subType },
    { label: 'Operación', value: OP_LABELS[p.op] },
    { label: 'Dirección', value: addr },
    ...(p.totalAreaM2
      ? [{ label: 'Superficie total', value: `${p.totalAreaM2} m²` }]
      : []),
    ...(p.coveredAreaM2
      ? [{ label: 'Superficie cubierta', value: `${p.coveredAreaM2} m²` }]
      : []),
    ...(p.semiCoveredAreaM2
      ? [{ label: 'Sup. semicubierta', value: `${p.semiCoveredAreaM2} m²` }]
      : []),
    ...(p.rooms ? [{ label: 'Ambientes', value: String(p.rooms) }] : []),
    ...(p.bedrooms ? [{ label: 'Dormitorios', value: String(p.bedrooms) }] : []),
    ...(p.bathrooms ? [{ label: 'Baños', value: String(p.bathrooms) }] : []),
    ...(p.garages ? [{ label: 'Cocheras', value: String(p.garages) }] : []),
    ...(p.guests ? [{ label: 'Huéspedes', value: String(p.guests) }] : []),
    ...(p.orientation
      ? [{ label: 'Orientación', value: p.orientation }]
      : []),
    ...(p.condition ? [{ label: 'Estado', value: p.condition }] : []),
    ...(p.legal?.aptoCredito
      ? [{ label: 'Apto crédito', value: 'Sí' }]
      : []),
  ];

  const activeServices = Object.entries(p.services || {})
    .filter(([, enabled]) => enabled)
    .map(([key]) => {
      const map: Record<string, string> = {
        agua: 'Agua corriente',
        gas: 'Gas natural',
        electricidad: 'Electricidad',
        cloacas: 'Cloacas',
        internet: 'Internet',
        pavimento: 'Pavimento',
        alumbradoPublico: 'Alumbrado público',
      };
      return map[key] || key;
    });

  const waSaleHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hola, quiero consultar por la venta de ${p.name} (Arqueterra).`
  );

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/"
        className="inline-block text-verde font-semibold text-sm mb-3 hover:underline"
      >
        ← Volver a propiedades
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Columna izquierda: galería, videos y mapa */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          <PropertyGallery photos={p.photos} name={p.name} />

          {p.videos.length > 0 && (
            <div className="bg-blanco rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-verde">Videos</h2>
              {p.videos.map((v, idx) => {
                const yt = v.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
                if (yt) {
                  return (
                    <iframe
                      key={`${v}-${idx}`}
                      className="w-full aspect-video rounded-xl border-0 bg-black"
                      src={`https://www.youtube.com/embed/${yt[1]}`}
                      allowFullScreen
                      title={`Video ${idx + 1} de ${p.name}`}
                    />
                  );
                }
                if (/\.(mp4|webm|mov)(\?|$)/i.test(v)) {
                  return (
                    <video
                      key={`${v}-${idx}`}
                      className="w-full aspect-video rounded-xl bg-black"
                      controls
                      playsInline
                      src={v}
                    />
                  );
                }
                return (
                  <a
                    key={`${v}-${idx}`}
                    href={v}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sm font-semibold text-verde border border-verde rounded-xl px-4 py-2"
                  >
                    Ver video
                  </a>
                );
              })}
            </div>
          )}

          <div className="bg-blanco rounded-2xl p-4 sm:p-5 shadow-sm">
            <h2 className="text-lg font-bold text-verde mb-3">Ubicación</h2>
            <iframe
              className="w-full h-72 rounded-xl border-0"
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              loading="lazy"
              title={`Mapa de ${p.name}`}
            />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-xs font-semibold text-verde border border-verde rounded-lg px-3 py-1.5 hover:bg-verde hover:text-blanco transition-colors"
            >
              Abrir en Google Maps
            </a>
          </div>
        </div>

        {/* Columna derecha: ficha y disponibilidad */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          <div className="bg-blanco rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap gap-1.5 mb-2">
              <span className="bg-arena text-verde text-xs font-semibold px-2.5 py-1 rounded-md">
                {p.category}
              </span>
              <span className="bg-arena text-grafito text-xs font-semibold px-2.5 py-1 rounded-md">
                {OP_LABELS[p.op]}
              </span>
              {p.legal?.aptoCredito && (
                <span className="bg-verde/10 text-verde text-xs font-semibold px-2.5 py-1 rounded-md">
                  Apto crédito
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-verde leading-tight">
              {p.name}
            </h1>
            <p className="text-xs text-piedra mt-1">{addr}</p>

            {p.banner && (
              <div className="mt-3 rounded-xl bg-gradient-to-r from-cobre to-cobre-claro text-white font-semibold px-3.5 py-2.5 text-sm">
                Oportunidad para inversores
              </div>
            )}

            <p className="text-xl font-bold text-cobre mt-3">
              {formatPropertyPrice(p)}
            </p>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              {specs.map((s) => (
                <div key={s.label} className="bg-arena rounded-xl px-3 py-2">
                  <span className="block text-[11px] font-bold text-verde">
                    {s.label}
                  </span>
                  <span className="text-xs text-grafito">{s.value}</span>
                </div>
              ))}
            </div>

            {(p.features.length > 0 || activeServices.length > 0) && (
              <div className="mt-4">
                <h2 className="text-sm font-bold text-verde mb-2">
                  Comodidades y servicios
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...p.features, ...activeServices])).map(
                    (f) => (
                      <span
                        key={f}
                        className="bg-arena text-verde text-xs font-medium px-2.5 py-1 rounded-full"
                      >
                        {f}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-arena">
              <h2 className="text-sm font-bold text-verde mb-1.5">
                Descripción
              </h2>
              <p className="text-sm whitespace-pre-line leading-relaxed text-grafito">
                {p.description}
              </p>
            </div>

            {p.op !== 'alquiler' && (
              <a
                href={waSaleHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 block w-full text-center bg-verde hover:bg-verde-oscuro text-blanco font-semibold py-2.5 px-4 rounded-xl transition-colors"
              >
                Consultar compra por WhatsApp
              </a>
            )}
          </div>

          {p.op !== 'venta' && (
            <AvailabilityCalendar property={p} whatsapp={settings.whatsapp} />
          )}
        </div>
      </div>
    </div>
  );
}
