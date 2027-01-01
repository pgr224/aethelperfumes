'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getSizeOptions, formatINR } from '@/lib/pricing';

export default function ProductCard({ product }) {
    const [selectedVolume, setSelectedVolume] = useState('100ml');
    const [referralCode, setReferralCode] = useState(null);

    const sizeOptions = product.sizeOptions || getSizeOptions(product);
    const activeSize = sizeOptions.find(s => s.value === selectedVolume) || sizeOptions[sizeOptions.length - 1];
    const startingPrice = sizeOptions[0]?.price ?? activeSize.price;

    useEffect(() => {
        fetch('/api/user/profile')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data?.profile?.referralCode) {
                    setReferralCode(data.profile.referralCode);
                }
            })
            .catch(() => {});
    }, []);

    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast show toast-${type}`;
        toast.textContent = `${type === 'success' ? '✨' : 'ℹ️'} ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    const addToCart = async (e) => {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (!product.inStock || product.stock === 0) return;
        try {
            const res = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId: product.id, volume: selectedVolume, quantity: 1 }),
            });
            if (res.ok) {
                showToast(`Added ${product.name} (${selectedVolume}) to cart`);
                window.dispatchEvent(new Event('cart-updated'));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleSizeClick = (e, value) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedVolume(value);
    };

    const mainImage = product.images?.[0] || '/images/aethel/athelstan.jpg';
    const isOutOfStock = !product.inStock || product.stock === 0;
    const isCollectiveEligible = product.collectiveEligible !== false;

    return (
        <div className="pc">
            {/* Image Section */}
            <Link href={`/products/${product.slug}`} className="pc-image-wrap">
                <img src={mainImage} alt={product.name} loading="lazy" className="pc-image" />

                {/* Top Left Badge */}
                {(product.badge || isOutOfStock) ? (
                    <span className={`pc-badge-top ${isOutOfStock ? 'pc-badge-oos' : 'pc-badge-accent'}`}>
                        {isOutOfStock ? 'Sold Out' : product.badge}
                    </span>
                ) : isCollectiveEligible ? (
                    <span className="pc-badge-top pc-badge-bundle">
                        20% off 3+
                    </span>
                ) : null}

                {/* Rating Badge (Top Right) */}
                {!isOutOfStock && product.rating && (
                    <div className="pc-rating-overlay">
                        <span className="star">★</span>
                        <span className="rating-val">{product.rating}</span>
                        {product.reviewCount ? <span className="review-count">| {product.reviewCount}</span> : null}
                    </div>
                )}

                {/* Category Label (Pinned Bottom) */}
                {product.category?.name && (
                    <div className="pc-label-bottom">
                        {product.category.name}
                    </div>
                )}
            </Link>

            {/* Body */}
            <div className="pc-body">
                <Link href={`/products/${product.slug}`} className="pc-name-link">
                    <h3 className="pc-name">{product.name}</h3>
                </Link>

                {/* Compact ml pack size selector */}
                <div className="pc-sizes" role="group" aria-label={`Select size for ${product.name}`}>
                    {sizeOptions.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            className={`pc-size-pill ${selectedVolume === opt.value ? 'active' : ''}`}
                            onClick={(e) => handleSizeClick(e, opt.value)}
                            aria-pressed={selectedVolume === opt.value}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="pc-price">
                    {activeSize.originalPrice ? (
                        <>
                            <span className="pc-price-current">{formatINR(activeSize.price)}</span>
                            <span className="pc-price-original">{formatINR(activeSize.originalPrice)}</span>
                        </>
                    ) : (
                        <span className="pc-price-current">{formatINR(activeSize.price)}</span>
                    )}
                    {isCollectiveEligible && (
                        <span className="pc-price-collective" title="Price per bottle when buying 3+ items from this collection">
                            Set of 3+: {formatINR(activeSize.collectivePrice)}
                        </span>
                    )}
                </div>

                {selectedVolume !== '15ml' && (
                    <div className="pc-price-from">
                        {formatINR(startingPrice)} (15ml)
                    </div>
                )}
            </div>

            {/* Action Bar */}
            <div className="pc-footer">
                <button
                    className={`pc-atc-btn ${isOutOfStock ? 'disabled' : ''}`}
                    onClick={addToCart}
                    disabled={isOutOfStock}
                >
                    {isOutOfStock ? 'Out of stock' : `Add ${selectedVolume} · ${formatINR(activeSize.price)}`}
                </button>
            </div>
        </div>
    );
}
