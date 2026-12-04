import Link from 'next/link';
import { Mail, MapPin, Phone, Youtube } from 'lucide-react';
import ArqeterraLogo from '@/components/ArqeterraLogo';
import ArqeterraWordmark from '@/components/ArqeterraWordmark';
import { DIVISION_LIST, DIVISIONS } from '@/lib/divisions';
import {
  buildWhatsAppUrl,
  DEFAULT_PHONE_DISPLAY,
  DEFAULT_WHATSAPP,
} from '@/lib/format';

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@Arqeterra';

export default function SiteFooter() {
  const waHref = buildWhatsAppUrl(
    DEFAULT_WHATSAPP,
    'Hola, quiero hacer una consulta a Arqeterra Bienes Raíces.'
  );

  return (
    <footer className="bg-[#072621] text-arena border-t-4 border-[#D9A44E] mt-12">
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Columna 1: Marca, slogan y zonas */}
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <ArqeterraLogo className="w-11 h-11 shrink-0" />
            <ArqeterraWordmark size="sm" />
          </Link>
          <p className="font-script text-2xl text-[#E83E8C] leading-tight">
            Conectamos oportunidades, creamos futuro.
          </p>
          <p className="text-xs text-arena/75 leading-relaxed">
            Asesoramiento inmobiliario integral en operaciones residenciales,
            rurales, industriales y alquileres temporarios.
          </p>
          <p className="text-xs text-arena/80 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#D9A44E] shrink-0 mt-0.5" />
            <span>Quilmes · Santa Teresita · Partido de La Costa · Bs. As.</span>
          </p>
        </div>

        {/* Columna 2: Divisiones */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D9A44E] mb-3">
            Divisiones
          </h3>
          <ul className="space-y-2 text-sm">
            {DIVISION_LIST.map((divId) => {
              const theme = DIVISIONS[divId];
              return (
                <li key={divId}>
                  <Link
                    href="/#propiedades"
                    className="inline-flex items-center gap-2 text-arena/85 hover:text-[#FFFCF6] transition-colors"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${theme.dotClass}`}
                    />
                    <span>{theme.shortLabel}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/#propiedades"
                className="text-arena/85 hover:text-[#FFFCF6] transition-colors"
              >
                Alquiler temporario
              </Link>
            </li>
          </ul>
        </div>

        {/* Columna 3: Enlaces rápidos */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D9A44E] mb-3">
            Enlaces rápidos
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href="/#propiedades"
                className="text-arena/85 hover:text-[#FFFCF6] transition-colors"
              >
                Propiedades
              </Link>
            </li>
            <li>
              <Link
                href="/#tasaciones"
                className="text-arena/85 hover:text-[#FFFCF6] transition-colors"
              >
                Tasaciones
              </Link>
            </li>
            <li>
              <Link
                href="/#nosotros"
                className="text-arena/85 hover:text-[#FFFCF6] transition-colors"
              >
                Sobre Arqeterra
              </Link>
            </li>
            <li>
              <Link
                href="/#contacto"
                className="text-arena/85 hover:text-[#FFFCF6] transition-colors"
              >
                Contacto
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="text-arena/70 hover:text-[#D9A44E] transition-colors"
              >
                Acceso Administración
              </Link>
            </li>
          </ul>
        </div>

        {/* Columna 4: Contacto y Redes */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D9A44E]">
            Contacto y Redes
          </h3>

          <div className="space-y-2 text-sm">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[#FFFCF6] font-semibold hover:text-[#D9A44E] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#D9A44E] shrink-0" />
              <span>WhatsApp: {DEFAULT_PHONE_DISPLAY}</span>
            </a>
            <a
              href="mailto:contacto@arqeterra.com.ar"
              className="flex items-center gap-2 text-arena/85 hover:text-[#FFFCF6] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#D9A44E] shrink-0" />
              <span>contacto@arqeterra.com.ar</span>
            </a>
          </div>

          <div className="pt-1">
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#FF0000]/90 hover:bg-[#FF0000] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors shadow-sm"
            >
              <Youtube className="w-4 h-4" />
              <span>YouTube @Arqeterra</span>
            </a>
          </div>

          <p className="text-[11px] text-arena/70 pt-1 leading-snug">
            <strong className="text-arena/90">Acuña Velázquez Jorge</strong>
            <br />
            Martillero Público y Corredor Inmobiliario
          </p>
        </div>
      </div>

      {/* Banda inferior legal + copyright */}
      <div className="border-t border-white/10 bg-[#051B17]">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-arena/65 text-center sm:text-left">
          <p>
            La disponibilidad, medidas y precios publicados son orientativos y
            están sujetos a posibles modificaciones sin previo aviso.
          </p>
          <p className="shrink-0">
            © {new Date().getFullYear()} Arqeterra Bienes Raíces · Todos los
            derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
