'use client';
import { useState } from 'react';
import { MessageSquare, Send, ShoppingBag, Truck, Sparkles } from 'lucide-react';

export default function AdminWhatsAppPage() {
  const [phone, setPhone] = useState('');
  const [template, setTemplate] = useState('order_confirm');
  const [orderId, setOrderId] = useState('');
  const [customMsg, setCustomMsg] = useState('');

  const generateWhatsAppLink = () => {
    let text = '';
    const cleanPhone = phone.replace(/\D/g, '');
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

    if (template === 'order_confirm') {
      text = `✨ Hello from AETHEL PARFUMS! Your order #${orderId || '1001'} has been confirmed and is being hand-crafted for dispatch. Track your shipment here: https://aethelparfums.com/account/orders`;
    } else if (template === 'shipped') {
      text = `🚚 AETHEL PARFUMS Update: Your fragrance order #${orderId || '1001'} is now out for delivery with Delhivery Express! Tracking AWB: AET-${Math.floor(100000 + Math.random() * 900000)}`;
    } else if (template === 'abandoned') {
      text = `💎 Special Royal Reserve Offer! We noticed you left rare extrait items in your AETHEL cart. Complete your order today & enjoy complimentary express delivery: https://aethelparfums.com/cart`;
    } else {
      text = customMsg;
    }

    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
  };

  const handleLaunchWhatsApp = (e) => {
    e.preventDefault();
    if (!phone) return alert('Please enter a mobile phone number');
    window.open(generateWhatsAppLink(), '_blank');
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <span className="section-subtitle">Customer Outreach</span>
        <h1 className="section-title" style={{ textAlign: 'left', margin: 0 }}>WhatsApp Campaign & Message Center</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Trigger Panel */}
        <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={20} /> Launch 1-Click WhatsApp Trigger
          </h3>

          <form onSubmit={handleLaunchWhatsApp} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-gray)', marginBottom: '6px' }}>Customer Phone Number (India 10-digit)</label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-gray)', marginBottom: '6px' }}>Template Category</label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="input"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <option value="order_confirm">Order Confirmation Message</option>
                <option value="shipped">Dispatch & Tracking Update</option>
                <option value="abandoned">Abandoned Cart Recovery</option>
                <option value="custom">Custom Broadcast Message</option>
              </select>
            </div>

            {(template === 'order_confirm' || template === 'shipped') && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-gray)', marginBottom: '6px' }}>Order Number</label>
                <input
                  type="text"
                  placeholder="e.g. ORD-9482"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="input"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            )}

            {template === 'custom' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-gray)', marginBottom: '6px' }}>Custom Message Body</label>
                <textarea
                  rows={4}
                  placeholder="Enter message text..."
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  className="input"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            )}

            <button type="submit" className="btn btn-gold-sm" style={{ padding: '12px', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.9rem' }}>
              <Send size={18} /> Open WhatsApp Web & Send
            </button>
          </form>
        </div>

        {/* Template Preview */}
        <div style={{ background: 'var(--color-black-light)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gold)' }}>Live Message Preview</h3>
          
          <div style={{ background: '#0b141a', color: '#e9edef', padding: '16px', borderRadius: '8px', border: '1px solid #222d34', fontSize: '0.88rem', lineHeight: '1.5', fontFamily: 'sans-serif' }}>
            <div style={{ color: '#25d366', fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '6px', textTransform: 'uppercase' }}>WhatsApp Direct Message</div>
            {phone ? (
              <div style={{ background: '#005c4b', color: '#fff', padding: '12px 14px', borderRadius: '8px', display: 'inline-block', maxWidth: '100%' }}>
                {template === 'order_confirm' && `✨ Hello from AETHEL PARFUMS! Your order #${orderId || '1001'} has been confirmed and is being hand-crafted for dispatch.`}
                {template === 'shipped' && `🚚 AETHEL PARFUMS Update: Your fragrance order #${orderId || '1001'} is now out for delivery with Delhivery Express!`}
                {template === 'abandoned' && `💎 Special Royal Reserve Offer! We noticed you left rare extrait items in your AETHEL cart.`}
                {template === 'custom' && (customMsg || 'Enter custom text...')}
              </div>
            ) : (
              <div style={{ color: '#8696a0', fontStyle: 'italic' }}>Enter phone number and choose template to generate live WhatsApp preview.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
