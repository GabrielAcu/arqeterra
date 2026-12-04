'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP } from '@/lib/format';

export default function FloatingWhatsApp() {
  const pathname = usePathname();

  // No tapar la barra fija inferior del panel Admin
  if (pathname?.startsWith('/admin')) return null;

  const href = buildWhatsAppUrl(
    DEFAULT_WHATSAPP,
    'Hola! Quiero consultar con Arqeterra Bienes Raíces.'
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm px-4 py-3 rounded-full shadow-lg hover:scale-105 transition-transform"
    >
      <MessageCircle className="w-5 h-5 fill-current" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
