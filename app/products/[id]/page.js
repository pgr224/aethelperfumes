import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import { getSizeOptions, COLLECTION_DISCOUNT_MIN_ITEMS, COLLECTION_DISCOUNT_RATE } from '@/lib/pricing';
import { SITE_URL, SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

function parseImages(raw) {
    if (Array.isArray(raw)) return raw;
    try {
        return JSON.parse(raw || '[]');
    } catch {
        return [];
    }
}

async function loadProduct(id) {
    if (/^\d+$/.test(String(id))) {
        return prisma.product.findUnique({
            where: { id: parseInt(id, 10) },
            include: { category: true },
        });
    }
    return prisma.product.findUnique({
        where: { slug: String(id) },
        include: { category: true },
    });
}

export async function generateMetadata({ params }) {
    const { id } = await params;
    try {
        const product = await loadProduct(id);
        if (!product) {
            return {
                title: 'Product Not Found',
                robots: { index: false, follow: true },
            };
        }
        const images = parseImages(product.images);
        const ogImage = images[0] || '/aethel_hero.png';
        const canonicalPath = `/products/${product.slug}`;
        const desc = product.shortDesc
            ? `${product.name} — ${product.shortDesc}. ${product.description}`.slice(0, 160)
            : (product.description || '').slice(0, 160);

        return {
            title: product.name,
            description: desc,
            alternates: {
                canonical: canonicalPath,
            },
            openGraph: {
                title: `${product.name} | ${SITE_NAME}`,
                description: desc,
                url: `${SITE_URL}${canonicalPath}`,
                type: 'website',
                images: [ogImage],
            },
        };
    } catch {
        return { title: 'Fragrance' };
    }
}

export default async function ProductDetailPage({ params }) {
    const { id } = await params;
    const product = await loadProduct(id);

    if (!product) {
        notFound();
    }

    // Check ambassador-tier exclusivity without crashing SSR
    if (product.exclusiveForTier) {
        const { getUser } = await import('@/lib/auth');
        const user = await getUser();
        const userTier = user?.referralTier || 'BRONZE';
        if (product.exclusiveForTier === 'GOLD' && userTier !== 'GOLD') {
            return <ProductDetailClient product={null} related={[]} exclusiveError={{ requiredTier: 'GOLD' }} />;
        }
        if (product.exclusiveForTier === 'SILVER' && !['SILVER', 'GOLD'].includes(userTier)) {
            return <ProductDetailClient product={null} related={[]} exclusiveError={{ requiredTier: 'SILVER' }} />;
        }
    }

    const images = parseImages(product.images);
    const sizeOptions = getSizeOptions(product);
    const categoryCount = await prisma.product.count({
        where: { categoryId: product.categoryId },
    });

    const relatedRaw = await prisma.product.findMany({
        where: { categoryId: product.categoryId, id: { not: product.id } },
        take: 4,
        include: { category: true },
    });

    const enrichedProduct = {
        ...product,
        images,
        sizeOptions,
        startingPrice: sizeOptions[0]?.price ?? product.price,
        collectiveEligible: categoryCount >= COLLECTION_DISCOUNT_MIN_ITEMS,
        collectiveDiscountPercent: Math.round(COLLECTION_DISCOUNT_RATE * 100),
        collectionCount: categoryCount,
    };

    const enrichedRelated = relatedRaw.map((p) => {
        const relSizes = getSizeOptions(p);
        return {
            ...p,
            images: parseImages(p.images),
            sizeOptions: relSizes,
            startingPrice: relSizes[0]?.price ?? p.price,
            collectiveEligible: categoryCount >= COLLECTION_DISCOUNT_MIN_ITEMS,
        };
    });

    const jsonLdImages = (images.length ? images : ['/images/aethel/athelstan.jpg']).map((img) =>
        img.startsWith('http') ? img : `${SITE_URL}${img.startsWith('/') ? '' : '/'}${img}`
    );

    const schema = {
        '@context': 'https://schema.org/',
        '@graph': [
            {
                '@type': 'Product',
                name: product.name,
                image: jsonLdImages,
                description: product.description,
                sku: product.slug,
                brand: {
                    '@type': 'Brand',
                    name: SITE_NAME,
                },
                aggregateRating: {
                    '@type': 'AggregateRating',
                    ratingValue: product.rating || 4.8,
                    reviewCount: Math.max(1, product.reviewCount || 12),
                },
                offers: {
                    '@type': 'AggregateOffer',
                    url: `${SITE_URL}/products/${product.slug}`,
                    priceCurrency: 'INR',
                    lowPrice: sizeOptions[0]?.price ?? product.price,
                    highPrice: sizeOptions[sizeOptions.length - 1]?.price ?? product.price,
                    offerCount: sizeOptions.length,
                    availability: product.inStock && product.stock > 0
                        ? 'https://schema.org/InStock'
                        : 'https://schema.org/OutOfStock',
                },
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                    { '@type': 'ListItem', position: 2, name: 'Fragrances', item: `${SITE_URL}/products` },
                    { '@type': 'ListItem', position: 3, name: product.name, item: `${SITE_URL}/products/${product.slug}` },
                ],
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
            />
            <ProductDetailClient product={enrichedProduct} related={enrichedRelated} />
        </>
    );
}
