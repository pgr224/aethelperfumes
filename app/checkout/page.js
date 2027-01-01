'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PincodeChecker from '@/components/PincodeChecker';

const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Delhi NCR', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir',
    'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
    'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

export default function CheckoutPage() {
    const router = useRouter();
    const [cart, setCart] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [settings, setSettings] = useState({
        currencySymbol: '₹',
        shippingDomestic: 0,
        freeShippingThreshold: 2500,
        sampleShippingRate: 99,
        upiId: 'aethelparfums@upi'
    });
    const [pincodeStatus, setPincodeStatus] = useState(null);
    const [zipCode, setZipCode] = useState('');
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [useReferralBalance, setUseReferralBalance] = useState(false);
    const [couponError, setCouponError] = useState('');
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('UPI');
    const [error, setError] = useState('');

    const verifyAndApplyCoupon = useCallback(async (code, amount) => {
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
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        const fetchCheckoutData = async () => {
            try {
                const setRes = await fetch('/api/admin/settings', { signal });
                if (!setRes.ok) throw new Error(`Settings fetch failed: ${setRes.status}`);
                const setData = await setRes.json();
                if (setData.settings) {
                    setSettings(prev => ({ ...prev, ...setData.settings }));
                }

                const cartRes = await fetch('/api/cart', { signal });
                if (!cartRes.ok) throw new Error(`Cart fetch failed: ${cartRes.status}`);
                const cartData = await cartRes.json();

                if (!cartData.items || cartData.items.length === 0) {
                    router.push('/cart');
                    return;
                }
                setCart(cartData);

                try {
                    const userRes = await fetch('/api/user/profile', { signal });
                    if (userRes.ok) {
                        const userData = await userRes.json();
                        const profile = userData.profile;
                        setUser(profile);

                        const savedRefUsage = localStorage.getItem('use_referral_balance');
                        if (savedRefUsage === 'true' && profile?.referralBalance > 0) {
                            setUseReferralBalance(true);
                        }
                    }
                } catch (userErr) {
                    if (userErr.name !== 'AbortError') {
                        console.warn('User profile fetch failed (optional):', userErr);
                    }
                }

                const savedCoupon = localStorage.getItem('applied_coupon');
                if (savedCoupon) {
                    try {
                        const coupon = JSON.parse(savedCoupon);
                        setCouponCode(coupon.code);
                        await verifyAndApplyCoupon(coupon.code, cartData.total);
                    } catch (e) {
                        if (e.name !== 'AbortError') {
                            console.warn('Failed to parse or apply saved coupon', e);
                        }
                    }
                }
            } catch (err) {
                if (err.name === 'AbortError') return;
                console.error('Checkout Data Error:', err.message || err);
                setError(`Initialization error: ${err.message || 'Check connection'}`);
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        };

        fetchCheckoutData();
        return () => controller.abort();
    }, [router, verifyAndApplyCoupon]);

    const calculateShipping = () => {
        if (!cart) return 0;
        if (cart.total >= parseFloat(settings.freeShippingThreshold || 2500)) return 0;

        const isSampleOnly = cart.items.every(item => item.product.slug.includes('sample'));
        if (isSampleOnly) return parseFloat(settings.sampleShippingRate || 99);

        if (pincodeStatus && pincodeStatus.serviceable) {
            return parseFloat(pincodeStatus.shippingCost ?? settings.shippingDomestic ?? 0);
        }
        return parseFloat(settings.shippingDomestic || 0);
    };

    const handleServiceabilityChange = (data) => {
        setPincodeStatus(data);
        if (data?.pincode) setZipCode(data.pincode);
        if (data?.serviceable && !data.codAvailable && paymentMethod === 'COD') {
            setPaymentMethod('UPI');
        }
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setError('');

        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        const cleanPin = String(data.zipCode || zipCode || '').trim();
        if (!/^[1-8]\d{5}$/.test(cleanPin)) {
            setError('Please enter a valid 6-digit Indian PIN code.');
            setProcessing(false);
            return;
        }

        const shipping = calculateShipping();
        const referralUsed = useReferralBalance && user ? user.referralBalance : 0;
        const totalDiscount = discount + referralUsed;
        const total = Math.max(0, cart.total + shipping - totalDiscount);
        const savedRef = localStorage.getItem('aethel_ref_code');

        const payload = {
            ...data,
            country: 'IN',
            zipCode: cleanPin,
            paymentMethod,
            items: cart.items,
            subtotal: cart.total,
            shipping,
            discount: totalDiscount,
            couponCode: appliedCoupon?.code,
            referralBalanceUsed: referralUsed,
            referralCode: savedRef,
            total
        };

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await res.json();

            if (res.ok) {
                localStorage.removeItem('applied_coupon');
                localStorage.removeItem('use_referral_balance');
                window.dispatchEvent(new Event('cart-updated'));
                router.push(`/checkout/success?order=${result.orderNumber}`);
            } else {
                setError(result.error || 'Checkout failed');
                setProcessing(false);
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
            setProcessing(false);
        }
    };

    if (loading) return <div className="section container skeleton" style={{ height: '80vh', marginTop: '100px' }}></div>;
    if (!cart) return null;

    const shipping = calculateShipping();
    const referralUsed = useReferralBalance && user ? user.referralBalance : 0;
    const grossSubtotal = cart.subtotal ?? cart.total;
    const collectionDiscount = cart.collectionDiscount || 0;
    const finalTotal = Math.max(0, cart.total + shipping - discount - referralUsed);
    const currency = settings.currencySymbol || '₹';

    return (
        <div className="checkout-page">
            <div className="container">
                <header className="checkout-header">
                    <h1 className="page-title">Checkout</h1>
                    <div className="breadcrumb">
                        <Link href="/cart">Cart</Link>
                        <span className="separator">/</span>
                        <span className="current">Checkout</span>
                    </div>
                </header>

                <div className="india-shipping-notice">
                    <strong>Pan-India Delivery:</strong> We ship across India. Visitors from other countries are welcome to browse our online catalogue and journal.
                </div>

                <div className="checkout-grid">
                    <div className="checkout-main">
                        {!user && (
                            <div className="guest-login-notice">
                                <p>Already have an account? <Link href="/account">Log in</Link> for a faster experience and order tracking.</p>
                            </div>
                        )}

                        <form className="checkout-form" onSubmit={handleCheckout}>
                            {error && <div className="error-banner">{error}</div>}

                            <section className="checkout-section">
                                <h2 className="section-heading">Contact Information</h2>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Email Address</label>
                                        <input type="email" name="email" defaultValue={user?.email || ''} required placeholder="email@example.com" />
                                    </div>
                                    <div className="form-group">
                                        <label>Mobile Number (India)</label>
                                        <input type="tel" name="phone" defaultValue={user?.phone || ''} required placeholder="+91 98765 43210" />
                                    </div>
                                </div>
                            </section>

                            <section className="checkout-section">
                                <h2 className="section-heading">Shipping Address (India)</h2>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>First Name</label>
                                        <input type="text" name="firstName" defaultValue={user?.firstName || ''} required placeholder="First Name" />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name</label>
                                        <input type="text" name="lastName" defaultValue={user?.lastName || ''} required placeholder="Last Name" />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Street Address / Landmark</label>
                                    <input type="text" name="address" required placeholder="House / Flat No., Street, Area, Landmark" />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>City</label>
                                        <input type="text" name="city" required placeholder="Mumbai, Delhi, Bengaluru..." />
                                    </div>
                                    <div className="form-group">
                                        <label>State</label>
                                        <select name="state" required defaultValue="Maharashtra">
                                            {INDIAN_STATES.map((st) => (
                                                <option key={st} value={st}>{st}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>6-Digit PIN Code</label>
                                        <input
                                            type="text"
                                            name="zipCode"
                                            maxLength={6}
                                            inputMode="numeric"
                                            value={zipCode}
                                            onChange={e => setZipCode(e.target.value.replace(/\D/g, ''))}
                                            required
                                            placeholder="400001"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Country / Region</label>
                                        <input type="text" value="India (IN) — Delivery Available" readOnly style={{ background: 'var(--surface-muted)', cursor: 'not-allowed', color: 'var(--text-secondary)' }} />
                                        <input type="hidden" name="country" value="IN" />
                                    </div>
                                </div>

                                <PincodeChecker
                                    initialPincode={zipCode}
                                    onServiceabilityChange={handleServiceabilityChange}
                                />
                            </section>

                            <section className="checkout-section">
                                <h2 className="section-heading">Payment Method (INR)</h2>
                                <div className="payment-selector">
                                    <label className={`payment-card ${paymentMethod === 'UPI' ? 'active' : ''}`}>
                                        <input type="radio" name="paymentMethod" value="UPI" checked={paymentMethod === 'UPI'} onChange={() => setPaymentMethod('UPI')} />
                                        <div className="payment-card-content">
                                            <span className="payment-card-title">UPI / QR Code</span>
                                            <span className="payment-card-desc">GPay, PhonePe, Paytm, BHIM</span>
                                        </div>
                                    </label>
                                    <label className={`payment-card ${paymentMethod === 'RAZORPAY' ? 'active' : ''}`}>
                                        <input type="radio" name="paymentMethod" value="RAZORPAY" checked={paymentMethod === 'RAZORPAY'} onChange={() => setPaymentMethod('RAZORPAY')} />
                                        <div className="payment-card-content">
                                            <span className="payment-card-title">Cards / NetBanking</span>
                                            <span className="payment-card-desc">Visa, Mastercard, RuPay</span>
                                        </div>
                                    </label>
                                    <label className={`payment-card ${paymentMethod === 'COD' ? 'active' : ''} ${pincodeStatus?.serviceable && !pincodeStatus.codAvailable ? 'disabled' : ''}`}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="COD"
                                            checked={paymentMethod === 'COD'}
                                            disabled={pincodeStatus?.serviceable && !pincodeStatus.codAvailable}
                                            onChange={() => setPaymentMethod('COD')}
                                        />
                                        <div className="payment-card-content">
                                            <span className="payment-card-title">Cash on Delivery</span>
                                            <span className="payment-card-desc">
                                                {pincodeStatus?.serviceable && !pincodeStatus.codAvailable
                                                    ? 'Prepaid for this PIN'
                                                    : 'Pay upon delivery'}
                                            </span>
                                        </div>
                                    </label>
                                </div>

                                <div className="payment-details-info">
                                    {paymentMethod === 'UPI' && settings.upiId && (
                                        <div className="qr-box">
                                            <div className="qr-header">
                                                <span className="qr-badge">Instant UPI Pay</span>
                                                <p>Scan to pay {currency}{finalTotal.toFixed(2)}</p>
                                            </div>
                                            <div className="qr-image-wrap">
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`upi://pay?pa=${settings.upiId}&pn=Aethel%20Parfums&am=${finalTotal.toFixed(2)}&cu=INR`)}`}
                                                    alt="Aethel Parfums UPI QR Code"
                                                />
                                            </div>
                                            <div className="qr-footer">
                                                <code>VPA: {settings.upiId}</code>
                                            </div>
                                        </div>
                                    )}
                                    {paymentMethod === 'RAZORPAY' && (
                                        <div className="method-notice">
                                            <span>💳</span> Your order will be placed and queued for secure INR Card / NetBanking verification via Razorpay.
                                        </div>
                                    )}
                                    {paymentMethod === 'COD' && (
                                        <div className="method-notice">
                                            <span>💵</span> Pay precisely {currency}{finalTotal.toFixed(2)} in cash or UPI to our Delhivery / Shiprocket delivery partner at your doorstep.
                                        </div>
                                    )}
                                </div>
                            </section>

                            <button
                                type="submit"
                                className="atc-btn-main btn-lg mt-4"
                                disabled={processing || cart.items.some(item => !item.product.inStock || item.product.stock === 0)}
                            >
                                {processing ? 'Placing Order...' :
                                 cart.items.some(item => !item.product.inStock || item.product.stock === 0) ? 'Correct Order to Proceed' :
                                 `Complete Order • ${currency}${finalTotal.toFixed(2)}`}
                            </button>
                        </form>
                    </div>

                    <aside className="checkout-sidebar">
                        <div className="order-summary-box">
                            <h3 className="summary-title">Order Summary</h3>
                            <div className="summary-items">
                                {cart.items.map(item => {
                                    const unitPrice = item.unitPrice ?? (item.product.salePrice || item.product.price);
                                    const lineGross = item.lineSubtotal ?? unitPrice * item.quantity;
                                    const lineNet = item.netLineTotal ?? lineGross;
                                    return (
                                        <div key={item.id} className="summary-item">
                                            <div className="summary-item-img">
                                                <img src={item.product.images[0]} alt={item.product.name} />
                                                <span className="summary-item-qty">{item.quantity}</span>
                                            </div>
                                            <div className="summary-item-info">
                                                <h4>{item.product.name}</h4>
                                                <p>{item.volume || '100ml'} {item.collectiveApplied ? '· −20% Set' : ''}</p>
                                            </div>
                                            <div className="summary-item-price">
                                                {item.collectiveApplied && (
                                                    <div style={{ fontSize: '0.72rem', color: '#888', textDecoration: 'line-through', fontWeight: 400 }}>
                                                        {currency}{lineGross.toLocaleString('en-IN')}
                                                    </div>
                                                )}
                                                {currency}{lineNet.toLocaleString('en-IN')}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="coupon-inline">
                                <input
                                    type="text"
                                    placeholder="Promo code"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                />
                                <button type="button" onClick={() => verifyAndApplyCoupon(couponCode, cart.total)}>Apply</button>
                            </div>
                            {couponError && <p className="coupon-err">{couponError}</p>}

                            <div className="summary-calculations">
                                <div className="sum-row">
                                    <span>Individual Subtotal</span>
                                    <span>{currency}{grossSubtotal.toLocaleString('en-IN')}</span>
                                </div>
                                {collectionDiscount > 0 && (
                                    <div className="sum-row discount">
                                        <span>Collective Discount (20% off 3+)</span>
                                        <span>-{currency}{collectionDiscount.toLocaleString('en-IN')}</span>
                                    </div>
                                )}
                                <div className="sum-row">
                                    <span>India Shipping</span>
                                    <span>{shipping === 0 ? 'Free' : `${currency}${shipping.toLocaleString('en-IN')}`}</span>
                                </div>
                                {(discount > 0 || referralUsed > 0) && (
                                    <div className="sum-row discount">
                                        <span>Promo / Credits</span>
                                        <span>-{currency}{(discount + referralUsed).toLocaleString('en-IN')}</span>
                                    </div>
                                )}
                                <div className="sum-total">
                                    <span>Total (incl. GST)</span>
                                    <span>{currency}{finalTotal.toLocaleString('en-IN')}</span>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            <style jsx>{`
                .checkout-page { padding: 140px 0 100px; background: var(--surface-page); color: var(--text-primary); min-height: 100vh; }
                .checkout-header { text-align: center; margin-bottom: 2rem; }
                .page-title { font-family: var(--font-heading); font-size: 2.5rem; margin-bottom: 0.5rem; color: var(--text-primary); }
                .breadcrumb { font-size: 0.8rem; color: var(--text-muted); letter-spacing: 0.05em; text-transform: uppercase; display: flex; justify-content: center; gap: 10px; }
                .separator { opacity: 0.35; }
                .current { color: var(--text-primary); font-weight: 600; }
                .india-shipping-notice { background: var(--notice-bg); border: 1px solid var(--notice-border); color: var(--notice-text); padding: 14px 20px; border-radius: 8px; margin-bottom: 2.5rem; font-size: 0.9rem; text-align: center; }

                .checkout-grid { display: grid; grid-template-columns: 1fr 400px; gap: 50px; align-items: start; }

                .guest-login-notice { background: var(--surface-card); color: var(--text-secondary); padding: 18px 22px; border-radius: 8px; border: 1px solid var(--surface-border); margin-bottom: 24px; font-size: 0.9rem; }
                .guest-login-notice a { color: var(--text-gold); font-weight: 600; text-decoration: underline; }

                .checkout-form { display: flex; flex-direction: column; gap: 30px; }
                .checkout-section { background: var(--surface-card); padding: 28px; border-radius: 12px; border: 1px solid var(--surface-border); color: var(--text-primary); }
                .section-heading { font-family: var(--font-heading); font-size: 1.4rem; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid var(--surface-border); color: var(--text-primary); }

                .form-group { margin-bottom: 18px; }
                .form-group label { display: block; font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 7px; font-weight: 600; }
                .form-group input, .form-group select { width: 100%; border: 1px solid var(--surface-border); padding: 11px 14px; border-radius: 6px; background: var(--surface-input); outline: none; transition: border-color 0.2s; font-size: 0.95rem; color: var(--text-primary); }
                .form-group input:focus, .form-group select:focus { border-color: var(--color-gold); }
                .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }

                .payment-selector { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
                .payment-card { border: 1px solid var(--surface-border); padding: 16px; border-radius: 8px; cursor: pointer; transition: all 0.2s; background: var(--surface-muted); color: var(--text-primary); }
                .payment-card:hover { border-color: var(--color-gold); }
                .payment-card.active { border-color: var(--color-gold); background: var(--surface-card); box-shadow: var(--shadow-sm); }
                .payment-card.disabled { opacity: 0.5; cursor: not-allowed; }
                .payment-card input { display: none; }
                .payment-card-title { display: block; font-weight: 600; font-size: 0.9rem; margin-bottom: 4px; color: var(--text-primary); }
                .payment-card-desc { display: block; font-size: 0.72rem; color: var(--text-muted); }

                .qr-box { background: var(--surface-muted); padding: 28px; border-radius: 12px; text-align: center; border: 2px dashed var(--surface-border); color: var(--text-primary); }
                .qr-header { margin-bottom: 18px; }
                .qr-badge { background: var(--btn-contrast-bg); color: var(--btn-contrast-text); font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.1em; padding: 4px 10px; border-radius: 20px; margin-bottom: 8px; display: inline-block; }
                .qr-image-wrap { background: #fff; display: inline-block; padding: 12px; border-radius: 8px; box-shadow: var(--shadow-sm); margin-bottom: 14px; }
                .qr-footer code { font-size: 0.85rem; background: var(--surface-card); color: var(--text-primary); border: 1px solid var(--surface-border); padding: 4px 10px; border-radius: 4px; }

                .method-notice { padding: 18px; background: var(--surface-muted); border-radius: 8px; border: 1px solid var(--surface-border); font-size: 0.9rem; color: var(--text-secondary); }
                .method-notice span { font-size: 1.15rem; margin-right: 8px; }

                .order-summary-box { background: var(--surface-card); color: var(--text-primary); padding: 28px; border-radius: 12px; border: 1px solid var(--surface-border); position: sticky; top: 120px; }
                .summary-items { max-height: 340px; overflow-y: auto; margin-bottom: 20px; }
                .summary-item { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
                .summary-item-img { position: relative; width: 62px; height: 62px; border-radius: 6px; overflow: hidden; border: 1px solid var(--surface-border); flex-shrink: 0; }
                .summary-item-img img { width: 100%; height: 100%; object-fit: cover; }
                .summary-item-qty { position: absolute; top: -4px; right: -4px; background: var(--btn-contrast-bg); color: var(--btn-contrast-text); width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: bold; }
                .summary-item-info h4 { font-size: 0.9rem; margin-bottom: 2px; color: var(--text-primary); }
                .summary-item-info p { font-size: 0.75rem; color: var(--text-muted); }
                .summary-item-price { margin-left: auto; font-weight: 600; font-size: 0.9rem; color: var(--text-primary); }

                .coupon-inline { display: flex; gap: 8px; margin-bottom: 10px; }
                .coupon-inline input { flex: 1; padding: 9px 12px; border: 1px solid var(--surface-border); border-radius: 6px; font-size: 0.85rem; background: var(--surface-input); color: var(--text-primary); }
                .coupon-inline button { background: var(--btn-contrast-bg); color: var(--btn-contrast-text); border: none; border-radius: 6px; padding: 0 16px; font-weight: 600; font-size: 0.8rem; cursor: pointer; }
                .coupon-err { color: #f87171; font-size: 0.75rem; margin-bottom: 10px; }

                .summary-calculations { border-top: 1px solid var(--surface-border); padding-top: 18px; display: flex; flex-direction: column; gap: 10px; }
                .sum-row { display: flex; justify-content: space-between; font-size: 0.9rem; color: var(--text-secondary); }
                .sum-row.discount { color: var(--bundle-unlocked-text); font-weight: 600; }
                .sum-total { border-top: 1px solid var(--surface-border); padding-top: 14px; margin-top: 4px; display: flex; justify-content: space-between; font-weight: 700; font-size: 1.2rem; color: var(--text-primary); }

                .atc-btn-main { background: var(--btn-contrast-bg); color: var(--btn-contrast-text); width: 100%; padding: 18px; border: none; border-radius: 8px; font-weight: 700; font-size: 1rem; cursor: pointer; transition: transform 0.2s, background 0.2s; }
                .atc-btn-main:hover { background: var(--btn-contrast-hover); transform: translateY(-2px); }
                .atc-btn-main:disabled { background: var(--surface-muted); color: var(--text-muted); cursor: not-allowed; transform: none; }
                .error-banner { padding: 15px; background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; border-radius: 6px; font-size: 0.9rem; }

                @media (max-width: 991px) {
                    .checkout-grid { grid-template-columns: 1fr; }
                    .payment-selector { grid-template-columns: 1fr; }
                    .form-row { grid-template-columns: 1fr; }
                }
            `}</style>
        </div>
    );
}
