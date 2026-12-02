'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Property, PropertyCategory } from '@/types/property';
import {
  formatPropertyPrice,
  fullAddress,
  OP_LABELS,
} from '@/lib/format';
import {
  DIVISION_LIST,
  DIVISIONS,
  getDivisionTheme,
  normalizeCategory,
} from '@/lib/divisions';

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
    const normCat = normalizeCategory(p.category);
    const matchCat = category === 'Todas' || normCat === category;
    const matchOp =
      opFilter === 'todas' || p.op === opFilter || p.op === 'ambas';
    return matchCat && matchOp;
  });

  return (
    <section id="propiedades" className="scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('Todas')}
            className={`px-3.5 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
              category === 'Todas'
                ? 'bg-verde text-blanco border-verde shadow-sm'
                : 'bg-blanco text-grafito border-piedra/60 hover:border-verde'
            }`}
          >
            Todas
          </button>

          {DIVISION_LIST.map((divId) => {
            const theme = DIVISIONS[divId];
            const active = category === divId;
            return (
              <button
                key={divId}
                type="button"
                onClick={() => setCategory(divId)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
                  active ? theme.chipActiveClass : theme.chipInactiveClass
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    active ? 'bg-white' : theme.dotClass
                  }`}
                />
                {theme.shortLabel}
              </button>
            );
          })}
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
          No hay propiedades cargadas en esta división todavía.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => {
            const theme = getDivisionTheme(p.category);
            return (
              <Link
                key={p.id}
                href={`/propiedades/${p.slug}`}
                className={`group bg-blanco rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col ${theme.borderTopClass}`}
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
                  <span
                    className={`absolute bottom-2.5 left-2.5 text-[11px] font-bold px-2.5 py-1 rounded-full shadow ${theme.badgeClass}`}
                  >
                    {theme.shortLabel}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${theme.softBgClass}`}
                    >
                      {p.subType}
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
            );
          })}
        </div>
      )}
    </section>
  );
}
