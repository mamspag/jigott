"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../utils/api';
import { 
  Truck, 
  Printer, 
  Check, 
  Copy,
  PackageOpen,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function AdminShippingLabelsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  // Label purchase states
  const [provider, setProvider] = useState('FedEx');
  const [weight, setWeight] = useState('1.5');
  const [purchasing, setPurchasing] = useState(false);
  const [purchasedLabel, setPurchasedLabel] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const fetchUnshippedOrders = () => {
    setLoading(true);
    api.get('/admin/orders')
      .then(res => {
        // Filter orders that are paid or processing and don't have tracking code
        const unshipped = res.data.filter((o: any) => 
          !o.isDraft && 
          o.status !== 'Cancelled' && 
          o.status !== 'Shipped' && 
          o.status !== 'Delivered' && 
          !o.trackingCode
        );
        setOrders(unshipped);
      })
      .catch(err => console.error('Error loading orders for shipping:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUnshippedOrders();
  }, []);

  const handleSelectOrder = (order: any) => {
    setSelectedOrder(order);
    setPurchasedLabel(null);
  };

  const handlePurchaseLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setPurchasing(true);

    try {
      const res = await api.post('/admin/orders/shipping-label', {
        orderId: selectedOrder.id,
        provider,
        weight: parseFloat(weight)
      });
      setPurchasedLabel(res.data);
      setSelectedOrder(null);
      fetchUnshippedOrders();
      alert('Guía de envío comprada con éxito.');
    } catch (err) {
      alert('Error al generar la guía de envío.');
    } finally {
      setPurchasing(false);
    }
  };

  const copyTrackingCode = () => {
    if (!purchasedLabel) return;
    navigator.clipboard.writeText(purchasedLabel.trackingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const printLabel = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Etiqueta de Envío - Guía #${purchasedLabel.trackingCode}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; margin: 20px; display: flex; justify-content: center; }
            .label-border { width: 380px; border: 4px solid #000; padding: 20px; box-sizing: border-box; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px dashed #000; padding-bottom: 10px; margin-bottom: 10px; font-weight: bold; font-size: 20px; }
            .sender-receiver { font-size: 11px; margin-bottom: 15px; border-bottom: 1px solid #000; padding-bottom: 10px; }
            .barcode-placeholder { text-align: center; margin: 20px 0; border: 2px solid #000; padding: 15px 0; letter-spacing: 6px; font-size: 16px; font-weight: bold; }
            .routing-info { display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="label-border">
            <div class="header">
              <div>${provider.toUpperCase()} PRIORITY</div>
              <div>${weight} kg</div>
            </div>
            
            <div class="sender-receiver">
              <strong>REMITENTE:</strong><br>
              JIGOTT K-BEAUTY S.A. DE C.V.<br>
              Av. Insurgentes Sur 1200, Ciudad de México, CP 03100<br>
              México<br><br>
              
              <strong>DESTINATARIO:</strong><br>
              ${purchasedLabel.order?.user?.fullName || 'Cliente General'}<br>
              ${purchasedLabel.order?.shippingAddress || 'Dirección de envío por confirmar'}<br>
              México
            </div>

            <div class="barcode-placeholder">
              ||||||||||||||||||||||||||||||||||<br>
              *${purchasedLabel.trackingCode}*
            </div>

            <div class="routing-info">
              <div>ZONA: MX-DF-03</div>
              <div>ORD: #${purchasedLabel.order?.id}</div>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link href="/admin/orders" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem' }}>← Pedidos</Link>
        </div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a', marginTop: '0.5rem' }}>Comprar Etiquetas de Envío</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Genera guías de envío en lote o individuales para despachar tus pedidos.</p>
      </div>

      {purchasedLabel && (
        <div style={{
          backgroundColor: '#f0f9ff',
          border: '1px solid #bae6fd',
          color: '#0369a1',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '1rem' }}>
            <Check size={20} color="#0284c7" /> ¡Guía generada correctamente!
          </div>
          <p style={{ fontSize: '0.85rem', color: '#0284c7', margin: '0.5rem 0 1rem 0' }}>
            El pedido #{purchasedLabel.order?.id} se ha marcado automáticamente como <strong>Enviado (Shipped)</strong>.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, display: 'flex', gap: '0.5rem', minWidth: '250px' }}>
              <input 
                type="text" 
                value={purchasedLabel.trackingCode} 
                readOnly 
                style={{
                  flex: 1,
                  padding: '0.6rem',
                  border: '1px solid #bae6fd',
                  borderRadius: '6px',
                  backgroundColor: 'white',
                  fontSize: '0.85rem',
                  color: '#0369a1',
                  fontWeight: 600
                }}
              />
              <button 
                onClick={copyTrackingCode}
                style={{
                  backgroundColor: '#0284c7',
                  color: 'white',
                  border: 'none',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.85rem'
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copiado' : 'Copiar Tracking'}
              </button>
            </div>
            <button 
              onClick={printLabel}
              style={{
                backgroundColor: '#0f172a',
                color: 'white',
                border: 'none',
                padding: '0.6rem 1.5rem',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.85rem'
              }}
            >
              <Printer size={16} /> Imprimir Etiqueta
            </button>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
        
        {/* Left: Orders ready for labels */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem' }}>Pedidos listos para etiquetar</h2>
          
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Buscando pedidos...</div>
          ) : orders.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
              <PackageOpen size={40} style={{ margin: '0 auto 1rem', display: 'block' }} />
              No hay pedidos pagados o pendientes listos para enviar.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {orders.map(order => (
                <div 
                  key={order.id}
                  onClick={() => handleSelectOrder(order)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: selectedOrder?.id === order.id ? '2px solid #0284c7' : '1px solid #e2e8f0',
                    backgroundColor: selectedOrder?.id === order.id ? '#f0f9ff' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.9rem' }}>Pedido #{order.id}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Cliente: {order.user?.fullName} | {order.user?.email}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '0.4rem', fontWeight: 500 }}>
                      Enviar a: {order.shippingAddress}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>${Number(order.total).toFixed(2)}</div>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        color: order.status === 'Paid' ? '#15803d' : '#b45309',
                        backgroundColor: order.status === 'Paid' ? '#dcfce7' : '#fef3c7',
                        padding: '0.15rem 0.4rem',
                        borderRadius: '4px'
                      }}>
                        {order.status}
                      </span>
                    </div>
                    <ChevronRight size={18} color="#94a3b8" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Buy Label settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Detalles del Envío</h2>
            
            {selectedOrder ? (
              <form onSubmit={handlePurchaseLabel} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                <div style={{ fontSize: '0.85rem', color: '#475569', backgroundColor: '#fafafa', padding: '0.75rem', borderRadius: '6px', border: '1px solid #f1f5f9' }}>
                  Seleccionado: <strong>Pedido #{selectedOrder.id}</strong><br />
                  Destino: {selectedOrder.shippingAddress}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Proveedor de Logística</label>
                  <select 
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white' }}
                  >
                    <option value="FedEx">FedEx México (Priority)</option>
                    <option value="DHL">DHL Express</option>
                    <option value="Estafeta">Estafeta Nacional</option>
                    <option value="UPS">UPS Express</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Peso del paquete (kg)</label>
                  <input 
                    type="number" 
                    step="0.1" 
                    min="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={purchasing}
                  style={{
                    width: '100%',
                    backgroundColor: '#0f172a',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    opacity: purchasing ? 0.7 : 1
                  }}
                >
                  <Truck size={16} /> {purchasing ? 'Comprando guía...' : 'Comprar Guía de Envío'}
                </button>
              </form>
            ) : (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                Selecciona un pedido de la lista de la izquierda para configurar e imprimir su etiqueta de envío.
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
