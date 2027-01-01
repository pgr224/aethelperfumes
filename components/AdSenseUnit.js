'use client';
import { useEffect } from 'react';

const DEFAULT_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';

export default function AdSenseUnit({
  client = DEFAULT_CLIENT,
  slot = '',
  format = 'auto',
  responsive = 'true',
  className = '',
  label = 'Advertisement'
}) {
  const isConfigured = /^ca-pub-\d{10,}$/.test(client) && /^\d+$/.test(slot);

  useEffect(() => {
    if (!isConfigured) return;
    try {
      if (typeof window !== 'undefined') {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (err) {
      console.warn('AdSense slot init error:', err);
    }
  }, [isConfigured]);

  if (!isConfigured) return null;

  return (
    <aside
      className={`adsense-wrapper ${className}`}
      aria-label={label}
      style={{ margin: '2rem auto', textAlign: 'center', maxWidth: '100%', overflow: 'hidden' }}
    >
      <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#9ca3af', marginBottom: '6px' }}>
        {label}
      </div>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive}
      />
    </aside>
  );
}
