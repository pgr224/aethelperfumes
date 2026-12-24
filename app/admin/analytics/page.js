'use client';
import { useState, useEffect } from 'react';
import { Eye, ShoppingBag, ShieldCheck, Smartphone, Monitor, Tablet, TrendingUp, RefreshCw } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/analytics');
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner" style={{ margin: '5rem auto' }}></div>;

  const summary = data?.summary || {
    pageviews: 0,
    productViews: 0,
    cartAdditions: 0,
    cookieOptIns: 0,
    totalOrders: 0,
    totalRevenue: 0,
    conversionRate: '0.00%',
    deviceBreakdown: { mobile: 0, tablet: 0, desktop: 0 }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <span className="section-subtitle">Real-time Telemetry</span>
          <h1 className="section-title" style={{ textAlign: 'left', margin: 0 }}>Site Analytics & User Behavior</h1>
        </div>
        <button onClick={fetchAnalytics} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
          <RefreshCw size={16} /> Refresh Metrics
        </button>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <KpiCard icon={<Eye color="#b58a57" />} title="Total Pageviews" value={summary.pageviews} subtitle="Storefront Traffic" />
        <KpiCard icon={<ShoppingBag color="#3b82f6" />} title="Product Views" value={summary.productViews} subtitle="Catalog Engagement" />
        <KpiCard icon={<TrendingUp color="#10b981" />} title="Conversion Rate" value={summary.conversionRate} subtitle={`${summary.totalOrders} Completed Orders`} />
        <KpiCard icon={<ShieldCheck color="#f59e0b" />} title="Cookie Consent" value={summary.cookieOptIns} subtitle="Opted-in Users" />
      </div>

      {/* Device Breakdown & Traffic Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
        <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)' }}>Device Breakdown</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <DeviceRow icon={<Smartphone size={20} />} label="Mobile (Android / iPhone 2x2 Grid)" count={summary.deviceBreakdown?.mobile || 0} total={summary.pageviews} color="#10b981" />
            <DeviceRow icon={<Tablet size={20} />} label="Tablet (4x3 Grid)" count={summary.deviceBreakdown?.tablet || 0} total={summary.pageviews} color="#3b82f6" />
            <DeviceRow icon={<Monitor size={20} />} label="Desktop (High Resolution)" count={summary.deviceBreakdown?.desktop || 0} total={summary.pageviews} color="#b58a57" />
          </div>
        </div>

        <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)' }}>Ad Optimization & Cookie Intel</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-gray-light)', lineHeight: '1.6', marginBottom: '1.2rem' }}>
            User behavior telemetry tracks customer navigation paths, search keywords, and AdSense interaction slots.
          </p>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
              <span>Cookie Acceptance Rate:</span>
              <strong style={{ color: '#10b981' }}>{summary.pageviews > 0 ? ((summary.cookieOptIns / summary.pageviews) * 100).toFixed(1) : 0}%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span>AdSense Ready Slots:</span>
              <strong style={{ color: 'var(--color-gold)' }}>Active (In-Feed & Sidebar)</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Telemetry Stream */}
      <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)' }}>Live Telemetry Log Stream</h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: 'var(--color-gray)' }}>
                <th style={{ padding: '10px' }}>Timestamp</th>
                <th style={{ padding: '10px' }}>Event Type</th>
                <th style={{ padding: '10px' }}>Page Path</th>
                <th style={{ padding: '10px' }}>Device</th>
                <th style={{ padding: '10px' }}>Referrer</th>
              </tr>
            </thead>
            <tbody>
              {data?.recentEvents && data.recentEvents.length > 0 ? (
                data.recentEvents.map((evt) => (
                  <tr key={evt.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '10px', color: 'var(--color-gray-light)' }}>{new Date(evt.createdAt).toLocaleTimeString()}</td>
                    <td style={{ padding: '10px' }}>
                      <span style={{ padding: '2px 8px', borderRadius: '4px', background: 'rgba(181, 138, 87, 0.15)', color: 'var(--color-gold)', textTransform: 'uppercase', fontSize: '0.7rem' }}>
                        {evt.eventType}
                      </span>
                    </td>
                    <td style={{ padding: '10px', fontFamily: 'monospace' }}>{evt.path || '/'}</td>
                    <td style={{ padding: '10px', textTransform: 'capitalize' }}>{evt.device}</td>
                    <td style={{ padding: '10px', color: 'var(--color-gray)' }}>{evt.referrer || 'Direct'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ padding: '20px', textAlign: 'center', color: 'var(--color-gray)' }}>No telemetry events logged yet. Visit the storefront to trigger events.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon, title, value, subtitle }) {
  return (
    <div style={{ background: 'var(--color-black-light)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        {icon}
        <span style={{ fontSize: '0.8rem', color: 'var(--color-gray)', textTransform: 'uppercase' }}>{title}</span>
      </div>
      <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#fff' }}>{value}</div>
      <div style={{ fontSize: '0.75rem', color: 'var(--color-gray)', marginTop: '4px' }}>{subtitle}</div>
    </div>
  );
}

function DeviceRow({ icon, label, count, total, color }) {
  const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {icon}
          <span>{label}</span>
        </div>
        <span><strong>{count}</strong> ({percentage}%)</span>
      </div>
      <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ height: '100%', background: color, width: `${percentage}%`, borderRadius: '3px' }} />
      </div>
    </div>
  );
}
