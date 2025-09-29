import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const now = new Date().toISOString()
  
  // Main pages with higher priority
  const mainPages = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${base}/pricing`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${base}/traders`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${base}/homeowners`, lastModified: now, changeFrequency: 'weekly' as const, priority: 0.8 },
  ]
  
  // Service pages
  const services = ['plumbing', 'electrical', 'heating', 'building', 'painting', 'roofing']
  const servicePages = services.map(service => ({
    url: `${base}/services/${service}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7
  }))
  
  // Area pages for Manchester and surrounding areas
  const areas = [
    'manchester-city-centre', 'chorlton', 'didsbury', 'fallowfield', 'withington',
    'rusholme', 'hulme', 'ancoats', 'northern-quarter', 'castlefield',
    'salford', 'stretford', 'old-trafford', 'urmston', 'altrincham'
  ]
  const areaPages = areas.map(area => ({
    url: `${base}/areas/${area}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.6
  }))
  
  // Information pages
  const infoPages = [
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.5 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.5 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${base}/cookies`, lastModified: now, changeFrequency: 'yearly' as const, priority: 0.3 },
  ]
  
  return [
    ...mainPages,
    ...servicePages,
    ...areaPages,
    ...infoPages
  ]
}
