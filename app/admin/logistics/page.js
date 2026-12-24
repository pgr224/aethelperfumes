'use client';
import { useState } from 'react';
import { Truck, MapPin, CheckCircle, Settings, ShieldCheck } from 'lucide-react';

export default function AdminLogisticsPage() {
  const [couriers, setCouriers] = useState([
    { id: 1, name: 'Delhivery Express', type: 'Surface & Air', cod: true, active: true, avgDays: '2-4 Days' },
    { id: 2, name: 'Shiprocket Direct', type: 'Aggregator API', cod: true, active: true, avgDays: '2-5 Days' },
    { id: 3, name: 'India Post SpeedPost', type: 'Government SpeedPost', cod: false, active: true, avgDays: '3-6 Days' },
    { id: 4, name: 'BlueDart Express', type: 'Premium Air', cod: true, active: false, avgDays: '1-2 Days' }
  ]);

  const toggleCourier = (id) => {
    setCouriers(couriers.map(c => c.id === id ? { ...c, active: !c.active } : c));
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <span className="section-subtitle">Fulfillment & Delivery</span>
        <h1 className="section-title" style={{ textAlign: 'left', margin: 0 }}>Indian Logistics & Transport Partners</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Partners Table */}
        <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Truck size={20} /> Active Delivery Carriers
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left', color: 'var(--color-gray)' }}>
                  <th style={{ padding: '12px' }}>Carrier Partner</th>
                  <th style={{ padding: '12px' }}>Mode</th>
                  <th style={{ padding: '12px' }}>COD Support</th>
                  <th style={{ padding: '12px' }}>Estimated SLA</th>
                  <th style={{ padding: '12px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {couriers.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: '#fff' }}>{c.name}</td>
                    <td style={{ padding: '12px', color: 'var(--color-gray-light)' }}>{c.type}</td>
                    <td style={{ padding: '12px' }}>
                      {c.cod ? <span style={{ color: '#10b981' }}>✓ COD Allowed</span> : <span style={{ color: 'var(--color-gray)' }}>Prepaid Only</span>}
                    </td>
                    <td style={{ padding: '12px', color: 'var(--color-gold)' }}>{c.avgDays}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => toggleCourier(c.id)}
                        className={c.active ? 'btn btn-gold-sm' : 'btn btn-outline-sm'}
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        {c.active ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shipping Fee Rules */}
        <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={20} /> Shipping Fee Rules
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <strong style={{ color: '#fff' }}>Metro Cities (Delhi, Mumbai, BLR):</strong>
              <p style={{ color: 'var(--color-gray)', marginTop: '4px' }}>Free Express Delivery on all orders above ₹999.</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <strong style={{ color: '#fff' }}>Rest of India:</strong>
              <p style={{ color: 'var(--color-gray)', marginTop: '4px' }}>Standard ₹50 fee for orders under ₹1499.</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <strong style={{ color: '#fff' }}>Cash on Delivery (COD) Fee:</strong>
              <p style={{ color: 'var(--color-gray)', marginTop: '4px' }}>Flat ₹49 verification fee on COD orders.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
