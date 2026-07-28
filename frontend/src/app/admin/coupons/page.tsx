"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New coupon form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('PERCENTAGE');
  const [value, setValue] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCoupons = () => {
    api.get('/admin/coupons')
      .then(res => setCoupons(res.data))
      .catch(err => console.error('Error fetching coupons:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    if (!code.trim()) {
      setError('El código del cupón es obligatorio.');
      setSaving(false);
      return;
    }

    if (!value || parseFloat(value) <= 0) {
      setError('El valor del descuento debe ser mayor que 0.');
      setSaving(false);
      return;
    }

    try {
      await api.post('/admin/coupons', {
        code: code.trim().toUpperCase(),
        discountType,
        value: parseFloat(value),
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null
      });

      setSuccess('Cupón creado exitosamente.');
      setCode('');
      setValue('');
      setExpiresAt('');
      fetchCoupons();
    } catch (err: any) {
      console.error('Error creating coupon:', err);
      setError(err.response?.data?.error || 'Error al intentar crear el cupón. Tal vez el código ya existe.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Cargando cupones...</div>;
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Cupones de Descuento</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Crea y administra códigos promocionales para tu tienda.
        </p>
      </div>

      {/* Grid: Left is coupons list, Right is create coupon form */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* Left Side: Coupons List */}
        <div style={{
          background: 'white',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          {coupons.length === 0 ? (
            <div style={{ padding: '3rem 2rem', textAlign: 'center', color: '#64748b' }}>
              No hay cupones creados aún.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <tr>
                  <th style={{ padding: '1rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Código</th>
                  <th style={{ padding: '1rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Tipo</th>
                  <th style={{ padding: '1rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Valor</th>
                  <th style={{ padding: '1rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Expiración</th>
                  <th style={{ padding: '1rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map(coupon => {
                  const hasExpired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
                  const isActive = coupon.isActive && !hasExpired;

                  return (
                    <tr key={coupon.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '1rem', fontWeight: 600, color: '#0f172a' }}>
                        <code style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.9rem' }}>
                          {coupon.code}
                        </code>
                      </td>
                      <td style={{ padding: '1rem', color: '#475569' }}>
                        {coupon.discountType === 'PERCENTAGE' ? 'Porcentaje (%)' : 'Monto Fijo ($)'}
                      </td>
                      <td style={{ padding: '1rem', fontWeight: 600, color: '#1e293b' }}>
                        {coupon.discountType === 'PERCENTAGE' 
                          ? `${Number(coupon.value).toFixed(0)}%` 
                          : `$${Number(coupon.value).toFixed(2)}`}
                      </td>
                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.9rem' }}>
                        {coupon.expiresAt 
                          ? new Date(coupon.expiresAt).toLocaleDateString() 
                          : 'Nunca expira'}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          backgroundColor: isActive ? '#dcfce7' : '#fee2e2',
                          color: isActive ? '#15803d' : '#b91c1c'
                        }}>
                          {isActive ? 'Activo' : (hasExpired ? 'Expirado' : 'Inactivo')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Right Side: Create Coupon Form */}
        <div style={{
          background: 'white',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Crear nuevo cupón</h2>
          
          {error && (
            <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {success}
            </div>
          )}

          <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Código del Cupón</label>
              <input
                type="text"
                placeholder="Ej. VERANO20"
                value={code}
                onChange={e => setCode(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxSizing: 'border-box',
                  textTransform: 'uppercase'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Tipo de Descuento</label>
              <select
                value={discountType}
                onChange={e => setDiscountType(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  backgroundColor: 'white'
                }}
              >
                <option value="PERCENTAGE">Porcentaje (%)</option>
                <option value="FIXED">Monto Fijo ($)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Valor del Descuento</label>
              <input
                type="number"
                placeholder={discountType === 'PERCENTAGE' ? 'Ej. 15' : 'Ej. 50.00'}
                value={value}
                onChange={e => setValue(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Fecha de Expiración (Opcional)</label>
              <input
                type="date"
                value={expiresAt}
                onChange={e => setExpiresAt(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              style={{
                backgroundColor: '#0f172a',
                color: 'white',
                border: 'none',
                padding: '0.75rem',
                borderRadius: '6px',
                fontWeight: 500,
                cursor: 'pointer',
                opacity: saving ? 0.7 : 1,
                marginTop: '0.5rem'
              }}
            >
              {saving ? 'Creando...' : 'Crear cupón'}
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
