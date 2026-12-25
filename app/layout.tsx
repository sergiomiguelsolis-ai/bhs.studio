import type { Metadata, Viewport } from 'next';
import './globals.css';
import { seo, contact, packages } from '@/data/studio';

export const metadata: Metadata = {
  title: seo.title,
  description: seo.description,
  openGraph: { title: seo.title, description: seo.description, type: 'website', locale: 'es_MX' },
  icons: { icon: 'favicon.svg' },
};

export const viewport: Viewport = { themeColor: '#0A0A0A', width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': ['LocalBusiness', 'RecordingStudio'],
  name: 'Beach House Studio',
  description: seo.description,
  url: seo.url,
  telephone: contact.phone,
  email: contact.email,
  priceRange: contact.priceRange,
  address: { '@type': 'PostalAddress', streetAddress: contact.address, addressLocality: contact.city, addressRegion: 'Baja California', addressCountry: 'MX' },
  openingHours: contact.hours,
  sameAs: contact.socials.map((s) => s.href),
  makesOffer: packages.items.map((p) => ({ '@type': 'Offer', name: p.name, description: p.subtitle, priceCurrency: 'MXN', price: p.price.replace(/[^\d.]/g, '') || undefined })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
