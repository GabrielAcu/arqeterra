'use client';

import { useMemo, useState } from 'react';
import type { Property } from '@/types/property';
import {
  addDays,
  buildWhatsAppUrl,
  formatDateAr,
  formatMoney,
  isoDate,
  MONTH_NAMES,
  nightsBetween,
  SEASON_MONTHS,
} from '@/lib/format';

export function computeFreeRanges(booked: string[], todayIso: string): string[] {
  const bookedSet = new Set(booked);
  const ranges: string[] = [];
  let s: string | null = null;
  let prev: string | null = null;
  for (let k = '2026-12-01'; k <= '2027-03-31'; k = addDays(k, 1)) {
    const free = k >= todayIso && !bookedSet.has(k);
    if (free) {
      if (!s) s = k;
      prev = k;
    } else if (s && prev) {
      ranges.push(`${formatDateAr(s)} al ${formatDateAr(prev)}`);
      s = null;
    }
  }
  if (s && prev) ranges.push(`${formatDateAr(s)} al ${formatDateAr(prev)}`);
  return ranges;
}

export default function AvailabilityCalendar({
  property,
  whatsapp,
}: {
  property: Property;
  whatsapp: string;
}) {
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);

  const today = useMemo(() => {
    const d = new Date();
    return isoDate(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const bookedSet = useMemo(() => new Set(property.booked), [property.booked]);
  const freeRanges = useMemo(
    () => computeFreeRanges(property.booked, today),
    [property.booked, today]
  );

  function hasBlockedBetween(a: string, b: string) {
    for (let k = a; k < b; k = addDays(k, 1)) {
      if (bookedSet.has(k) || k < today) return true;
    }
    return false;
  }

  function pickDay(k: string) {
    if (start && !end) {
      if (k === start) {
        setStart(null);
        setEnd(null);
      } else if (k > start) {
        if (hasBlockedBetween(start, k)) {
          alert('Hay fechas reservadas en ese rango. Elegí otras fechas.');
          setStart(k);
          setEnd(null);
        } else {
          setEnd(k);
        }
      } else {
        setStart(k);
        setEnd(null);
      }
    } else {
      setStart(k);
      setEnd(null);
    }
  }

  const nights = start && end ? nightsBetween(start, end) : 0;
  const total =
    nights > 0 && property.rentPrice != null
      ? nights * property.rentPrice
      : null;

  function consultWhatsApp() {
    let text = `Hola! Quiero consultar por ${property.name} (Arqueterra).`;
    if (start && end) {
      text += ` Llegada ${formatDateAr(start)} y salida ${formatDateAr(end)} (${nights} noches).`;
    }
    window.open(buildWhatsAppUrl(whatsapp, text), '_blank');
  }

  async function shareAvailability() {
    const text =
      `Disponibilidad de ${property.name} (Arqueterra):\n` +
      (freeRanges.length
        ? freeRanges.map((r) => `• ${r}`).join('\n')
        : 'Sin fechas libres en el período.');

    if (navigator.share) {
      try {
        await navigator.share({ title: property.name, text });
        return;
      } catch {
        // fallback to WhatsApp
      }
    }
    window.open(buildWhatsAppUrl(whatsapp, text), '_blank');
  }

  return (
    <div
      id="almanaque"
      className="bg-blanco rounded-2xl p-4 sm:p-5 shadow-sm scroll-mt-24"
    >
      <h2 className="text-lg font-bold text-verde mb-2">
        Almanaque de disponibilidad
      </h2>

      {/* Resumen visual de rangos libres */}
      {freeRanges.length > 0 && (
        <div className="bg-[#DCFCE7]/70 border border-[#86EFAC] rounded-xl p-3 mb-3">
          <p className="text-xs font-bold text-[#166534] mb-1">
            Fechas libres disponibles:
          </p>
          <ul className="text-xs text-[#166534] space-y-0.5">
            {freeRanges.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3 text-xs mb-3 font-medium">
        <span className="inline-flex items-center gap-1.5">
          <i className="w-3.5 h-3.5 rounded bg-[#DCFCE7] border border-[#86EFAC] inline-block" />
          Disponible
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-3.5 h-3.5 rounded bg-[#FEE2E2] border border-[#FCA5A5] inline-block" />
          Reservado
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-3.5 h-3.5 rounded bg-cobre inline-block" />
          Tu selección
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SEASON_MONTHS.map(({ y, m }) => {
          const offset = (new Date(y, m, 1).getDay() + 6) % 7;
          const days = new Date(y, m + 1, 0).getDate();
          return (
            <div key={`${y}-${m}`}>
              <h3 className="font-semibold text-verde text-sm mb-1.5">
                {MONTH_NAMES[m]} {y}
              </h3>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-piedra mb-1">
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {Array.from({ length: offset }).map((_, i) => (
                  <span key={`e-${i}`} />
                ))}
                {Array.from({ length: days }, (_, i) => {
                  const d = i + 1;
                  const k = isoDate(y, m, d);
                  const past = k < today;
                  const booked = bookedSet.has(k);
                  const selected =
                    (start && end && k >= start && k <= end) || start === k;
                  const disabled = past || booked;

                  let cls =
                    'aspect-square rounded-lg text-xs font-semibold border transition-colors ';
                  if (selected) {
                    cls += 'bg-cobre text-white border-cobre shadow-sm';
                  } else if (booked) {
                    cls +=
                      'bg-[#FEE2E2] text-[#991B1B] line-through border-[#FCA5A5] cursor-not-allowed';
                  } else if (past) {
                    cls +=
                      'bg-white text-grafito/30 border-arena cursor-not-allowed';
                  } else {
                    cls +=
                      'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] hover:bg-[#BBF7D0] cursor-pointer';
                  }

                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={disabled}
                      onClick={() => pickDay(k)}
                      className={cls}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-arena rounded-xl p-3 mt-4 text-sm">
        {!start ? (
          <p>Tocá el día de llegada y después el día de salida en el almanaque.</p>
        ) : !end ? (
          <p>
            Llegada: <strong>{formatDateAr(start)}</strong>. Ahora tocá el día
            de salida.
          </p>
        ) : (
          <div>
            <p>
              <strong>{formatDateAr(start)}</strong> →{' '}
              <strong>{formatDateAr(end)}</strong> · {nights}{' '}
              {nights === 1 ? 'noche' : 'noches'}
            </p>
            {total != null ? (
              <p className="text-base font-bold text-verde mt-1">
                Total estimado: {formatMoney(total, property.rentCur)}
              </p>
            ) : (
              <p className="text-cobre font-semibold mt-1">
                Precio de alquiler a consultar
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5 mt-3">
        <button
          type="button"
          onClick={consultWhatsApp}
          className="flex-1 min-w-[180px] bg-cobre hover:bg-cobre-claro text-white font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition-colors"
        >
          Consultar por WhatsApp
        </button>
        <button
          type="button"
          onClick={shareAvailability}
          className="border-2 border-verde text-verde hover:bg-verde hover:text-blanco font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition-colors"
        >
          Compartir disponibilidad
        </button>
      </div>
    </div>
  );
}
