import { useLocation } from 'react-router-dom';

interface SEOProps {
    title: string;
    description: string;
    canonical?: string;
    type?: 'website' | 'article';
    image?: string;
    noIndex?: boolean;
}

const SITE_NAME = 'IEEE CUSB - Cairo University Student Branch';
const DEFAULT_TITLE = `${SITE_NAME} | Advancing Technology for Humanity`;
const BASE_URL = import.meta.env.VITE_SITE_URL || 'https://ieeecusb.org';

export function SEO({
    title,
    description,
    canonical,
    type = 'website',
    image = '/og-default.png',
    noIndex = false,
}: SEOProps) {
    const { pathname } = useLocation();

    const fullTitle = !title || title === 'IEEE CUSB' ? DEFAULT_TITLE : `${title} | IEEE CUSB`;
    const cleanPath = pathname === '/' ? '' : pathname.replace(/\/$/, '');
    const resolvedCanonical = canonical || `${BASE_URL}${cleanPath}`;
    const resolvedImage = image.startsWith('http')
        ? image
        : `${BASE_URL}${image}`;

    return (
        <>
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={resolvedCanonical} />

            {noIndex && <meta name="robots" content="noindex, nofollow" />}

            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:type" content={type} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={resolvedCanonical} />
            <meta property="og:image" content={resolvedImage} />

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={resolvedImage} />
        </>
    );
}
