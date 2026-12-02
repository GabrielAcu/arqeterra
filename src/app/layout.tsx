import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://arqueterra.com.ar';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Arqueterra · Altaterra Bienes Raíces | Venta y Alquiler en Buenos Aires y la Costa',
    template: '%s | Arqueterra · Altaterra',
  },
  description:
    'Arqueterra by Altaterra Bienes Raíces: propiedades residenciales, campos y chacras, industrial y logística. Venta, inversiones y alquiler temporario en Santa Teresita, Quilmes y Buenos Aires.',
  keywords: [
    'inmobiliaria Santa Teresita',
    'alquiler temporario Santa Teresita',
    'venta propiedades Santa Teresita',
    'inmobiliaria Quilmes',
    'Altaterra Bienes Raíces',
    'Arqueterra',
    'venta en block',
    'oportunidad inversores',
  ],
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: 'Arqueterra · by Altaterra',
    title: 'Arqueterra · Altaterra Bienes Raíces',
    description:
      'Desarrollamos el futuro, potenciamos valor. Propiedades residenciales, industriales, logística y alquileres temporarios.',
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
    name: 'Arqueterra · by Altaterra Bienes Raíces',
    url: SITE_URL,
    description:
      'Desarrollamos el futuro, potenciamos valor. Residencial, campos y chacras, industrial y logística.',
    areaServed: ['Quilmes, Buenos Aires', 'Santa Teresita, Buenos Aires', 'Partido de La Costa'],
  };

  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col bg-arena text-grafito antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <header className="sticky top-0 z-30 bg-verde text-blanco border-b-4 border-cobre shadow-sm">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <Link href="/" className="leading-tight">
              <span className="block font-bold text-xl tracking-wide">
                Arqueterra
              </span>
              <span className="block text-[11px] text-arena/85">
                by Altaterra Bienes Raíces
              </span>
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link
                href="/#propiedades"
                className="text-arena hover:text-cobre-claro transition-colors"
              >
                Propiedades
              </Link>
              <Link
                href="/#contacto"
                className="text-arena hover:text-cobre-claro transition-colors"
              >
                Contacto
              </Link>
              <Link
                href="/admin"
                className="rounded-lg bg-cobre px-3 py-1.5 text-white hover:bg-cobre-claro transition-colors"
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
          © {new Date().getFullYear()} Arqueterra · Altaterra Bienes Raíces ·
          Desarrollamos el futuro, potenciamos valor.
        </footer>
      </body>
    </html>
  );
}
