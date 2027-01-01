'use client';
import { useState } from 'react';
import { Truck, CheckCircle2, AlertCircle, Globe2 } from 'lucide-react';

export default function PincodeChecker({ onServiceabilityChange = null, initialPincode = '' }) {
  const [pincode, setPincode] = useState(initialPincode);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async (e) => {
    if (e) e.preventDefault();
    if (!pincode || pincode.length !== 6) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`/api/shipping/pincode?country=IN&pincode=${pincode}`);
      const data = await res.json();
      setResult(data);
      if (onServiceabilityChange) onServiceabilityChange(data);
    } catch (e) {
      const errRes = { serviceable: false, message: 'Failed to verify PIN code serviceability.' };
      setResult(errRes);
      if (onServiceabilityChange) onServiceabilityChange(errRes);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '24px', padding: '16px', background: 'var(--surface-muted)', borderRadius: '8px', border: '1px solid var(--surface-border)', color: 'var(--text-primary)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px', fontSize: '0.88rem', fontWeight: '600', flexWrap: 'wrap' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Truck size={18} style={{ color: 'var(--text-gold)' }} />
          <span>Check India Delivery & PIN Code</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: '500', color: 'var(--text-secondary)', background: 'var(--surface-card)', border: '1px solid var(--surface-border)', padding: '2px 8px', borderRadius: '999px' }}>
          <Globe2 size={12} /> India Delivery
        </span>
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          maxLength={6}
          inputMode="numeric"
          placeholder="Enter 6-digit Indian PIN Code"
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleCheck();
            }
          }}
          style={{
            flex: 1,
            padding: '9px 12px',
            border: '1px solid var(--surface-border)',
            borderRadius: '6px',
            fontSize: '0.85rem',
            outline: 'none',
            background: 'var(--surface-input)',
            color: 'var(--text-primary)'
          }}
        />
        <button
          type="button"
          onClick={handleCheck}
          disabled={loading || pincode.length !== 6}
          className="btn btn-outline-dark"
          style={{ padding: '9px 16px', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
        >
          {loading ? 'Checking...' : 'Check'}
        </button>
      </div>

      {result && (
        <div style={{ marginTop: '10px', fontSize: '0.82rem', color: result.serviceable ? 'var(--bundle-unlocked-text)' : '#f87171' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500' }}>
            {result.serviceable ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{result.message} {result.estimatedDays ? `(${result.estimatedDays})` : ''}</span>
          </div>
          {result.serviceable && (
            <div style={{ marginTop: '4px', marginLeft: '22px', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              {result.zone && <span>{result.zone} • </span>}
              <span>{result.codAvailable ? 'COD & Prepaid available' : 'Prepaid'}</span>
            </div>
          )}
        </div>
      )}

      <p style={{ marginTop: '8px', marginBottom: 0, fontSize: '0.73rem', color: 'var(--text-muted)' }}>
        Shipping across India. International visitors may browse our online catalogue.
      </p>
    </div>
  );
}
