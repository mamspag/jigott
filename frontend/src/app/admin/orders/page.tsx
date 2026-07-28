"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
  Search, 
  Filter, 
  Printer, 
  DollarSign, 
  RotateCcw, 
  Truck,
  CheckCircle,
  XCircle,
  Eye
} from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, Pending, Paid, Shipped, Cancelled
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  
  // Refund modal states
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [restockItems, setRestockItems] = useState(true);
  const [refunding, setRefunding] = useState(false);

  const fetchOrders = () => {
    setLoading(true);
    api.get('/admin/orders')
      .then(res => setOrders(res.data))
      .catch(err => console.error('Error fetching admin orders:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev: any) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert('Error al actualizar el estado del pedido.');
    }
  };

  const handleCapturePayment = async (orderId: number) => {
    try {
      await api.post(`/admin/orders/${orderId}/capture`);
      fetchOrders();
      alert('Pago capturado con éxito.');
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev: any) => ({ ...prev, paymentCaptured: true, status: 'Paid' }));
      }
    } catch (err) {
      alert('Error al capturar el pago.');
    }
  };

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setRefunding(true);

    try {
      await api.post(`/admin/orders/${selectedOrder.id}/refund`, {
        amount: refundAmount ? parseFloat(refundAmount) : undefined,
        reason: refundReason,
        restock: restockItems
      });
      fetchOrders();
      setRefundModalOpen(false);
      setRefundAmount('');
      setRefundReason('');
      setSelectedOrder(null);
      alert('Reembolso aplicado correctamente.');
    } catch (err) {
      alert('Error al aplicar reembolso.');
    } finally {
      setRefunding(false);
    }
  };

  const printPackingSlip = (order: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const itemsRows = order.items.map((item: any) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.variant?.product?.name || 'Producto'} (${item.variant?.title || 'Estándar'})</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.variant?.sku || 'SKU'}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">$${Number(item.priceAtPurchase).toFixed(2)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">$${(Number(item.priceAtPurchase) * item.quantity).toFixed(2)}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Nota de Remisión - Orden #${order.id}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 40px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .logo { font-size: 24px; font-weight: bold; }
            .info-section { display: flex; justify-content: space-between; margin-top: 30px; margin-bottom: 40px; }
            .info-box { width: 45%; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f5f5f5; padding: 10px; text-align: left; border-bottom: 2px solid #ddd; }
            .totals { margin-top: 30px; text-align: right; font-size: 16px; }
            .totals table { width: 300px; margin-left: auto; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">JIGOTT K-BEAUTY</div>
              <div>Nota de Remisión (Packing Slip)</div>
            </div>
            <div style="text-align: right;">
              <div><strong>Orden:</strong> #${order.id}</div>
              <div><strong>Fecha:</strong> ${new Date(order.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          <div class="info-section">
            <div class="info-box">
              <strong>Enviar a:</strong>
              <p style="margin-top: 5px; line-height: 1.4; color: #555;">
                ${order.user?.fullName || 'Cliente General'}<br>
                ${order.shippingAddress || 'Dirección de envío pendiente'}<br>
                ${order.user?.email || ''}
              </p>
            </div>
            <div class="info-box" style="text-align: right;">
              <strong>Detalles del Pago:</strong>
              <p style="margin-top: 5px; line-height: 1.4; color: #555;">
                Método: ${order.paymentMethod || 'Tarjeta'}<br>
                Estado del Pago: ${order.paymentCaptured ? 'Capturado' : 'Pre-autorizado'}<br>
                Estado del Pedido: ${order.status}
              </p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>SKU</th>
                <th style="text-align: center;">Cantidad</th>
                <th style="text-align: right;">Precio Unitario</th>
                <th style="text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div class="totals">
            <table>
              <tr>
                <td style="padding: 5px 0;">Subtotal:</td>
                <td style="padding: 5px 0; text-align: right;">$${Number(order.subtotal).toFixed(2)}</td>
              </tr>
              ${Number(order.discount) > 0 ? `
              <tr>
                <td style="padding: 5px 0; color: #ef4444;">Descuento:</td>
                <td style="padding: 5px 0; text-align: right; color: #ef4444;">-$${Number(order.discount).toFixed(2)}</td>
              </tr>` : ''}
              <tr>
                <td style="padding: 5px 0;">Envío:</td>
                <td style="padding: 5px 0; text-align: right;">$${Number(order.shippingCost).toFixed(2)}</td>
              </tr>
              <tr style="font-weight: bold; border-top: 1px solid #333; font-size: 18px;">
                <td style="padding: 10px 0;">Total:</td>
                <td style="padding: 10px 0; text-align: right;">$${Number(order.total).toFixed(2)}</td>
              </tr>
            </table>
          </div>

          <div style="margin-top: 80px; text-align: center; color: #888; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px;">
            Gracias por comprar en JIGOTT Cosmetics. Este es un comprobante de empaque de mercancía.
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredOrders = orders.filter(order => {
    // 1. Search term match
    const emailMatch = order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const idMatch = String(order.id).includes(searchTerm);
    const searchMatches = searchTerm === '' || emailMatch || idMatch;

    // 2. Status filter match
    const statusMatches = statusFilter === 'ALL' || order.status === statusFilter;

    return searchMatches && statusMatches && !order.isDraft;
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Pedidos</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Administra y despacha las compras de tu tienda.</p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        background: 'white',
        padding: '1rem',
        borderRadius: '8px',
        border: '1px solid #e2e8f0'
      }}>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '250px', position: 'relative' }}>
          <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '10px' }} />
          <input
            type="text"
            placeholder="Buscar por ID de orden o correo electrónico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.6rem 0.6rem 0.6rem 2.2rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              fontSize: '0.9rem',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Tab Filters */}
        <div style={{ display: 'flex', gap: '0.25rem', border: '1px solid #e2e8f0', padding: '2px', borderRadius: '6px', backgroundColor: '#f8fafc' }}>
          {['ALL', 'Pending', 'Paid', 'Shipped', 'Cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                border: 'none',
                backgroundColor: statusFilter === status ? 'white' : 'transparent',
                color: statusFilter === status ? '#0f172a' : '#64748b',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 500,
                fontSize: '0.85rem',
                boxShadow: statusFilter === status ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
              }}
            >
              {status === 'ALL' ? 'Todos' : (status === 'Pending' ? 'Pendientes' : (status === 'Paid' ? 'Pagados' : (status === 'Shipped' ? 'Enviados' : 'Cancelados')))}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Cargando órdenes...</div>
        ) : filteredOrders.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>No se encontraron pedidos matching.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Pedido</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Cliente</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Fecha</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Total</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Pago</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Estado</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#0f172a' }}>#{order.id}</td>
                  <td style={{ padding: '1rem 1.5rem', color: '#334155' }}>
                    <div style={{ fontWeight: 500 }}>{order.user?.fullName || 'Cliente General'}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{order.user?.email || 'General'}</div>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: '#475569' }}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#0f172a' }}>
                    ${Number(order.total).toFixed(2)}
                    {Number(order.refundedAmount) > 0 && (
                      <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 500 }}>
                        Reembolsado: -${Number(order.refundedAmount).toFixed(2)}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      backgroundColor: order.paymentCaptured ? '#dcfce7' : '#fef3c7',
                      color: order.paymentCaptured ? '#15803d' : '#b45309'
                    }}>
                      {order.paymentCaptured ? 'Capturado' : 'Pendiente'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      backgroundColor: order.status === 'Paid' ? '#dcfce7' : (order.status === 'Shipped' ? '#e0f2fe' : (order.status === 'Cancelled' ? '#fee2e2' : '#f1f5f9')),
                      color: order.status === 'Paid' ? '#15803d' : (order.status === 'Shipped' ? '#0369a1' : (order.status === 'Cancelled' ? '#991b1b' : '#334155'))
                    }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                    <button 
                      onClick={() => setSelectedOrder(order)}
                      style={{
                        border: '1px solid #cbd5e1',
                        backgroundColor: 'white',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 500,
                        fontSize: '0.8rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      <Eye size={14} /> Detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Detail Modal / Sidebar Drawer */}
      {selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '500px',
          height: '100vh',
          backgroundColor: 'white',
          boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
          zIndex: 100,
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 600, color: '#0f172a' }}>Pedido #{selectedOrder.id}</h2>
            <button 
              onClick={() => setSelectedOrder(null)}
              style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}
            >
              ×
            </button>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Quick Actions (Slip, Capture, Refund) */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button 
                onClick={() => printPackingSlip(selectedOrder)}
                style={{
                  flex: 1,
                  padding: '0.6rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <Printer size={14} /> packing slip
              </button>

              {!selectedOrder.paymentCaptured && selectedOrder.status === 'Pending' && (
                <button 
                  onClick={() => handleCapturePayment(selectedOrder.id)}
                  style={{
                    flex: 1,
                    padding: '0.6rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#10b981',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <DollarSign size={14} /> Capturar
                </button>
              )}

              {selectedOrder.status !== 'Cancelled' && (
                <button 
                  onClick={() => {
                    setRefundAmount(String(selectedOrder.total));
                    setRefundModalOpen(true);
                  }}
                  style={{
                    flex: 1,
                    padding: '0.6rem',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <RotateCcw size={14} /> Reembolsar
                </button>
              )}
            </div>

            {/* General Info */}
            <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, marginBottom: '0.75rem', textTransform: 'uppercase' }}>Información del Pedido</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Fecha:</span>
                  <span style={{ fontWeight: 500 }}>{new Date(selectedOrder.createdAt).toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Cliente:</span>
                  <span style={{ fontWeight: 500 }}>{selectedOrder.user?.fullName || 'General'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Correo:</span>
                  <span style={{ fontWeight: 500 }}>{selectedOrder.user?.email || ''}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Dirección:</span>
                  <span style={{ fontWeight: 500, maxWidth: '250px', textAlign: 'right' }}>{selectedOrder.shippingAddress || 'General'}</span>
                </div>
              </div>
            </div>

            {/* Status updates selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155' }}>Actualizar estado del pedido</label>
              <select 
                value={selectedOrder.status}
                onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.9rem'
                }}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Tracking Code Info */}
            {selectedOrder.trackingCode && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#0369a1', backgroundColor: '#f0f9ff', padding: '0.75rem', borderRadius: '6px', border: '1px solid #bae6fd' }}>
                <Truck size={16} />
                <span>Rastreo: <strong>{selectedOrder.trackingCode}</strong></span>
              </div>
            )}

            {/* Items list */}
            <div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.75rem' }}>Productos</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {selectedOrder.items?.map((item: any) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{item.variant?.product?.name || 'Producto'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                        Variante: {item.variant?.title || 'Estándar'} | Cantidad: {item.quantity}
                      </div>
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      ${(Number(item.priceAtPurchase) * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal:</span>
                <span>${Number(selectedOrder.subtotal).toFixed(2)}</span>
              </div>
              {Number(selectedOrder.discount) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ef4444' }}>
                  <span>Descuento:</span>
                  <span>-${Number(selectedOrder.discount).toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Envío:</span>
                <span>${Number(selectedOrder.shippingCost).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem', color: '#0f172a', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem' }}>
                <span>Total:</span>
                <span>${Number(selectedOrder.total).toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Refund Modal */}
      {refundModalOpen && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.4)',
          zIndex: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '2rem',
            width: '400px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#0f172a', marginBottom: '1.2rem' }}>Reembolsar Pedido #{selectedOrder.id}</h3>
            
            <form onSubmit={handleRefund} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>
                  Monto a reembolsar ($) (Máx: ${Number(selectedOrder.total).toFixed(2)})
                </label>
                <input 
                  type="number" 
                  step="0.01" 
                  max={Number(selectedOrder.total)}
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>
                  Motivo de Reembolso
                </label>
                <input 
                  type="text" 
                  placeholder="Ej. Devolución de producto, cancelación"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input 
                  type="checkbox" 
                  id="restock"
                  checked={restockItems}
                  onChange={(e) => setRestockItems(e.target.checked)}
                />
                <label htmlFor="restock" style={{ fontSize: '0.85rem', color: '#475569', cursor: 'pointer' }}>
                  Reingresar artículos devueltos al inventario (Restock)
                </label>
              </div>

              <div style={{ display: 'flex', justifySelf: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  onClick={() => setRefundModalOpen(false)}
                  style={{
                    flex: 1,
                    backgroundColor: 'white',
                    border: '1px solid #cbd5e1',
                    padding: '0.6rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 500
                  }}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={refunding}
                  style={{
                    flex: 1,
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    padding: '0.6rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 500,
                    opacity: refunding ? 0.7 : 1
                  }}
                >
                  {refunding ? 'Reembolsando...' : 'Reembolsar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
