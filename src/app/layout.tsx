import type { Metadata } from 'next';
import Link from 'next/link';
import ArqueterraLogo from '@/components/ArqueterraLogo';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://arqueterra.com.ar';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/icon.svg',
  },
  title: {
    default:
      'ARQUETERRA · Arqueterra Bienes Raíces | Urbano, Campos y Chacras, Industria y Comercio',
    template: '%s | Arqueterra Bienes Raíces',
  },
  description:
    'Arqueterra Bienes Raíces: división Urbano / Residencial, Campos y Chacras (cultivo, crianza, countries y quintas) e Industria y Comercio (naves industriales, galpones, locales y tinglados).',
  keywords: [
    'Arqueterra',
    'Arqueterra Bienes Raíces',
    'inmobiliaria Santa Teresita',
    'alquiler temporario Santa Teresita',
    'campos de cultivo y crianza',
    'naves industriales y galpones',
    'venta en block',
    'oportunidad inversores',
  ],
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: 'Arqueterra Bienes Raíces',
    title: 'ARQUETERRA · Arqueterra Bienes Raíces',
    description:
      'Urbano / Residencial, Campos y Chacras e Industria y Comercio. Desarrollamos el futuro, potenciamos valor.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Arqueterra Bienes Raíces',
    url: SITE_URL,
    description:
      'Urbano / Residencial, Campos y Chacras e Industria y Comercio. Venta, inversiones y alquileres temporarios.',
    areaServed: [
      'Quilmes, Buenos Aires',
      'Santa Teresita, Buenos Aires',
      'Partido de La Costa',
      'Provincia de Buenos Aires',
    ],
  };

  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-arena text-grafito antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <header className="sticky top-0 z-30 bg-verde text-blanco border-b-4 border-cobre shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <ArqueterraLogo className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 shadow-sm" />
              <div className="leading-none">
                <span className="block font-black text-2xl sm:text-3xl tracking-wider uppercase text-blanco group-hover:text-cobre-claro transition-colors">
                  ARQUETERRA
                </span>
                <span className="block text-[11px] sm:text-xs font-medium tracking-[0.2em] uppercase text-arena/90 mt-0.5">
                  Bienes Raíces
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-3 sm:gap-5 text-sm font-medium">
              <Link
                href="/#propiedades"
                className="text-arena hover:text-cobre-claro transition-colors hidden sm:inline"
              >
                Propiedades
              </Link>
              <Link
                href="/#contacto"
                className="text-arena hover:text-cobre-claro transition-colors hidden sm:inline"
              >
                Contacto
              </Link>
              <Link
                href="/admin"
                className="rounded-lg bg-cobre px-3.5 py-2 text-white font-semibold hover:bg-cobre-claro transition-colors"
              >
                Admin
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5">
          {children}
        </main>

        <footer className="text-center text-xs text-piedra py-6 px-4 border-t border-piedra/25 mt-8">
          © {new Date().getFullYear()} Arqueterra Bienes Raíces · Desarrollamos
          el futuro, potenciamos valor.
        </footer>
      </body>
    </html>
  );
}
