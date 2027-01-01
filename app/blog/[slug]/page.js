import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import AdSenseUnit from '@/components/AdSenseUnit';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
    const { slug } = await params;
    try {
        const post = await prisma.blogPost.findUnique({ where: { slug } });
        if (!post) return { title: 'Article Not Found', robots: { index: false, follow: true } };
        return {
            title: post.title,
            description: post.excerpt,
            alternates: {
                canonical: `/blog/${slug}`,
            },
            openGraph: {
                title: post.title,
                description: post.excerpt,
                type: 'article',
                url: `${SITE_URL}/blog/${slug}`,
                images: post.image ? [post.image] : ['/aethel_hero.png'],
            },
        };
    } catch {
        return { title: 'Fragrance Journal' };
    }
}

export default async function BlogPostDetailPage({ params }) {
    const { slug } = await params;

    const post = await prisma.blogPost.findUnique({
        where: { slug }
    });

    if (!post) {
        notFound();
    }

    const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.excerpt,
        image: post.image ? [`${SITE_URL}${post.image.startsWith('/') ? '' : '/'}${post.image}`] : [`${SITE_URL}/aethel_hero.png`],
        datePublished: post.createdAt,
        author: {
            '@type': 'Person',
            name: post.author || 'AETHEL Editorial Team',
        },
        publisher: {
            '@type': 'Organization',
            name: 'AETHEL PARFUMS',
            logo: {
                '@type': 'ImageObject',
                url: `${SITE_URL}/aethel_logo.png`,
            },
        },
    };

    return (
        <div className="blog-detail-page" style={{ background: 'var(--color-black)', minHeight: '100vh', paddingTop: '140px' }}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
            />
            <article className="blog-article">
                <header className="article-header" style={{ marginBottom: '4rem' }}>
                    <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>
                        <div className="article-meta" style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem', fontSize: '0.8rem', color: 'var(--color-gold)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                            <span>BY {(post.author || 'AETHEL').toUpperCase()}</span>
                            <span style={{ color: 'var(--color-gray)' }}>{new Date(post.createdAt).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <h1 className="section-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', lineHeight: '1.2' }}>{post.title}</h1>
                    </div>
                </header>

                {post.image && (
                    <div className="article-featured-image" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 5rem', borderRadius: 'var(--border-radius-xl)', overflow: 'hidden' }}>
                        <div className="container">
                            <img src={post.image} alt={post.title} style={{ width: '100%', maxHeight: '600px', objectFit: 'cover' }} />
                        </div>
                    </div>
                )}

                <div className="article-content">
                    <div className="container" style={{ maxWidth: '800px' }}>
                        <div className="content-body" style={{ color: 'var(--color-gray-light)', fontSize: '1.15rem', lineHeight: '1.9' }}>
                            <p className="lead" style={{ fontSize: '1.4rem', color: 'var(--color-white)', fontStyle: 'italic', marginBottom: '3rem', borderLeft: '3px solid var(--color-gold)', paddingLeft: '2rem' }}>
                                {post.excerpt}
                            </p>
                            <div
                                className="text-content"
                                dangerouslySetInnerHTML={{ __html: post.content }}
                                style={{ marginBottom: '4rem' }}
                            />

                            {/* Non-intrusive AdSense slot (renders only when real publisher & slot IDs are configured) */}
                            <AdSenseUnit slot={process.env.NEXT_PUBLIC_ADSENSE_BLOG_SLOT || ''} />

                            <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.1)', margin: '4rem 0' }} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                                <Link href="/blog" style={{ color: 'var(--color-gold)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.1em', fontWeight: 'bold' }}>
                                    ← Back to Journal
                                </Link>
                                <Link href="/products" style={{ color: 'var(--color-white)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.1em' }}>
                                    Explore Fragrances →
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </article>

            <div style={{ height: '8rem' }}></div>
        </div>
    );
}
