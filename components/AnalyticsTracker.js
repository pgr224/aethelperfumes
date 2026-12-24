'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const detectDevice = () => {
      const width = window.innerWidth;
      if (width < 768) return 'mobile';
      if (width <= 1024) return 'tablet';
      return 'desktop';
    };

    const trackPageview = async () => {
      try {
        let sessionId = sessionStorage.getItem('aethel_session_id');
        if (!sessionId) {
          sessionId = 'sess_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
          sessionStorage.setItem('aethel_session_id', sessionId);
        }

        await fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: 'pageview',
            path: pathname,
            sessionId,
            referrer: document.referrer || 'direct',
            userAgent: navigator.userAgent,
            device: detectDevice(),
          }),
        });
      } catch (err) {
        // Silently swallow analytics failure
      }
    };

    trackPageview();
  }, [pathname]);

  return null;
}
