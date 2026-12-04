'use client';

import { useState } from 'react';
import { Calculator, Send } from 'lucide-react';
import type { PropertyCategory } from '@/types/property';
import { DIVISION_LIST, DIVISIONS } from '@/lib/divisions';
import { buildWhatsAppUrl } from '@/lib/format';

export default function AppraisalSection({ whatsapp }: { whatsapp: string }) {
  const [goal, setGoal] = useState<'Vender' | 'Alquilar' | 'Tasar'>('Tasar');
  const [division, setDivision] = useState<PropertyCategory>(
    'Urbano / Residencial'
  );
  const [location, setLocation] = useState('');
  const [size, setSize] = useState('');
  const [ownerName, setOwnerName] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      `Hola Arqeterra! Quiero *${goal.toLowerCase()}* una propiedad:`,
      `• División: ${division}`,
      `• Ubicación: ${location.trim() || 'A confirmar'}`,
      `• Superficie / detalle: ${size.trim() || 'A confirmar'}`,
      `• Mi nombre: ${ownerName.trim() || 'No indicado'}`,
    ];
    window.open(buildWhatsAppUrl(whatsapp, lines.join('\n')), '_blank');
  }

  return (
    <section
      id="tasaciones"
      className="scroll-mt-24 bg-blanco rounded-2xl p-6 sm:p-8 shadow-sm border-t-4 border-[#D9A44E]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cobre bg-arena px-3 py-1 rounded-full">
            <Calculator className="w-3.5 h-3.5" />
            Tasaciones Profesionales
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-verde leading-tight">
            ¿Querés vender, alquilar o conocer el valor real de tu propiedad?
          </h2>
          <p className="text-sm text-grafito/80 leading-relaxed">
            Completá estos datos en 30 segundos y un{' '}
            <strong>Martillero Público y Corredor Inmobiliario</strong> de
            Arqeterra te responde directo por WhatsApp con una evaluación
            personalizada.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-arena/60 rounded-2xl p-4 sm:p-5 space-y-3.5"
        >
          {/* 1. Qué querés hacer */}
          <div>
            <span className="block text-xs font-bold text-verde mb-1.5">
              1. ¿Qué necesitás hacer?
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['Tasar', 'Vender', 'Alquilar'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGoal(g)}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-colors ${
                    goal === g
                      ? 'bg-verde text-blanco border-verde'
                      : 'bg-white text-grafito border-piedra/40'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* 2. División */}
          <div>
            <span className="block text-xs font-bold text-verde mb-1.5">
              2. ¿Qué tipo de propiedad es?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DIVISION_LIST.map((divId) => {
                const theme = DIVISIONS[divId];
                const active = division === divId;
                return (
                  <button
                    key={divId}
                    type="button"
                    onClick={() => setDivision(divId)}
                    className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                      active ? theme.chipActiveClass : theme.chipInactiveClass
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        active ? 'bg-white' : theme.dotClass
                      }`}
                    />
                    <span className="truncate">{theme.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Datos básicos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              className="rounded-xl border border-piedra/50 bg-white p-2.5 text-sm"
              placeholder="Localidad / Dirección"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <input
              className="rounded-xl border border-piedra/50 bg-white p-2.5 text-sm"
              placeholder="Superficie (m² o ha)"
              value={size}
              onChange={(e) => setSize(e.target.value)}
            />
            <input
              className="rounded-xl border border-piedra/50 bg-white p-2.5 text-sm"
              placeholder="Tu nombre"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-cobre hover:bg-cobre-claro text-white font-bold py-3 px-5 rounded-xl cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" />
            Solicitar tasación por WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
}
