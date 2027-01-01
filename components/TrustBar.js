'use client';

import { useEffect, useState } from 'react';
import { Gift, LockKeyhole, Sparkles, Truck } from 'lucide-react';

export default function TrustBar({ settings = {} }) {
    const [activeBenefit, setActiveBenefit] = useState(null);
    const benefits = [
        {
            id: 'shipping',
            Icon: Truck,
            title: settings.trust1Title || 'Global Logistics',
            description: settings.trust1 || 'Complimentary worldwide shipping on orders over $150.'
        },
        {
            id: 'craft',
            Icon: Sparkles,
            title: settings.trust2Title || 'Artisanal Craft',
            description: settings.trust2 || 'Meticulously composed in Grasse with rare botanicals.'
        },
        {
            id: 'gifting',
            Icon: Gift,
            title: 'Luxury Gifting',
            description: 'Every order arrives in our signature magnetic boutique box.'
        },
        {
            id: 'payment',
            Icon: LockKeyhole,
            title: 'Secure Payment',
            description: 'Encrypted checkout for a seamless and private experience.'
        }
    ];

    useEffect(() => {
        if (!activeBenefit) return;

        function dismissOnEscape(event) {
            if (event.key === 'Escape') setActiveBenefit(null);
        }

        document.addEventListener('keydown', dismissOnEscape);
        return () => document.removeEventListener('keydown', dismissOnEscape);
    }, [activeBenefit]);

    return (
        <section className="trust-bar" aria-label="Shopping benefits">
            <ul
                className="trust-grid"
                onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') setActiveBenefit(null);
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setActiveBenefit(null);
                }}
            >
                {benefits.map(({ id, Icon, title, description }) => {
                    const isActive = activeBenefit === id;
                    const detailId = `trust-detail-${id}`;

                    return (
                        <li key={id}>
                            <button
                                type="button"
                                className="trust-icon"
                                aria-label={title}
                                aria-expanded={isActive}
                                aria-controls={detailId}
                                aria-describedby={detailId}
                                onPointerEnter={(event) => {
                                    if (event.pointerType === 'mouse') setActiveBenefit(id);
                                }}
                                onFocus={(event) => {
                                    if (event.currentTarget.matches(':focus-visible')) setActiveBenefit(id);
                                }}
                                onClick={() => setActiveBenefit(isActive ? null : id)}
                            >
                                <Icon size={20} aria-hidden="true" />
                            </button>
                            <div id={detailId} className="trust-detail" hidden={!isActive}>
                                <strong>{title}</strong>
                                <p>{description}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
