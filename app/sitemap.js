import prisma from '@/lib/prisma';

export default async function sitemap() {
  const baseUrl = 'https://aethelparfums.com';

  let products = [];
  let categories = [];
  let posts = [];

  try {
    products = await prisma.product.findMany({ select: { slug: true, createdAt: true } });
    categories = await prisma.category.findMany({ select: { slug: true, createdAt: true } });
    posts = await prisma.blogPost.findMany({ select: { slug: true, createdAt: true } });
  } catch (e) {
    console.error('Sitemap DB fetch error:', e);
  }

  const productUrls = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: p.createdAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const categoryUrls = categories.map((c) => ({
    url: `${baseUrl}/collections?category=${c.slug}`,
    lastModified: c.createdAt,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const postUrls = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.createdAt,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/products`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/collections`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    ...productUrls,
    ...categoryUrls,
    ...postUrls,
  ];
}
