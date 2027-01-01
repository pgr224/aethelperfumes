'use client';
import { useState } from 'react';
import Link from 'next/link';
import ProductGrid from '@/components/ProductGrid';
import PincodeChecker from '@/components/PincodeChecker';
import { getSizeOptions, formatINR, COLLECTION_DISCOUNT_MIN_ITEMS } from '@/lib/pricing';

export default function ProductDetailClient({ product, related = [], exclusiveError = null }) {
    const [selectedVolume, setSelectedVolume] = useState('100ml');
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);

    const addToCart = async (qtyOverride = quantity) => {
        if (!product) return;
        setAdding(true);
        try {
            const res = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    productId: product.id,
                    volume: selectedVolume,
                    quantity: qtyOverride,
                }),
            });
            if (res.ok) {
                const toast = document.createElement('div');
                toast.className = 'toast show toast-success';
                toast.textContent = `✨ Added ${qtyOverride} × ${product.name} (${selectedVolume}) to cart`;
                document.body.appendChild(toast);
                setTimeout(() => toast.remove(), 3000);
                window.dispatchEvent(new Event('cart-updated'));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setAdding(false);
        }
    };

    if (exclusiveError) {
        return (
            <div className="section container text-center" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '80px', height: '80px', background: 'var(--color-gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
                    <span style={{ fontSize: '2rem', color: '#000' }}>🔒</span>
                </div>
                <h1 className="section-title" style={{ color: 'var(--color-gold)' }}>Vault Locked</h1>
                <p className="section-desc" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
                    This fragrance is an exclusive reserve crafted solely for our most dedicated ambassadors.
                    You must achieve {exclusiveError.requiredTier} status to unlock access.
                </p>
                <a href="/referrals" className="btn btn-outline-gold">
                    View Ambassador Dashboard
                </a>
            </div>
        );
    }

    const mainImage = product.images?.[0] || '/images/aethel/athelstan.jpg';
    const sizeOptions = product.sizeOptions || getSizeOptions(product);
    const activeSize = sizeOptions.find(s => s.value === selectedVolume) || sizeOptions[sizeOptions.length - 1];
    const collectiveEligible = product.collectiveEligible !== false;
    const isCollectiveActive = collectiveEligible && quantity >= COLLECTION_DISCOUNT_MIN_ITEMS;
    const individualLineTotal = activeSize.price * quantity;
    const collectiveDiscount = isCollectiveActive ? Math.round(individualLineTotal * 0.20) : 0;
    const finalLineTotal = individualLineTotal - collectiveDiscount;

    return (
        <div className="product-detail">
            <div className="container">
                <div className="product-detail-grid">
                    <div className="product-gallery">
                        <div className="product-gallery-main">
                            <img src={mainImage} alt={product.name} />
                        </div>
                    </div>

                    <div className="product-info">
                        <div className="product-info-category">{product.category?.name}</div>
                        <h1 className="product-info-name">{product.name}</h1>

                        <div className="product-info-rating">
                            <div className="stars">
                                {[...Array(5)].map((_, i) => (
                                    <span key={i} style={{ color: i < Math.floor(product.rating) ? 'var(--color-gold)' : 'var(--text-muted)', opacity: i < Math.floor(product.rating) ? 1 : 0.45 }}>★</span>
                                ))}
                            </div>
                            <span className="count">({product.reviewCount} Verified Reviews)</span>
                        </div>

                        <div className="product-info-price">
                            {isCollectiveActive ? (
                                <>
                                    <span className="current">{formatINR(activeSize.collectivePrice)}</span>
                                    <span className="original">{formatINR(activeSize.price)}</span>
                                    <span className="discount">-20% Collective</span>
                                </>
                            ) : activeSize.originalPrice ? (
                                <>
                                    <span className="current">{formatINR(activeSize.price)}</span>
                                    <span className="original">{formatINR(activeSize.originalPrice)}</span>
                                    <span className="discount">-{Math.round((1 - activeSize.price / activeSize.originalPrice) * 100)}%</span>
                                </>
                            ) : (
                                <span className="current">{formatINR(activeSize.price)}</span>
                            )}
                            <span className="price-per-ml">
                                {formatINR(isCollectiveActive ? activeSize.collectivePerMl : activeSize.pricePerMl)} / ml
                            </span>
                        </div>

                        <p className="product-info-desc">{product.description}</p>

                        {/* Pack Size Selector */}
                        <div className="size-selector-block">
                            <div className="size-selector-header">
                                <span>Pack Size</span>
                                <span className="size-selected-label">{activeSize.subtitle}</span>
                            </div>
                            <div className="size-options-grid" role="radiogroup" aria-label="Choose bottle volume">
                                {sizeOptions.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={selectedVolume === opt.value}
                                        className={`size-option-card ${selectedVolume === opt.value ? 'active' : ''}`}
                                        onClick={() => setSelectedVolume(opt.value)}
                                    >
                                        <span className="size-opt-vol">{opt.label}</span>
                                        <span className="size-opt-price">{formatINR(opt.price)}</span>
                                        <span className="size-opt-meta">{formatINR(opt.pricePerMl)}/ml</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Individual vs Collective Comparison Card */}
                        {collectiveEligible && (
                            <div className="pricing-tier-box">
                                <div className="pricing-tier-row">
                                    <div>
                                        <strong>Individual</strong>
                                        <span>1–2 bottles from {product.category?.name}</span>
                                    </div>
                                    <span className="tier-price">{formatINR(activeSize.price)}</span>
                                </div>
                                <div className={`pricing-tier-row tier-collective ${isCollectiveActive ? 'unlocked' : ''}`}>
                                    <div>
                                        <strong>Collective Set (Save 20%)</strong>
                                        <span>Any 3+ items from {product.category?.name}</span>
                                    </div>
                                    <span className="tier-price tier-price-gold">{formatINR(activeSize.collectivePrice)}</span>
                                </div>
                                <div className="pricing-tier-footer">
                                    <span>
                                        {isCollectiveActive
                                            ? `20% collective savings active (-${formatINR(collectiveDiscount)} on ${quantity} bottles)`
                                            : `Save ${formatINR(activeSize.collectiveSavings)} per bottle on 3+ from this collection`}
                                    </span>
                                    {product.category?.slug && (
                                        <Link href={`/products?category=${product.category.slug}`} className="tier-link">
                                            Mix & Match →
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="product-info-notes">
                            <h4>Olfactory Profile</h4>
                            <p>{product.notes || 'Curated blend of rare accords.'}</p>
                            <div style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--color-gold)' }}>
                                Concentration: Extrait de Parfum · Selected: {selectedVolume}
                            </div>
                        </div>

                        <div className="product-info-quantity">
                            <span>Quantity:</span>
                            <div className="quantity-selector">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                                <div className="qty">{quantity}</div>
                                <button onClick={() => setQuantity(quantity + 1)}>+</button>
                            </div>
                            <span className="line-total-preview">
                                {isCollectiveActive ? (
                                    <>
                                        <s style={{ opacity: 0.5, marginRight: 6 }}>{formatINR(individualLineTotal)}</s>
                                        <strong>{formatINR(finalLineTotal)}</strong>
                                    </>
                                ) : (
                                    <strong>{formatINR(finalLineTotal)}</strong>
                                )}
                            </span>
                        </div>

                        <div className="product-info-actions">
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={() => addToCart(quantity)}
                                disabled={adding || !product.inStock || product.stock === 0}
                            >
                                {adding ? 'Adding...' : (!product.inStock || product.stock === 0)
                                    ? 'Out of Stock'
                                    : `Add ${selectedVolume} to Cart · ${formatINR(finalLineTotal)}`}
                            </button>
                            {collectiveEligible && quantity < 3 && (
                                <button
                                    type="button"
                                    className="btn btn-outline-gold btn-lg"
                                    onClick={() => {
                                        setQuantity(3);
                                        addToCart(3);
                                    }}
                                    disabled={adding || !product.inStock || product.stock === 0}
                                >
                                    Buy 3 & Save 20% ({formatINR(activeSize.price * 3 - Math.round(activeSize.price * 3 * 0.2))})
                                </button>
                            )}
                        </div>

                        <PincodeChecker />

                        <div style={{ marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            ✨ Express India Delivery • 🌍 Global Catalogue • 🛡️ 100% Authentic Extrait de Parfum
                        </div>
                    </div>
                </div>

                {related.length > 0 && (
                    <section className="section" style={{ marginTop: '4rem' }}>
                        <div className="section-header">
                            <span className="section-subtitle">Mix & Match — Save 20% on 3+</span>
                            <h2 className="section-title">Complete the {product.category?.name}</h2>
                        </div>
                        <ProductGrid products={related} />
                    </section>
                )}
            </div>
        </div>
    );
}
