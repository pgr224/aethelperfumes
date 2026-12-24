'use client';
import { useRef } from 'react';
import { Printer, X } from 'lucide-react';

export default function GSTInvoiceModal({ order, onClose }) {
  const printRef = useRef(null);

  if (!order) return null;

  const subtotal = order.subtotal || order.total * 0.8475;
  const cgst = subtotal * 0.09;
  const sgst = subtotal * 0.09;
  const shipping = order.shipping || 0;
  const discount = order.discount || 0;
  const grandTotal = order.total;

  const handlePrint = () => {
    if (!printRef.current) return;
    const printContent = printRef.current.innerHTML;
    const win = window.open('', '', 'height=700,width=900');
    if (!win) return;
    win.document.write('<html><head><title>GST Tax Invoice - ' + order.orderNumber + '</title>');
    win.document.write('<style>');
    win.document.write('body { font-family: Arial, sans-serif; padding: 30px; color: #000; }');
    win.document.write('table { width: 100%; border-collapse: collapse; margin-top: 20px; }');
    win.document.write('th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 13px; }');
    win.document.write('th { background: #f5f5f5; }');
    win.document.write('</style></head><body>');
    win.document.write(printContent);
    win.document.write('</body></html>');
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
  };

  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  };

  const modalStyle = {
    backgroundColor: '#ffffff',
    color: '#111111',
    width: '100%',
    maxWidth: '850px',
    maxHeight: '90vh',
    overflowY: 'auto',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
    position: 'relative'
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {/* Modal Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #eee', paddingBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#111' }}>GST Tax Invoice</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handlePrint} className="btn btn-gold-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Printer size={16} /> Print / Save PDF
            </button>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666' }}>
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div ref={printRef}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #111', paddingBottom: '15px' }}>
            <div>
              <div style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '2px' }}>AETHEL PARFUMS</div>
              <div style={{ fontSize: '12px', color: '#555', marginTop: '4px' }}>
                Haute Parfumerie & Luxury Fragrances<br />
                GSTIN: 27AABCU9603R1ZM | HSN Code: 33072000<br />
                Mumbai, Maharashtra, India
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '13px' }}>
              <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#b58a57' }}>TAX INVOICE</div>
              <div><strong>Invoice No:</strong> INV-{order.orderNumber}</div>
              <div><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
              <div><strong>Payment Method:</strong> {order.paymentMethod || 'UPI'}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '13px' }}>
            <div style={{ width: '48%' }}>
              <strong style={{ color: '#b58a57', textTransform: 'uppercase', fontSize: '11px' }}>Billed To / Shipping Address</strong>
              <div style={{ fontWeight: 'bold', marginTop: '4px' }}>{order.firstName} {order.lastName}</div>
              <div>{order.address}</div>
              <div>{order.city}, {order.zipCode}, {order.country || 'India'}</div>
              <div>Phone: {order.phone || 'N/A'}</div>
              <div>Email: {order.email}</div>
            </div>
            <div style={{ width: '48%', textAlign: 'right' }}>
              <strong style={{ color: '#b58a57', textTransform: 'uppercase', fontSize: '11px' }}>Order Status & Transport</strong>
              <div style={{ marginTop: '4px' }}><strong>Status:</strong> {order.status ? order.status.toUpperCase() : 'PENDING'}</div>
              <div><strong>Carrier:</strong> {order.carrier || 'Delhivery / Shiprocket'}</div>
              <div><strong>Tracking AWB:</strong> {order.trackingNumber || 'N/A'}</div>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '24px', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Item Description</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>HSN</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Price</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Total (INR)</th>
              </tr>
            </thead>
            <tbody>
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px' }}>{item.product ? item.product.name : `Product #${item.productId}`}</td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>330720</td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>{item.quantity}</td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>₹{(item.price || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>₹{((item.price || 0) * item.quantity).toLocaleString('en-IN')}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ padding: '10px', textAlign: 'center' }}>Custom Perfume Order Batch</td>
                </tr>
              )}
            </tbody>
          </table>

          <div style={{ width: '320px', marginLeft: 'auto', marginTop: '20px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>Taxable Value:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>CGST (9%):</span>
              <span>₹{cgst.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>SGST (9%):</span>
              <span>₹{sgst.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>Shipping Charge:</span>
              <span>₹{shipping.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#166534' }}>
                <span>Discount Applied:</span>
                <span>-₹{discount.toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '2px solid #111', fontWeight: 'bold', fontSize: '15px' }}>
              <span>Grand Total:</span>
              <span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div style={{ marginTop: '40px', fontSize: '11px', textAlign: 'center', color: '#777', borderTop: '1px solid #eee', paddingTop: '12px' }}>
            This is a computer-generated GST tax invoice. No signature required. Thank you for choosing AETHEL PARFUMS.
          </div>
        </div>
      </div>
    </div>
  );
}
