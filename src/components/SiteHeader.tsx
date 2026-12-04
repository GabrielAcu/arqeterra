'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, MessageCircle, X, Youtube } from 'lucide-react';
import ArqeterraLogo from '@/components/ArqeterraLogo';
import ArqeterraWordmark from '@/components/ArqeterraWordmark';
import {
  buildWhatsAppUrl,
  DEFAULT_PHONE_DISPLAY,
  DEFAULT_WHATSAPP,
} from '@/lib/format';
import { YOUTUBE_CHANNEL_URL } from '@/components/SiteFooter';

const NAV_LINKS = [
  { href: '/#propiedades', label: 'Propiedades' },
  { href: '/#tasaciones', label: 'Tasaciones' },
  { href: '/#nosotros', label: 'Nosotros' },
  { href: '/#contacto', label: 'Contacto' },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const tapCount = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const waHref = buildWhatsAppUrl(
    DEFAULT_WHATSAPP,
    'Hola! Quiero consultar con Arqeterra Bienes Raíces.'
  );

  // Acceso oculto para el dueño: 5 toques seguidos en el logo abren /admin
  function handleLogoTap(e: React.MouseEvent) {
    tapCount.current += 1;
    if (tapTimer.current) clearTimeout(tapTimer.current);
    if (tapCount.current >= 5) {
      e.preventDefault();
      tapCount.current = 0;
      setOpen(false);
      router.push('/admin');
      return;
    }
    tapTimer.current = setTimeout(() => {
      tapCount.current = 0;
    }, 1800);
  }

  return (
    <header className="sticky top-0 z-30 bg-[#072621] text-blanco border-b-4 border-[#D9A44E] shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link
          href="/"
          onClick={handleLogoTap}
          className="flex items-center gap-2.5 group"
        >
          <ArqeterraLogo className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
          <ArqeterraWordmark size="sm" />
        </Link>

        {/* Navegación Desktop (sin botón Admin visible) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-arena hover:text-[#D9A44E] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-cobre hover:bg-cobre-claro px-3.5 py-2 text-white font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
        </nav>

        {/* Botón hamburguesa en celular */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#D9A44E]/50 text-[#FFFCF6] hover:bg-white/10 cursor-pointer transition-colors"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Menú desplegable móvil */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#061F1B] px-4 py-4 space-y-2 shadow-xl">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3.5 py-3 text-base font-semibold text-[#FFFCF6] hover:bg-white/10 transition-colors"
            >
              {item.label}
            </Link>
          ))}

          <div className="pt-2 mt-2 border-t border-white/10 flex flex-col gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-white font-bold py-3 px-4 text-sm"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              WhatsApp {DEFAULT_PHONE_DISPLAY}
            </a>
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF0000]/90 text-white font-bold py-2.5 px-4 text-sm"
            >
              <Youtube className="w-4 h-4" />
              YouTube @Arqeterra
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
