'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Property, PropertyCategory } from '@/types/property';
import { formatPropertyPrice, fullAddress, OP_LABELS } from '@/lib/format';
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

type SortOrder = 'default' | 'price-asc' | 'price-desc';

function comparablePrice(p: Property): number | null {
  if (p.salePrice != null) return p.saleCur === 'USD' ? p.salePrice * 1200 : p.salePrice;
  if (p.rentPrice != null) return p.rentCur === 'USD' ? p.rentPrice * 1200 : p.rentPrice;
  return null;
}

export default function PropertyCatalog({
  properties,
}: {
  properties: Property[];
}) {
  const [category, setCategory] = useState<'Todas' | PropertyCategory>('Todas');
  const [opFilter, setOpFilter] = useState<'todas' | 'venta' | 'alquiler'>(
    'todas'
  );
  const [subType, setSubType] = useState<string>('Todos');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('default');

  const availableSubtypes = useMemo(() => {
    if (category !== 'Todas') return DIVISIONS[category].subtypes;
    return Array.from(new Set(properties.map((p) => p.subType))).sort();
  }, [category, properties]);

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const list = properties.filter((p) => {
      const normCat = normalizeCategory(p.category);
      if (category !== 'Todas' && normCat !== category) return false;
      if (opFilter !== 'todas' && p.op !== opFilter && p.op !== 'ambas') {
        return false;
      }
      if (subType !== 'Todos' && p.subType !== subType) return false;
      if (q) {
        const haystack = [
          p.name,
          p.address,
          p.locality,
          p.province,
          p.subType,
          p.category,
          p.description,
          ...(p.features || []),
        ]
          .join(' ')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'default') return list;
    return [...list].sort((a, b) => {
      const pa = comparablePrice(a);
      const pb = comparablePrice(b);
      if (pa == null && pb == null) return 0;
      if (pa == null) return 1;
      if (pb == null) return -1;
      return sort === 'price-asc' ? pa - pb : pb - pa;
    });
  }, [properties, category, opFilter, subType, query, sort]);

  const hasActiveFilters =
    category !== 'Todas' ||
    opFilter !== 'todas' ||
    subType !== 'Todos' ||
    query.trim() !== '' ||
    sort !== 'default';

  function resetFilters() {
    setCategory('Todas');
    setOpFilter('todas');
    setSubType('Todos');
    setQuery('');
    setSort('default');
  }

  return (
    <section id="propiedades" className="scroll-mt-24 space-y-4">
      {/* Barra de buscador inteligente (estilo portal líder) */}
      <div className="bg-blanco rounded-2xl p-3.5 sm:p-4 shadow-sm border border-piedra/25 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Texto libre */}
          <div className="relative md:col-span-6">
            <Search className="w-4 h-4 text-piedra absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ubicación, calle o palabra clave (ej. Santa Teresita, galpón, piscina)..."
              aria-label="Buscar propiedades"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-piedra/50 bg-white text-sm focus:outline-none focus:border-verde"
            />
          </div>

          {/* Subtipo */}
          <div className="md:col-span-3">
            <select
              value={subType}
              onChange={(e) => setSubType(e.target.value)}
              aria-label="Filtrar por tipo de inmueble"
              className="w-full px-3 py-2.5 rounded-xl border border-piedra/50 bg-white text-sm focus:outline-none focus:border-verde"
            >
              <option value="Todos">Todos los tipos</option>
              {availableSubtypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Ordenar */}
          <div className="md:col-span-3 flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-piedra shrink-0 hidden sm:block" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOrder)}
              aria-label="Ordenar resultados"
              className="w-full px-3 py-2.5 rounded-xl border border-piedra/50 bg-white text-sm focus:outline-none focus:border-verde"
            >
              <option value="default">Destacadas</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
            </select>
          </div>
        </div>

        {/* Chips de División con colores + Operación */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory('Todas');
                setSubType('Todos');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                category === 'Todas'
                  ? 'bg-verde text-blanco border-verde shadow-sm'
                  : 'bg-white text-grafito border-piedra/60 hover:border-verde'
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
                  onClick={() => {
                    setCategory(divId);
                    setSubType('Todos');
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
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

          <div className="flex gap-1 bg-arena p-1 rounded-xl text-xs font-semibold">
            {(['todas', 'venta', 'alquiler'] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setOpFilter(op)}
                className={`px-3 py-1.5 rounded-lg capitalize cursor-pointer transition-colors ${
                  opFilter === op
                    ? 'bg-cobre text-white'
                    : 'text-grafito hover:bg-blanco'
                }`}
              >
                {op === 'todas' ? 'Todas' : op}
              </button>
            ))}
          </div>
        </div>

        {/* Contador y limpiar */}
        <div className="flex items-center justify-between text-xs text-piedra pt-1 border-t border-arena">
          <span>
            Mostrando <strong className="text-verde">{filtered.length}</strong>{' '}
            {filtered.length === 1 ? 'propiedad' : 'propiedades'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-cobre font-semibold hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Grilla de tarjetas */}
      {filtered.length === 0 ? (
        <div className="text-piedra bg-blanco rounded-2xl p-8 text-center space-y-3">
          <p>No encontramos propiedades con esos filtros.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="bg-verde text-blanco text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer"
          >
            Ver todas las propiedades
          </button>
        </div>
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
