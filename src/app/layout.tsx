import type { Metadata } from 'next';
import Link from 'next/link';
import { Dancing_Script, Montserrat } from 'next/font/google';
import ArqeterraLogo from '@/components/ArqeterraLogo';
import ArqeterraWordmark from '@/components/ArqeterraWordmark';
import SiteFooter from '@/components/SiteFooter';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-montserrat',
  display: 'swap',
});

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-dancing',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://arqeterra.com.ar';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/assets/logo-arqeterra.png',
  },
  title: {
    default:
      'ARQETERRA · Arqeterra Bienes Raíces | Urbano, Campos y Chacras, Industria y Comercio',
    template: '%s | Arqeterra Bienes Raíces',
  },
  description:
    'Arqeterra Bienes Raíces: división Urbano / Residencial, Campos y Chacras (cultivo, crianza, countries y quintas) e Industria y Comercio (naves industriales, galpones, locales y tinglados).',
  keywords: [
    'Arqeterra',
    'Arqeterra Bienes Raíces',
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
    siteName: 'Arqeterra Bienes Raíces',
    title: 'ARQETERRA · Arqeterra Bienes Raíces',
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
    name: 'Arqeterra Bienes Raíces',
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
    <html lang="es" className={`${montserrat.variable} ${dancingScript.variable}`}>
      <body className="min-h-screen flex flex-col bg-arena text-grafito antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <header className="sticky top-0 z-30 bg-[#072621] text-blanco border-b-4 border-[#D9A44E] shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <ArqeterraLogo className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
              <ArqeterraWordmark size="sm" />
            </Link>

            <nav className="flex items-center gap-3 sm:gap-5 text-sm font-medium">
              <Link
                href="/#propiedades"
                className="text-arena hover:text-cobre-claro transition-colors hidden sm:inline"
              >
                Propiedades
              </Link>
              <Link
                href="/#tasaciones"
                className="text-arena hover:text-cobre-claro transition-colors hidden md:inline"
              >
                Tasaciones
              </Link>
              <Link
                href="/#nosotros"
                className="text-arena hover:text-cobre-claro transition-colors hidden md:inline"
              >
                Nosotros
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

        <SiteFooter />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
