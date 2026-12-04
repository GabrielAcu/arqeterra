import { Award, MapPin, ShieldCheck, Youtube } from 'lucide-react';
import { getPublishedProperties, getSettings } from '@/lib/db';
import { buildWhatsAppUrl, DEFAULT_PHONE_DISPLAY } from '@/lib/format';
import { DIVISION_LIST, DIVISIONS } from '@/lib/divisions';
import ArqeterraLogo from '@/components/ArqeterraLogo';
import ArqeterraWordmark from '@/components/ArqeterraWordmark';
import PropertyCatalog from '@/components/PropertyCatalog';
import AppraisalSection from '@/components/AppraisalSection';
import { YOUTUBE_CHANNEL_URL } from '@/components/SiteFooter';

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
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#061F1B] via-[#0B3330] to-[#1E2528] text-blanco p-6 sm:p-10 border-b-4 border-[#D9A44E] shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-7">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <ArqeterraLogo className="w-20 h-20 sm:w-24 sm:h-24 shrink-0" />
            <h1 className="sr-only">ARQETERRA Bienes Raíces</h1>
            <ArqeterraWordmark size="lg" />
          </div>

          <div className="flex justify-center lg:justify-end lg:pr-4">
            <p className="-rotate-3 lg:-rotate-6 font-script font-bold text-3xl sm:text-4xl leading-tight text-center lg:text-right text-[#E83E8C] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
              Conectamos oportunidades,
              <span className="block -mt-1">creamos futuro.</span>
            </p>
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
            href="#tasaciones"
            className="border border-[#D9A44E] text-[#F3D28B] hover:bg-white/10 font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            Tasar mi propiedad
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-arena/50 hover:bg-white/10 text-blanco font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            WhatsApp {DEFAULT_PHONE_DISPLAY}
          </a>
        </div>
      </section>

      {/* Catálogo con buscador */}
      <PropertyCatalog properties={properties} />

      {/* Tasaciones interactivas (estilo L.J. Ramos) */}
      <AppraisalSection whatsapp={settings.whatsapp} />

      {/* Sobre Arqeterra + Canal oficial de YouTube */}
      <section
        id="nosotros"
        className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        <div className="lg:col-span-7 bg-blanco rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-2xl font-bold text-verde">
            Sobre Arqeterra Bienes Raíces
          </h2>
          <p className="text-sm text-grafito/85 leading-relaxed">
            Acompañamos a familias, productores rurales, comercios e industrias
            en operaciones de compra, venta, inversión y alquiler temporario,
            combinando trato directo con gestión transparente.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="bg-arena/70 rounded-xl p-3">
              <Award className="w-5 h-5 text-cobre mb-1.5" />
              <p className="text-xs font-bold text-verde">
                Martillero Matriculado
              </p>
              <p className="text-[11px] text-grafito/75">
                Acuña Velázquez Jorge · Corredor Inmobiliario
              </p>
            </div>
            <div className="bg-arena/70 rounded-xl p-3">
              <ShieldCheck className="w-5 h-5 text-cobre mb-1.5" />
              <p className="text-xs font-bold text-verde">
                Respaldo y Claridad
              </p>
              <p className="text-[11px] text-grafito/75">
                Almanaque en vivo y comprobantes formales de seña y reserva
              </p>
            </div>
            <div className="bg-arena/70 rounded-xl p-3">
              <MapPin className="w-5 h-5 text-cobre mb-1.5" />
              <p className="text-xs font-bold text-verde">Cobertura Regional</p>
              <p className="text-[11px] text-grafito/75">
                Quilmes, Santa Teresita, Partido de La Costa y Bs. As.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#1C1F22] to-[#0B3330] text-blanco p-6 shadow-sm flex flex-col justify-between gap-4 border-b-4 border-[#FF0000]">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white bg-[#FF0000] px-3 py-1 rounded-full">
              <Youtube className="w-4 h-4" />
              Canal Oficial
            </span>
            <h2 className="text-xl font-bold text-[#FFFCF6]">
              Recorré nuestras propiedades en video
            </h2>
            <p className="text-sm text-arena/85 leading-relaxed">
              Mirá recorridos reales, novedades y oportunidades de inversión en
              nuestro canal de YouTube <strong>@Arqeterra</strong>.
            </p>
          </div>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#FF0000] hover:bg-[#DC2626] text-white font-bold py-3 px-5 rounded-xl transition-colors"
          >
            <Youtube className="w-5 h-5" />
            Ir a YouTube @Arqeterra
          </a>
        </div>
      </section>

      {/* CTA de Contacto */}
      <section
        id="contacto"
        className="scroll-mt-24 bg-grafito text-arena rounded-2xl p-6 sm:p-8 text-center"
      >
        <h2 className="text-2xl font-bold text-blanco mb-2">Contacto directo</h2>
        <p className="text-sm sm:text-base text-arena/85 max-w-lg mx-auto mb-4">
          Escribinos por WhatsApp al{' '}
          <strong className="text-blanco">{DEFAULT_PHONE_DISPLAY}</strong> para
          coordinar visitas, tasaciones o reservar tu fecha.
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
