'use client';
import { useState } from 'react';
import { Truck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`/api/shipping/pincode?pincode=${pincode}`);
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ serviceable: false, message: 'Failed to verify PIN code serviceability.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '0.88rem', fontWeight: '600' }}>
        <Truck size={18} style={{ color: 'var(--color-gold)' }} />
        <span>Check Delivery & PIN Code Serviceability</span>
      </div>

      <form onSubmit={handleCheck} style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          maxLength={6}
          placeholder="Enter 6-digit PIN Code"
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid #ccc',
            borderRadius: '6px',
            fontSize: '0.85rem',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          disabled={loading || pincode.length !== 6}
          className="btn btn-outline-dark"
          style={{ padding: '8px 16px', fontSize: '0.82rem' }}
        >
          {loading ? 'Checking...' : 'Check'}
        </button>
      </form>

      {result && (
        <div style={{ marginTop: '10px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px', color: result.serviceable ? '#166534' : '#991b1b' }}>
          {result.serviceable ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{result.message} {result.estimatedDays ? `(${result.estimatedDays})` : ''}</span>
        </div>
      )}
    </div>
  );
}
