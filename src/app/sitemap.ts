import type { MetadataRoute } from 'next';
import { getPublishedProperties } from '@/lib/db';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://arqueterra.com.ar';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const properties = await getPublishedProperties();

  const propertyUrls: MetadataRoute.Sitemap = properties.map((p) => ({
    url: `${BASE_URL}/propiedades/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...propertyUrls,
  ];
}
