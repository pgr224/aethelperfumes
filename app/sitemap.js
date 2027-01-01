import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  let products = [];
  let posts = [];
  let pages = [];

  try {
    products = await prisma.product.findMany({ select: { slug: true, createdAt: true } });
    posts = await prisma.blogPost.findMany({ select: { slug: true, createdAt: true } });
    pages = await prisma.staticPage.findMany({ select: { slug: true, updatedAt: true } });
  } catch (e) {
    console.error('Sitemap DB fetch error:', e);
  }

  const productUrls = products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: p.createdAt,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const postUrls = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.createdAt,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const pageUrls = pages.map((pg) => ({
    url: `${SITE_URL}/p/${pg.slug}`,
    lastModified: pg.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/products`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/collections`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.75 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/referrals`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    ...productUrls,
    ...postUrls,
    ...pageUrls,
  ];
}
