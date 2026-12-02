import { getPublishedProperties, getSettings } from '@/lib/db';
import { buildWhatsAppUrl } from '@/lib/format';
import PropertyCatalog from '@/components/PropertyCatalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [properties, settings] = await Promise.all([
    getPublishedProperties(),
    getSettings(),
  ]);

  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    'Hola, quiero consultar por una propiedad de Arqueterra.'
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-verde-oscuro via-verde to-grafito text-blanco p-6 sm:p-10 border-b-4 border-cobre shadow-sm">
        <p className="text-cobre-claro uppercase tracking-[0.2em] text-xs font-semibold mb-2">
          Arqueterra · by Altaterra Bienes Raíces
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold leading-tight mb-3">
          Desarrollamos el futuro,
          <br />
          potenciamos valor.
        </h1>
        <p className="text-arena/90 max-w-xl text-sm sm:text-base mb-5">
          Residencial, campos y chacras, industrial y logística. Inversiones,
          ventas y alquileres temporarios en Buenos Aires y la Costa Atlántica.
        </p>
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
