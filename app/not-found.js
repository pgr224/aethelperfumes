import Link from 'next/link';

export const metadata = {
    title: 'Page Not Found',
    robots: { index: false, follow: true },
};

export default function NotFound() {
    return (
        <section className="section" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', paddingTop: '140px' }}>
            <div className="container" style={{ textAlign: 'center', maxWidth: '640px' }}>
                <span className="section-subtitle">404</span>
                <h1 className="section-title" style={{ marginBottom: '1rem' }}>Page Not Found</h1>
                <p className="section-desc" style={{ marginBottom: '2rem' }}>
                    The fragrance or page you are looking for may have moved or is no longer available.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <Link href="/" className="btn btn-primary">Return Home</Link>
                    <Link href="/products" className="btn btn-outline-dark">Shop All Fragrances</Link>
                    <Link href="/collections" className="btn btn-outline-dark">Browse Collections</Link>
                </div>
            </div>
        </section>
    );
}
