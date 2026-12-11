import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.VITE_SITE_URL || 'https://ieeecusb.org';
// Same variable the app itself uses (src/shared/config/api.config.ts)
const API_URL = process.env.VITE_API_BASE_URL?.replace(/\/$/, '');
const PAGE_SIZE = 100;
const MAX_PAGES = 50; // safety stop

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

/**
 * Pulls the list of items out of an API response. Handles both shapes the
 * backend uses:
 *   paginated: { data: { data: [...], totalPages } }   (events, workshops)
 *   plain:     { data: [...] }                         (vacancies)
 * (/workshops also sends the same list as `items`; we read `data`.)
 */
function extractPage(body) {
    const payload = body?.data;
    if (Array.isArray(payload)) return { items: payload, totalPages: 1 };
    if (Array.isArray(payload?.data)) {
        return { items: payload.data, totalPages: payload.totalPages ?? 1 };
    }
    throw new Error('unexpected response shape');
}

/** Fetches every page of a public list endpoint. */
async function fetchAll(endpoint) {
    const items = [];
    let page = 1;
    let totalPages = 1;

    do {
        const res = await fetch(
            `${API_URL}${endpoint}?page=${page}&limit=${PAGE_SIZE}`
        );
        if (!res.ok) throw new Error(`${endpoint} returned HTTP ${res.status}`);
        const result = extractPage(await res.json());
        items.push(...result.items);
        totalPages = result.totalPages;
        page++;
    } while (page <= totalPages && page <= MAX_PAGES);

    return items;
}

const toDate = value =>
    value ? new Date(value).toISOString().split('T')[0] : undefined;

/**
 * Each source is fetched on its own, so one failing endpoint
 * doesn't drop the others from the sitemap.
 */
async function getRoutesFor(name, endpoint, toRoute) {
    try {
        const items = await fetchAll(endpoint);
        const routes = items.filter(item => item?.id).flatMap(toRoute);
        console.log(`   ${name}: ${routes.length} URLs`);
        return routes;
    } catch (error) {
        console.warn(`⚠️ Skipping ${name} in sitemap:`, error.message);
        return [];
    }
}

// Dynamic public pages: /events/:id, /workshops/:id, /v/:id
async function getDynamicRoutes() {
    if (!API_URL) {
        console.warn(
            '⚠️ VITE_API_BASE_URL is not set: sitemap will only contain static pages.'
        );
        return [];
    }

    const groups = await Promise.all([
        getRoutesFor('events', '/events', e => ({
            path: `/events/${e.id}`,
            priority: '0.7',
            changefreq: 'weekly',
            lastmod: toDate(e.updated_at),
        })),
        getRoutesFor('workshops', '/workshops', w => ({
            path: `/workshops/${w.id}`,
            priority: '0.7',
            changefreq: 'weekly',
            lastmod: toDate(w.updated_at),
        })),
        // Only open vacancies; /v/:id is the canonical URL (see VacancyDetailsPage)
        getRoutesFor('vacancies', '/recruitment/vacancies', v =>
            v.is_open === false
                ? []
                : [
                      {
                          path: `/v/${v.id}`,
                          priority: '0.6',
                          changefreq: 'weekly',
                          lastmod: toDate(v.updated_at),
                      },
                  ]
        ),
    ]);

    return groups.flat();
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
    <lastmod>${route.lastmod || today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    )
    .join('\n')}
</urlset>
`;

    const outputPath = path.resolve('public', 'sitemap.xml');
    fs.writeFileSync(outputPath, xml, 'utf-8');
    console.log(
        `✅ Sitemap generated at ${outputPath} with ${allRoutes.length} URLs.`
    );
}

generateSitemap();
