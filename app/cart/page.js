'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PincodeChecker from '@/components/PincodeChecker';
import { PACK_SIZES, formatINR } from '@/lib/pricing';

export default function CartPage() {
    const router = useRouter();
    const [cart, setCart] = useState({
        items: [],
        subtotal: 0,
        collectionDiscount: 0,
        total: 0,
        collectionBreakdown: [],
        hasCollectiveDiscount: false,
    });
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [discount, setDiscount] = useState(0);
    const [couponError, setCouponError] = useState('');
    const [useReferralBalance, setUseReferralBalance] = useState(false);
    const [settings, setSettings] = useState({
        currencySymbol: '₹',
        freeShippingThreshold: 2500
    });

    const fetchCart = async () => {
        try {
            const res = await fetch('/api/cart');
            const data = await res.json();
            setCart(data);

            // Re-verify coupon against discounted subtotal if applied
            if (appliedCoupon) {
                verifyCoupon(appliedCoupon.code, data.total);
            }
        } catch (e) {
            console.error(e);
        }
    };

    const fetchUserAndSettings = async () => {
        try {
            const setRes = await fetch('/api/admin/settings');
            const setData = await setRes.json();
            if (setData.settings) setSettings(setData.settings);

            const userRes = await fetch('/api/user/profile');
            if (userRes.ok) {
                const userData = await userRes.json();
                setUser(userData.profile);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
        fetchUserAndSettings();

        const savedCoupon = localStorage.getItem('applied_coupon');
        if (savedCoupon) {
            const coupon = JSON.parse(savedCoupon);
            setCouponCode(coupon.code);
        }
    }, []);

    useEffect(() => {
        if (cart.total > 0 && couponCode && !appliedCoupon) {
            const savedCoupon = localStorage.getItem('applied_coupon');
            if (savedCoupon) {
                const coupon = JSON.parse(savedCoupon);
                verifyCoupon(coupon.code, cart.total);
            }
        }
    }, [cart.total]);

    const verifyCoupon = async (code, amount) => {
        if (!code) return;
        setCouponError('');
        try {
            const res = await fetch(`/api/coupons/verify?code=${encodeURIComponent(code)}&amount=${amount}`);
            const data = await res.json();
            if (res.ok && data.valid) {
                setAppliedCoupon(data.coupon);
                setDiscount(data.discount);
                localStorage.setItem('applied_coupon', JSON.stringify(data.coupon));
            } else {
                setCouponError(data.error || 'Invalid coupon');
                setAppliedCoupon(null);
                setDiscount(0);
                localStorage.removeItem('applied_coupon');
            }
        } catch (err) {
            setCouponError('Failed to verify coupon');
        }
    };

    const updateQuantity = async (itemId, newQty) => {
        try {
            await fetch('/api/cart', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ itemId, quantity: newQty }),
            });
            fetchCart();
            window.dispatchEvent(new Event('cart-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const updateVolume = async (itemId, currentQty, newVolume) => {
        try {
            await fetch('/api/cart', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ itemId, quantity: currentQty, volume: newVolume }),
            });
            fetchCart();
            window.dispatchEvent(new Event('cart-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const removeItem = async (itemId) => {
        try {
            await fetch(`/api/cart?itemId=${itemId}`, { method: 'DELETE' });
            fetchCart();
            window.dispatchEvent(new Event('cart-updated'));
        } catch (e) {
            console.error(e);
        }
    };

    const handleProceedToCheckout = () => {
        localStorage.setItem('use_referral_balance', useReferralBalance ? 'true' : 'false');
        router.push('/checkout');
    };

    if (loading) return <div className="section container skeleton" style={{ height: '60vh', marginTop: '100px' }}></div>;

    const currency = settings.currencySymbol || '₹';
    const grossSubtotal = cart.subtotal ?? cart.total;
    const collectionDiscount = cart.collectionDiscount || 0;
    const netSubtotal = cart.total;
    const shipping = netSubtotal >= parseFloat(settings.freeShippingThreshold || 2500) ? 0 : parseFloat(settings.shippingDomestic || 50);
    const referralDiscount = (useReferralBalance && user) ? user.referralBalance : 0;
    const finalTotal = Math.max(0, netSubtotal + shipping - discount - referralDiscount);
    const breakdown = cart.collectionBreakdown || [];

    return (
        <div className="cart-page">
            <div className="container">
                <header className="cart-header">
                    <h1 className="page-title">Your Collection</h1>
                    <p className="page-subtitle">
                        20% collective discount automatically applied on 3+ items from any collection • Free shipping over {formatINR(settings.freeShippingThreshold, currency)}
                    </p>
                </header>

                {cart.items.length === 0 ? (
                    <div className="cart-empty">
                        <div className="cart-empty-icon text-gold">👜</div>
                        <h2>Your bag is currently empty</h2>
                        <p>Discovery awaits. Explore our collection to find your next signature scent.</p>
                        <Link href="/products" className="btn btn-primary btn-lg">Back To Boutique</Link>
                    </div>
                ) : (
                    <div className="cart-grid">
                        <div className="cart-list">
                            {/* Collective discount progress / confirmation banners */}
                            {breakdown.map((group) => (
                                <div
                                    key={group.categoryId}
                                    className={`bundle-banner ${group.qualified ? 'unlocked' : ''}`}
                                >
                                    {group.qualified ? (
                                        <>
                                            <span>
                                                <strong>{group.categoryName}:</strong> Collective Set unlocked ({group.quantity} items) — 20% off!
                                            </span>
                                            <span className="bundle-save">−{formatINR(group.discount, currency)}</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>
                                                Add <strong>{group.neededForDiscount}</strong> more from <strong>{group.categoryName}</strong> to unlock <strong>20% off</strong> the collection.
                                            </span>
                                            <Link href={`/products?category=${group.categorySlug}`} className="bundle-link">
                                                Add Scents →
                                            </Link>
                                        </>
                                    )}
                                </div>
                            ))}

                            {cart.items.map((item) => {
                                const unitPrice = item.unitPrice ?? (item.product.salePrice || item.product.price);
                                const lineGross = item.lineSubtotal ?? unitPrice * item.quantity;
                                const lineNet = item.netLineTotal ?? lineGross;
                                return (
                                    <div key={item.id} className="cart-item">
                                        <div className="cart-item-image">
                                            <img src={item.product.images[0]} alt={item.product.name} />
                                        </div>
                                        <div className="cart-item-body">
                                            <div className="cart-item-meta">
                                                <span className="cart-item-cat">{item.product.category.name}</span>
                                                <h3 className="cart-item-name">{item.product.name}</h3>
                                                <div className="cart-item-size-row">
                                                    <label htmlFor={`size-${item.id}`} className="sr-only">Pack size</label>
                                                    <select
                                                        id={`size-${item.id}`}
                                                        className="cart-size-select"
                                                        value={item.volume || '100ml'}
                                                        onChange={(e) => updateVolume(item.id, item.quantity, e.target.value)}
                                                    >
                                                        {PACK_SIZES.map(s => (
                                                            <option key={s.value} value={s.value}>{s.label} — {s.subtitle}</option>
                                                        ))}
                                                    </select>
                                                    <span className="cart-unit-price">{formatINR(unitPrice, currency)}</span>
                                                    {item.collectiveApplied && (
                                                        <span className="cart-bundle-pill">−20% Set</span>
                                                    )}
                                                </div>
                                            </div>

                                            {(!item.product.inStock || item.product.stock === 0) ? (
                                                <div className="stock-alert">Out of Stock</div>
                                            ) : (
                                                <div className="cart-item-actions">
                                                    <div className="quantity-selector">
                                                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                                                        <div className="qty">{item.quantity}</div>
                                                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                                                    </div>
                                                    <button className="cart-item-remove" onClick={() => removeItem(item.id)}>Remove</button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="cart-item-price">
                                            {item.collectiveApplied && (
                                                <div className="cart-price-strike">{formatINR(lineGross, currency)}</div>
                                            )}
                                            <div>{formatINR(lineNet, currency)}</div>
                                        </div>
                                    </div>
                                );
                            })}

                            <Link href="/products" className="continue-shopping">
                                ← Continue Shopping
                            </Link>
                        </div>

                        <div className="cart-summary-card">
                            <h3 className="summary-title">Summary</h3>

                            <div className="summary-rows">
                                <div className="summary-row">
                                    <span>Individual Subtotal</span>
                                    <span>{formatINR(grossSubtotal, currency)}</span>
                                </div>
                                {collectionDiscount > 0 && (
                                    <div className="summary-row discount">
                                        <span>Collective Discount (20% off 3+)</span>
                                        <span>−{formatINR(collectionDiscount, currency)}</span>
                                    </div>
                                )}
                                <div className="summary-row">
                                    <span>Shipping</span>
                                    <span style={{ color: shipping === 0 ? 'var(--color-accent-green)' : 'inherit' }}>
                                        {shipping === 0 ? 'Complimentary' : formatINR(shipping, currency)}
                                    </span>
                                </div>

                                {appliedCoupon && (
                                    <div className="summary-row discount">
                                        <span>Coupon ({appliedCoupon.code})</span>
                                        <span>−{formatINR(discount, currency)}</span>
                                    </div>
                                )}

                                {useReferralBalance && user && user.referralBalance > 0 && (
                                    <div className="summary-row discount">
                                        <span>Referral Balance</span>
                                        <span>−{formatINR(user.referralBalance, currency)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="coupon-box">
                                <div className="input-group">
                                    <input
                                        type="text"
                                        placeholder="Promo Code"
                                        value={couponCode}
                                        onChange={e => setCouponCode(e.target.value)}
                                    />
                                    <button onClick={() => verifyCoupon(couponCode, netSubtotal)}>Apply</button>
                                </div>
                                {couponError && <p className="error-text">{couponError}</p>}
                            </div>

                            {user && user.referralBalance > 0 && (
                                <div className="referral-toggle">
                                    <label className="checkbox-container">
                                        <input
                                            type="checkbox"
                                            checked={useReferralBalance}
                                            onChange={e => setUseReferralBalance(e.target.checked)}
                                        />
                                        <span className="checkmark"></span>
                                        Use Credits ({formatINR(user.referralBalance, currency)})
                                    </label>
                                </div>
                            )}

                            <div className="summary-total">
                                <span>Total</span>
                                <span className="final-price">{formatINR(finalTotal, currency)}</span>
                            </div>

                            <button
                                onClick={handleProceedToCheckout}
                                className="atc-btn-main"
                                disabled={cart.items.some(item => !item.product.inStock || item.product.stock === 0)}
                            >
                                {cart.items.some(item => !item.product.inStock || item.product.stock === 0)
                                    ? 'Check Stock'
                                    : 'Proceed to Checkout'}
                            </button>

                            <div className="secure-checkout-hint">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                Secure India Checkout (UPI • Cards • COD)
                            </div>

                            <PincodeChecker />
                        </div>
                    </div>
                )}
            </div>

            <style jsx>{`
                .cart-page { padding: 140px 0 100px; min-height: 80vh; background: var(--surface-page); color: var(--text-primary); }
                .cart-header { text-align: center; margin-bottom: 4rem; }
                .page-title { font-family: var(--font-heading); font-size: 2.5rem; margin-bottom: 1rem; color: var(--text-primary); }
                .page-subtitle { font-size: 0.9rem; color: var(--text-muted); letter-spacing: 0.03em; }

                .cart-grid { display: grid; grid-template-columns: 1fr 380px; gap: 60px; align-items: start; }

                .bundle-banner { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px; margin-bottom: 18px; font-size: 0.85rem; background: var(--bundle-bg); border: 1px solid var(--bundle-border); color: var(--bundle-text); }
                .bundle-banner.unlocked { background: var(--bundle-unlocked-bg); border-color: var(--bundle-unlocked-border); color: var(--bundle-unlocked-text); }
                .bundle-save { font-weight: 700; white-space: nowrap; }
                .bundle-link { font-weight: 600; color: var(--text-gold); text-decoration: underline; white-space: nowrap; }

                .cart-item { display: grid; grid-template-columns: 140px 1fr auto; gap: 30px; padding-bottom: 30px; margin-bottom: 30px; border-bottom: 1px solid var(--surface-border); }
                .cart-item-image { background: var(--surface-card); border-radius: 8px; overflow: hidden; height: 160px; border: 1px solid var(--surface-border); }
                .cart-item-image img { width: 100%; height: 100%; object-fit: cover; }

                .cart-item-cat { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-gold); }
                .cart-item-name { font-size: 1.25rem; font-family: var(--font-heading); margin: 4px 0 8px; color: var(--text-primary); }
                .cart-item-size-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px; }
                .cart-size-select { border: 1px solid var(--surface-border); border-radius: 6px; padding: 5px 10px; font-size: 0.8rem; background: var(--surface-input); color: var(--text-primary); }
                .cart-unit-price { font-size: 0.8rem; color: var(--text-muted); }
                .cart-bundle-pill { background: #166534; color: #fff; font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 2px 8px; border-radius: 999px; }

                .cart-item-actions { display: flex; align-items: center; gap: 20px; margin-top: 10px; }
                .cart-item-remove { background: none; border: none; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); cursor: pointer; text-decoration: underline; }
                .cart-item-remove:hover { color: var(--text-primary); }

                .cart-item-price { font-weight: 600; font-size: 1.25rem; text-align: right; color: var(--text-primary); }
                .cart-price-strike { font-size: 0.85rem; color: var(--text-muted); text-decoration: line-through; font-weight: 400; margin-bottom: 2px; }

                .continue-shopping { display: inline-block; font-size: 0.9rem; color: var(--text-primary); font-weight: 500; margin-top: 20px; }

                .cart-summary-card { background: var(--surface-card); padding: 30px; border-radius: 12px; border: 1px solid var(--surface-border); position: sticky; top: 120px; color: var(--text-primary); }
                .summary-title { font-family: var(--font-heading); font-size: 1.5rem; margin-bottom: 20px; color: var(--text-primary); }
                .summary-rows { display: flex; flex-direction: column; gap: 12px; margin-bottom: 25px; }
                .summary-row { display: flex; justify-content: space-between; font-size: 0.95rem; gap: 10px; color: var(--text-secondary); }
                .summary-row.discount { color: var(--bundle-unlocked-text); font-weight: 600; }

                .coupon-box { margin-bottom: 25px; padding: 20px 0; border-top: 1px solid var(--surface-border); }
                .input-group { display: flex; border: 1px solid var(--surface-border); border-radius: 6px; overflow: hidden; }
                .input-group input { flex: 1; border: none; padding: 10px 15px; outline: none; font-size: 0.9rem; background: var(--surface-input); color: var(--text-primary); }
                .input-group button { background: var(--btn-contrast-bg); color: var(--btn-contrast-text); border: none; padding: 0 20px; font-weight: 600; font-size: 0.8rem; cursor: pointer; }
                .error-text { font-size: 0.75rem; color: var(--color-error); margin-top: 10px; }

                .referral-toggle { margin-bottom: 25px; }

                .summary-total { border-top: 1px solid var(--surface-border); padding-top: 20px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
                .summary-total span { font-weight: 600; font-size: 1.1rem; color: var(--text-primary); }
                .final-price { font-size: 1.75rem !important; color: var(--text-primary); }

                .atc-btn-main { background: var(--btn-contrast-bg); color: var(--btn-contrast-text); width: 100%; padding: 18px; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer; transition: transform 0.2s, background 0.2s; }
                .atc-btn-main:hover { background: var(--btn-contrast-hover); transform: translateY(-2px); }
                .atc-btn-main:disabled { background: var(--surface-muted); color: var(--text-muted); cursor: not-allowed; transform: none; }

                .secure-checkout-hint { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 0.75rem; color: var(--text-muted); margin-top: 20px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; }

                .cart-empty { text-align: center; padding: 80px 0; }
                .cart-empty-icon { font-size: 4rem; margin-bottom: 2rem; }
                .cart-empty h2 { font-family: var(--font-heading); font-size: 2rem; margin-bottom: 1rem; color: var(--text-primary); }
                .cart-empty p { color: var(--text-muted); margin-bottom: 3rem; max-width: 400px; margin-inline: auto; }

                @media (max-width: 991px) {
                    .cart-grid { grid-template-columns: 1fr; gap: 40px; }
                    .cart-summary-card { position: static; }
                }
                @media (max-width: 500px) {
                    .cart-item { grid-template-columns: 100px 1fr; }
                    .cart-item-price { grid-column: 1 / -1; text-align: right; margin-top: -10px; }
                }
            `}</style>
        </div>
    );
}
