import { getPublishedProperties, getSettings } from '@/lib/db';
import { buildWhatsAppUrl } from '@/lib/format';
import { DIVISION_LIST, DIVISIONS } from '@/lib/divisions';
import ArqeterraLogo from '@/components/ArqeterraLogo';
import ArqeterraWordmark from '@/components/ArqeterraWordmark';
import PropertyCatalog from '@/components/PropertyCatalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [properties, settings] = await Promise.all([
    getPublishedProperties(),
    getSettings(),
  ]);

  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    'Hola, quiero consultar por una propiedad de Arqeterra Bienes Raíces.'
  );

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#061F1B] via-[#0B3330] to-[#1E2528] text-blanco p-6 sm:p-10 border-b-4 border-[#D9A44E] shadow-md">
        {/* Cabecera de marca + Leyenda en diagonal del otro lado con color en contraste */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-7">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 text-center sm:text-left">
            <ArqeterraLogo className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 shadow-xl ring-2 ring-[#D9A44E]/60" />
            <h1 className="sr-only">ARQETERRA Bienes Raíces</h1>
            <ArqeterraWordmark size="lg" />
          </div>

          {/* Leyenda en diagonal del otro lado con color contrastante */}
          <div className="flex justify-center lg:justify-end">
            <div className="-rotate-3 lg:-rotate-6 bg-gradient-to-r from-[#EFE6D6] to-[#F8F1E4] text-[#072621] border-l-4 border-[#D9A44E] rounded-xl px-5 py-3 shadow-lg max-w-xs sm:max-w-sm">
              <p className="font-brand font-bold uppercase tracking-[0.14em] text-xs sm:text-sm leading-snug text-center lg:text-right">
                Conectamos oportunidades,
                <span className="block text-[#B8733A] mt-0.5">
                  creamos futuro.
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Referencia visual rápida de los 3 colores de división */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
          {DIVISION_LIST.map((divId) => {
            const theme = DIVISIONS[divId];
            return (
              <a
                key={divId}
                href="#propiedades"
                className="flex items-start gap-2.5 rounded-xl bg-white/10 hover:bg-white/15 p-3 transition-colors"
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full mt-1 shrink-0 ring-2 ring-white/40 ${theme.dotClass}`}
                />
                <div className="leading-snug">
                  <span className="block font-bold text-sm text-blanco">
                    {theme.shortLabel}
                  </span>
                  <span className="block text-[11px] text-arena/80">
                    {theme.subtitle}
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="#propiedades"
            className="bg-cobre hover:bg-cobre-claro text-white font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Ver propiedades
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-arena/50 hover:bg-white/10 text-blanco font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Hablar por WhatsApp
          </a>
        </div>
      </section>

      <PropertyCatalog properties={properties} />

      <section
        id="contacto"
        className="bg-grafito text-arena rounded-2xl p-6 sm:p-8 text-center"
      >
        <h2 className="text-2xl font-bold text-blanco mb-2">Contacto</h2>
        <p className="text-sm sm:text-base text-arena/85 max-w-lg mx-auto mb-4">
          Escribinos para coordinar una visita, recibir una tasación o consultar
          disponibilidad de alquiler temporario.
        </p>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-cobre hover:bg-cobre-claro text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          Consultar por WhatsApp
        </a>
      </section>
    </div>
  );
}
