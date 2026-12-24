'use client';
import { useState } from 'react';
import { CreditCard, QrCode, DollarSign, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function AdminIntegrationsPage() {
  const [gateways, setGateways] = useState([
    { id: 'upi', name: 'UPI Direct / PhonePe / GooglePay', type: 'Payment', status: 'Connected', badge: 'Active', desc: '0% Transaction Fee Instant VPA Settlement' },
    { id: 'razorpay', name: 'Razorpay Gateway', type: 'Payment', status: 'Connected', badge: 'Active', desc: 'Cards, NetBanking, UPI, EMI' },
    { id: 'cod', name: 'Cash On Delivery (COD)', type: 'Payment', status: 'Connected', badge: 'Active', desc: 'OTP Verified COD with ₹49 handling charge' },
    { id: 'delhivery', name: 'Delhivery B2C API', type: 'Logistics', status: 'Connected', badge: 'Active', desc: 'Auto AWB generation & manifest pickup' },
    { id: 'shiprocket', name: 'Shiprocket Multi-Courier', type: 'Logistics', status: 'Connected', badge: 'Active', desc: 'Automatic rate comparison across 12 couriers' }
  ]);

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <span className="section-subtitle">Ecosystem Connectivity</span>
        <h1 className="section-title" style={{ textAlign: 'left', margin: 0 }}>Third-Party Payment & Carrier Integrations</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
        {gateways.map(g => (
          <div key={g.id} style={{ background: 'var(--color-black-light)', padding: '1.8rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: 'var(--color-gold)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{g.type} INTEGRATION</span>
                <h3 style={{ fontSize: '1.1rem', color: '#fff', marginTop: '4px' }}>{g.name}</h3>
              </div>
              <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={14} /> {g.status}
              </span>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--color-gray)', lineHeight: '1.5', marginBottom: '1.2rem' }}>
              {g.desc}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-light)' }}>Environment: <strong>Production / Cloudflare Workers</strong></span>
              <button className="btn btn-outline-sm" style={{ fontSize: '0.75rem' }}>
                Configure Keys
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
