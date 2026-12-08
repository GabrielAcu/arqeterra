import type { Metadata } from 'next';
import { Dancing_Script, Montserrat } from 'next/font/google';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import AccessTrialGate from '@/components/AccessTrialGate';
import { isAccessTrialBlocked } from '@/lib/access-trial';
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

export async function generateMetadata(): Promise<Metadata> {
  if (isAccessTrialBlocked()) {
    return {
      title: 'Trial Period: Ended',
      description: 'Access suspended. Please contact the developer to reactivate this website.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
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
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isAccessTrialBlocked()) {
    return (
      <html lang="en">
        <body className="min-h-screen bg-[#161614] text-[#F5F5F0] antialiased m-0">
          <AccessTrialGate />
        </body>
      </html>
    );
  }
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
        <SiteHeader />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5">
          {children}
        </main>

        <SiteFooter />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
