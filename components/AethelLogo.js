'use client';
import { useId } from 'react';

export function AethelEmblem({ size = 38, className = '' }) {
    const uid = useId().replace(/:/g, '');
    const gradMain = `aethel-gold-${uid}`;
    const gradSoft = `aethel-gold-soft-${uid}`;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 120 120"
            fill="none"
            className={`aethel-emblem ${className}`}
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={gradMain} x1="14" y1="10" x2="106" y2="110" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#f0d493" />
                    <stop offset="30%" stopColor="#cfa35c" />
                    <stop offset="68%" stopColor="#90662f" />
                    <stop offset="100%" stopColor="#ddba73" />
                </linearGradient>
                <linearGradient id={gradSoft} x1="18" y1="102" x2="102" y2="18" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9a6e34" />
                    <stop offset="50%" stopColor="#e7ca88" />
                    <stop offset="100%" stopColor="#a87b3d" />
                </linearGradient>
            </defs>

            <circle cx="60" cy="60" r="54" stroke={`url(#${gradMain})`} strokeWidth="3.4" />
            <circle cx="60" cy="60" r="47.2" stroke={`url(#${gradSoft})`} strokeWidth="1.4" opacity="0.92" />

            <path
                d="M50.5 29.5 L26.5 84.5 L21.5 84.5 L21.5 87 L35.8 87 L35.8 84.5 L30.8 84.5 L49.6 40.2 L65.2 84.5 L60.2 84.5 L60.2 87 L76.8 87 L76.8 84.5 L72.2 84.5 L53.4 29.5 Z"
                fill={`url(#${gradMain})`}
            />
            <path d="M36.8 61.5 L60.8 61.5 L60.2 64.6 L35.6 64.6 Z" fill={`url(#${gradMain})`} />

            <path
                d="M61.5 30 L61.5 32.6 L66.2 32.6 L66.2 51.8 C68.2 51.8 70.4 51.4 72.1 50.8 L72.1 32.8 L78.8 32.8 C87.8 32.8 92.6 37.4 92.6 44.8 C92.6 52.3 87.6 56.8 78.2 56.8 L73.2 56.8 L74.2 60 L79.2 60 C91.8 60 99.6 53.8 99.6 44.5 C99.6 35.4 91.9 30 78.8 30 Z"
                fill={`url(#${gradMain})`}
            />

            <g fill={`url(#${gradMain})`} transform="translate(38.5, 67.2) scale(0.92)">
                <path d="M8.8 5.2 C9.6 2.8 12.2 1.8 15.2 2.3 C18.8 2.4 21.8 4.7 22.5 8.1 C22.9 9.9 22.4 12.2 22 14 L22 18.8 L19.4 18.8 L19.1 14.5 L17.1 14.5 L16.7 18.8 L14.4 18.8 L14.4 14 L11.4 14 L11 18.8 L8.5 18.8 L8.5 14.2 L6.8 14.2 L6.4 18.8 L4.4 18.8 L4.4 11.4 C3.0 11.0 1.4 9.7 0.7 7.6 C0.1 5.6 0.9 3.6 2.3 2.8 C2.9 2.5 3.6 2.9 3.4 3.6 C3.0 4.8 2.4 6.2 3.1 7.2 C3.8 8.2 5.0 7.7 5.8 6.4 C6.6 5.2 7.6 5.0 8.8 5.2 Z" />
                <path d="M22.2 9.4 C23.4 10.6 23.7 12.4 23.4 14.1" stroke={`url(#${gradMain})`} strokeWidth="1.15" strokeLinecap="round" />
                <path d="M10.9 5.5 C12.1 5.3 13.1 6.5 12.7 8.3 C12.4 9.5 11.3 10.1 10.3 9.7" stroke="#16131c" strokeWidth="0.9" strokeLinecap="round" opacity="0.4" />
                <path d="M5.1 9.6 C4.1 10.7 2.8 10.9 2.0 10.3" stroke="#f7e8c2" strokeWidth="0.85" strokeLinecap="round" />
            </g>
        </svg>
    );
}

export default function AethelLogo({ variant = 'header', showTagline = false }) {
    const isFooter = variant === 'footer';
    const iconSize = isFooter ? 52 : 36;

    return (
        <span className={`aethel-logo-lockup aethel-logo-lockup--${variant}`}>
            <AethelEmblem size={iconSize} />
            <span className="aethel-logo-text">
                <strong className="aethel-logo-wordmark">AETHEL</strong>
                <span className="aethel-logo-sub">
                    {isFooter ? 'Parfums • Paris' : 'Parfums'}
                </span>
                {showTagline && (
                    <span className="aethel-logo-tagline">Secret for a Luxurious Life</span>
                )}
            </span>
        </span>
    );
}
