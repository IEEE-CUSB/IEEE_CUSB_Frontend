import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.VITE_SITE_URL || 'https://ieeecusb.org';

// Only public, indexable static routes from router config
const staticRoutes = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/about', priority: '0.8', changefreq: 'monthly' },
    { path: '/committees', priority: '0.8', changefreq: 'monthly' },
    { path: '/events', priority: '0.9', changefreq: 'weekly' },
    { path: '/workshops', priority: '0.9', changefreq: 'weekly' },
    { path: '/awards', priority: '0.7', changefreq: 'yearly' },
    { path: '/join', priority: '0.8', changefreq: 'monthly' },
];

// Optional: Fetch dynamic public IDs (/events/:id, /workshops/:id, /v/:id)
async function getDynamicRoutes() {
    const apiUrl = process.env.VITE_API_URL;
    if (!apiUrl) return [];

    try {
        // Uncomment and adjust endpoints once ready:
        // const [eventsRes, workshopsRes] = await Promise.all([
        //   fetch(`${apiUrl}/events`),
        //   fetch(`${apiUrl}/workshops`),
        // ]);
        // const events = await eventsRes.json();
        // const workshops = await workshopsRes.json();
        //
        // return [
        //   ...events.map((e) => ({ path: `/events/${e.id}`, priority: '0.7', changefreq: 'weekly' })),
        //   ...workshops.map((w) => ({ path: `/workshops/${w.id}`, priority: '0.7', changefreq: 'weekly' })),
        // ];
        return [];
    } catch (error) {
        console.warn('⚠️ Skipping dynamic sitemap routes:', error.message);
        return [];
    }
}

async function generateSitemap() {
    const dynamicRoutes = await getDynamicRoutes();
    const allRoutes = [...staticRoutes, ...dynamicRoutes];
    const today = new Date().toISOString().split('T')[0];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
    .map(
        route => `  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    )
    .join('\n')}
</urlset>`;

    const outputPath = path.resolve('public', 'sitemap.xml');
    fs.writeFileSync(outputPath, xml, 'utf-8');
    console.log(
        `✅ Sitemap generated at ${outputPath} with ${allRoutes.length} URLs.`
    );
}

generateSitemap();
