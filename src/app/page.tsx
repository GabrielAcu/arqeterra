import { getPublishedProperties, getSettings } from '@/lib/db';
import { buildWhatsAppUrl } from '@/lib/format';
import { DIVISION_LIST, DIVISIONS } from '@/lib/divisions';
import ArqueterraLogo from '@/components/ArqueterraLogo';
import PropertyCatalog from '@/components/PropertyCatalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [properties, settings] = await Promise.all([
    getPublishedProperties(),
    getSettings(),
  ]);

  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    'Hola, quiero consultar por una propiedad de Arqueterra Bienes Raíces.'
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-verde-oscuro via-verde to-grafito text-blanco p-6 sm:p-10 border-b-4 border-cobre shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
          <ArqueterraLogo className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 shadow-lg" />
          <div>
            <h1 className="text-4xl sm:text-6xl font-black tracking-wider uppercase leading-none text-blanco">
              ARQUETERRA
            </h1>
            <p className="text-cobre-claro text-base sm:text-xl font-semibold tracking-[0.22em] uppercase mt-1">
              Bienes Raíces
            </p>
          </div>
        </div>

        <p className="text-arena/90 max-w-2xl text-sm sm:text-base mb-5">
          Desarrollamos el futuro, potenciamos valor. Encontrá tu propiedad por
          división a simple vista:
        </p>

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
