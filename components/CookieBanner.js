'use client';
import { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export default function CookieBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('aethel_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = async (choice = 'all') => {
    localStorage.setItem('aethel_cookie_consent', choice);
    setShow(false);

    try {
      let sessionId = sessionStorage.getItem('aethel_session_id') || 'sess_default';
      await fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'cookie_consent',
          path: window.location.pathname,
          sessionId,
          metadata: { choice }
        })
      });
    } catch (e) {}
  };

  if (!show) return null;

  return (
    <div className="cookie-banner-wrap">
      <div className="cookie-banner">
        <div className="cookie-icon-box">
          <ShieldCheck size={24} className="cookie-icon" />
        </div>
        <div className="cookie-content">
          <h4>Privacy & Cookie Preferences</h4>
          <p>
            We use cookies for essential site functionality, analytics, and personalized content/ads in compliance with our{' '}
            <a href="/p/privacy-policy" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>Privacy Policy</a>
            {' '}and{' '}
            <a href="/p/cookie-policy" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>Cookie Policy</a>.
          </p>
        </div>
        <div className="cookie-actions">
          <button onClick={() => handleAccept('essential')} className="btn btn-outline-sm">
            Essential
          </button>
          <button onClick={() => handleAccept('all')} className="btn btn-gold-sm">
            Accept All
          </button>
          <button onClick={() => setShow(false)} className="cookie-close-btn" aria-label="Close">
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
