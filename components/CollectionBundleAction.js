'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PACK_SIZES, calculateCollectionPricing, formatINR } from '@/lib/pricing';

export default function CollectionBundleAction({ categoryName, products = [] }) {
    const router = useRouter();
    const [volume, setVolume] = useState('100ml');
    const [adding, setAdding] = useState(false);

    const pricing = calculateCollectionPricing(products, volume);
    const inStockProducts = products.filter(p => p.inStock !== false && (p.stock === undefined || p.stock > 0));

    const handleAddCollection = async () => {
        if (inStockProducts.length === 0) return;
        setAdding(true);
        try {
            const res = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: inStockProducts.map(p => ({
                        productId: p.id,
                        volume,
                        quantity: 1,
                    })),
                }),
            });
            if (res.ok) {
                const toast = document.createElement('div');
                toast.className = 'toast show toast-success';
                toast.textContent = pricing.qualifies
                    ? `✨ Added ${categoryName} (${volume}) — 20% collective discount applied!`
                    : `✨ Added ${inStockProducts.length} fragrances (${volume}) to cart`;
                document.body.appendChild(toast);
                setTimeout(() => toast.remove(), 3500);
                window.dispatchEvent(new Event('cart-updated'));
                router.push('/cart');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setAdding(false);
        }
    };

    if (products.length === 0) return null;

    return (
        <div className="collection-pricing-panel">
            <div className="collection-size-row" role="group" aria-label={`Choose pack size for ${categoryName}`}>
                {PACK_SIZES.map((s) => (
                    <button
                        key={s.value}
                        type="button"
                        className={`collection-size-pill ${volume === s.value ? 'active' : ''}`}
                        onClick={() => setVolume(s.value)}
                        aria-pressed={volume === s.value}
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <div className="collection-price-grid">
                <div className="collection-price-item">
                    <span className="cp-label">Individual ({pricing.itemCount} bottles)</span>
                    <span className={`cp-value ${pricing.qualifies ? 'cp-strike' : ''}`}>
                        {formatINR(pricing.individualTotal)}
                    </span>
                </div>
                {pricing.qualifies && (
                    <div className="collection-price-item highlight">
                        <span className="cp-label">Collective Set (−20%)</span>
                        <span className="cp-value cp-gold">{formatINR(pricing.collectiveTotal)}</span>
                    </div>
                )}
            </div>

            {pricing.qualifies && (
                <div className="collection-savings-note">
                    Save {formatINR(pricing.discountAmount)} when buying any 3+ fragrances from {categoryName}
                </div>
            )}

            <button
                type="button"
                className="collection-bundle-btn"
                onClick={handleAddCollection}
                disabled={adding || inStockProducts.length === 0}
            >
                {adding
                    ? 'Adding Set...'
                    : pricing.qualifies
                        ? `Add Full ${volume} Set · ${formatINR(pricing.collectiveTotal)} (−20%)`
                        : `Add All (${volume}) · ${formatINR(pricing.individualTotal)}`}
            </button>
        </div>
    );
}
