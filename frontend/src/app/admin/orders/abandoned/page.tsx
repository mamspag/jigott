"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../utils/api';
import { 
  Mail, 
  Trash2, 
  Check, 
  RefreshCw,
  ShoppingBag,
  Clock
} from 'lucide-react';
import Link from 'next/link';

export default function AdminAbandonedCheckoutsPage() {
  const [checkouts, setCheckouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState<number | null>(null);

  const fetchAbandonedCheckouts = () => {
    setLoading(true);
    api.get('/admin/orders/abandoned')
      .then(res => setCheckouts(res.data))
      .catch(err => console.error('Error fetching abandoned checkouts:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAbandonedCheckouts();
  }, []);

  const handleRecover = async (id: number) => {
    setSendingId(id);
    try {
      const res = await api.post(`/admin/orders/abandoned/${id}/recover`);
      alert(res.data.message);
      fetchAbandonedCheckouts();
    } catch (err) {
      alert('Error al enviar el correo de recuperación.');
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link href="/admin/orders" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem' }}>← Pedidos</Link>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a', marginTop: '0.5rem' }}>Pedidos Abandonados</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Monitorea a los clientes que no completaron el pago de su carrito de compras.</p>
        </div>
        <button 
          onClick={fetchAbandonedCheckouts}
          style={{
            backgroundColor: 'white',
            border: '1px solid #cbd5e1',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.85rem',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}
        >
          <RefreshCw size={14} /> Actualizar
        </button>
      </div>

      {/* Main Table */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Buscando carritos abandonados...</div>
        ) : checkouts.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
            <ShoppingBag size={40} style={{ margin: '0 auto 1rem', display: 'block', color: '#94a3b8' }} />
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>No hay carritos abandonados registrados en este momento.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Fecha</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Cliente</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Productos</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Paso de Abandono</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Total</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Estado</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textAlign: 'right' }}>Recuperación</th>
              </tr>
            </thead>
            <tbody>
              {checkouts.map((chk) => {
                let cart = { items: [], total: 0 };
                try {
                  cart = JSON.parse(chk.cartData);
                } catch (e) {}

                return (
                  <tr key={chk.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '1rem 1.5rem', color: '#475569', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={12} />
                        {new Date(chk.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: '#0f172a', fontWeight: 500 }}>
                      {chk.email}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', color: '#475569' }}>
                      {cart.items?.map((item: any, i: number) => (
                        <div key={i}>
                          • {item.name} <span style={{ color: '#94a3b8' }}>x{item.quantity}</span>
                        </div>
                      )) || '—'}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        backgroundColor: chk.lastStep === 'Pago' ? '#fef3c7' : (chk.lastStep === 'Envío' ? '#e0f2fe' : '#f1f5f9'),
                        color: chk.lastStep === 'Pago' ? '#b45309' : (chk.lastStep === 'Envío' ? '#0369a1' : '#334155')
                      }}>
                        {chk.lastStep}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>
                      ${Number(cart.total || 0).toFixed(2)}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        backgroundColor: chk.recovered ? '#dcfce7' : '#fee2e2',
                        color: chk.recovered ? '#15803d' : '#991b1b'
                      }}>
                        {chk.recovered ? 'Recuperado' : 'Pendiente'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                      {!chk.recovered ? (
                        <button 
                          onClick={() => handleRecover(chk.id)}
                          disabled={sendingId === chk.id}
                          style={{
                            backgroundColor: '#2563eb',
                            color: 'white',
                            border: 'none',
                            padding: '0.4rem 0.8rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            opacity: sendingId === chk.id ? 0.7 : 1
                          }}
                        >
                          <Mail size={12} /> {sendingId === chk.id ? 'Enviando...' : 'Enviar Recordatorio'}
                        </button>
                      ) : (
                        <span style={{ color: '#16a34a', fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Check size={14} /> Correo Enviado
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
