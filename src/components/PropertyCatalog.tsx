'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Property, PropertyCategory } from '@/types/property';
import {
  formatPropertyPrice,
  fullAddress,
  OP_LABELS,
} from '@/lib/format';

const CATEGORIES: Array<'Todas' | PropertyCategory> = [
  'Todas',
  'Residencial',
  'Campos y chacras',
  'Industrial',
  'Logística',
];

const PLACEHOLDER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#A59C8E"/><text x="50%" y="50%" fill="#FFFCF6" font-family="sans-serif" font-size="32" text-anchor="middle">Fotos próximamente</text></svg>'
  );

export default function PropertyCatalog({
  properties,
}: {
  properties: Property[];
}) {
  const [category, setCategory] = useState<'Todas' | PropertyCategory>('Todas');
  const [opFilter, setOpFilter] = useState<'todas' | 'venta' | 'alquiler'>(
    'todas'
  );

  const filtered = properties.filter((p) => {
    const matchCat = category === 'Todas' || p.category === category;
    const matchOp =
      opFilter === 'todas' ||
      p.op === opFilter ||
      p.op === 'ambas';
    return matchCat && matchOp;
  });

  return (
    <section id="propiedades" className="scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-verde text-blanco border-verde'
                  : 'bg-blanco text-grafito border-piedra/60 hover:border-verde'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 bg-blanco p-1 rounded-xl border border-piedra/30 text-xs font-semibold">
          {(['todas', 'venta', 'alquiler'] as const).map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => setOpFilter(op)}
              className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer transition-colors ${
                opFilter === op
                  ? 'bg-cobre text-white'
                  : 'text-grafito hover:bg-arena'
              }`}
            >
              {op === 'todas' ? 'Todas' : op}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-piedra bg-blanco rounded-2xl p-8 text-center">
          No hay propiedades en esta categoría todavía.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <Link
              key={p.id}
              href={`/propiedades/${p.slug}`}
              className="group bg-blanco rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-piedra overflow-hidden">
                <img
                  src={p.photos[0] || PLACEHOLDER_SVG}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  loading="lazy"
                />
                {p.banner && (
                  <span className="absolute top-3 left-0 bg-cobre text-white text-xs font-semibold px-3 py-1.5 rounded-r-lg shadow">
                    Oportunidad inversor
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <span className="bg-arena text-verde text-xs font-semibold px-2.5 py-0.5 rounded-md">
                    {p.category}
                  </span>
                  <span className="bg-arena text-grafito text-xs font-medium px-2.5 py-0.5 rounded-md">
                    {OP_LABELS[p.op]}
                  </span>
                </div>

                <h2 className="font-bold text-verde text-lg leading-snug mb-1">
                  {p.name}
                </h2>
                <p className="text-xs text-piedra mb-2">{fullAddress(p)}</p>

                <p className="font-bold text-cobre text-sm mt-auto pt-2">
                  {formatPropertyPrice(p)}
                </p>

                <div className="text-xs text-grafito/80 mt-1 flex flex-wrap gap-2">
                  {p.totalAreaM2 ? <span>{p.totalAreaM2} m²</span> : null}
                  {p.bedrooms ? <span>· {p.bedrooms} dorm.</span> : null}
                  {p.bathrooms ? <span>· {p.bathrooms} baños</span> : null}
                  {p.legal?.aptoCredito ? <span>· Apto crédito</span> : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
