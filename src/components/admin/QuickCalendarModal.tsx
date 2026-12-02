'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Download, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import type { Property } from '@/types/property';
import { api } from '@/lib/api-client';
import {
  isoDate,
  MONTH_NAMES,
  SEASON_MONTHS,
} from '@/lib/format';
import { computeFreeRanges } from '@/components/AvailabilityCalendar';
import {
  downloadCalendarImage,
  shareCalendarImage,
} from '@/lib/calendar-image';

export default function QuickCalendarModal({
  property,
  whatsapp,
  onClose,
  onBookedChange,
}: {
  property: Property;
  whatsapp: string;
  onClose: () => void;
  onBookedChange: (booked: string[]) => void;
}) {
  const [booked, setBooked] = useState<string[]>(property.booked);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle'
  );
  const [sharingImg, setSharingImg] = useState(false);
  const [shareNote, setShareNote] = useState('');

  const today = useMemo(() => {
    const d = new Date();
    return isoDate(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const freeRanges = useMemo(
    () => computeFreeRanges(booked, today),
    [booked, today]
  );

  async function toggleDay(dateIso: string) {
    // Actualización optimista inmediata para el celular
    const exists = booked.includes(dateIso);
    const optimistic = exists
      ? booked.filter((d) => d !== dateIso)
      : [...booked, dateIso].sort();
    setBooked(optimistic);
    onBookedChange(optimistic);
    setStatus('saving');

    try {
      const res = await api.toggleBookedDate(property.id, dateIso);
      setBooked(res.booked);
      onBookedChange(res.booked);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  async function handleShareImage() {
    setSharingImg(true);
    setShareNote('');
    try {
      const result = await shareCalendarImage({ ...property, booked });
      if (result === 'downloaded') {
        setShareNote(
          'Se descargó la imagen del almanaque lista para adjuntar en WhatsApp.'
        );
      }
    } catch {
      alert('No se pudo generar la imagen del almanaque.');
    } finally {
      setSharingImg(false);
    }
  }

  async function handleDownloadImage() {
    setSharingImg(true);
    try {
      await downloadCalendarImage({ ...property, booked });
    } catch {
      alert('No se pudo descargar la imagen del almanaque.');
    } finally {
      setSharingImg(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-verde">
            Almanaque de reservas
          </h1>
          <p className="text-xs text-piedra">{property.name}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 border border-verde text-verde font-semibold text-sm px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <X className="w-4 h-4" />
          Volver
        </button>
      </div>

      {/* Estado de guardado automático por AJAX */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-blanco rounded-2xl p-3.5 shadow-sm">
        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-[#166534]">
            <i className="w-4 h-4 rounded bg-[#DCFCE7] border border-[#86EFAC] inline-block" />
            Libre (tocar para reservar)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#991B1B]">
            <i className="w-4 h-4 rounded bg-[#FEE2E2] border border-[#FCA5A5] inline-block" />
            Reservado (tocar para liberar)
          </span>
        </div>

        <span className="text-xs font-semibold">
          {status === 'saving' && (
            <span className="text-cobre">Guardando...</span>
          )}
          {status === 'saved' && (
            <span className="text-[#166534] inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Guardado automático
            </span>
          )}
          {status === 'error' && (
            <span className="text-alerta">Error al guardar</span>
          )}
        </span>
      </div>

      {/* Almanaque interactivo */}
      <div className="bg-blanco rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {SEASON_MONTHS.map(({ y, m }) => {
            const offset = (new Date(y, m, 1).getDay() + 6) % 7;
            const days = new Date(y, m + 1, 0).getDate();
            return (
              <div key={`${y}-${m}`}>
                <h2 className="font-bold text-verde text-sm mb-2">
                  {MONTH_NAMES[m]} {y}
                </h2>
                <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-piedra mb-1">
                  {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: offset }).map((_, i) => (
                    <span key={`e-${i}`} />
                  ))}
                  {Array.from({ length: days }, (_, i) => {
                    const d = i + 1;
                    const k = isoDate(y, m, d);
                    const isBooked = booked.includes(k);
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => toggleDay(k)}
                        className={`aspect-square rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          isBooked
                            ? 'bg-[#FEE2E2] text-[#991B1B] line-through border-[#FCA5A5]'
                            : 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] hover:bg-[#BBF7D0]'
                        }`}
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
      </div>

      {/* Resumen automático de fechas libres */}
      <div className="bg-blanco rounded-2xl p-4 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-verde">
          Así quedan tus fechas libres:
        </h3>
        {freeRanges.length > 0 ? (
          <ul className="text-sm text-[#166534] space-y-1">
            {freeRanges.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-piedra">Sin fechas libres en el período.</p>
        )}

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={sharingImg}
            onClick={handleShareImage}
            className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-1.5 bg-cobre hover:bg-cobre-claro text-white font-semibold py-2.5 px-4 rounded-xl text-sm cursor-pointer disabled:opacity-50"
          >
            <ImageIcon className="w-4 h-4" />
            {sharingImg
              ? 'Generando imagen...'
              : 'Enviar almanaque (imagen)'}
          </button>
          <button
            type="button"
            disabled={sharingImg}
            onClick={handleDownloadImage}
            className="inline-flex items-center justify-center gap-1.5 border border-cobre text-cobre font-semibold py-2.5 px-3.5 rounded-xl text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Descargar PNG
          </button>
          <Link
            href={`/propiedades/${property.slug}#almanaque`}
            className="inline-flex items-center justify-center gap-1.5 border border-verde text-verde font-semibold py-2.5 px-4 rounded-xl text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            Ver como cliente
          </Link>
        </div>
        {shareNote && (
          <p className="text-xs font-semibold text-verde">{shareNote}</p>
        )}
      </div>
    </div>
  );
}
