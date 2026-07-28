"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
  Percent, 
  Trash2, 
  PlusCircle, 
  Tag as TagIcon, 
  Check, 
  Calendar,
  Layers,
  Settings
} from 'lucide-react';

export default function AdminDiscountsPage() {
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Create rule form states
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('PERCENTAGE'); // PERCENTAGE, FIXED, FREE_SHIPPING
  const [value, setValue] = useState('');
  const [isAutomatic, setIsAutomatic] = useState(false);
  const [minSubtotal, setMinSubtotal] = useState('');
  const [bogoProductXId, setBogoProductXId] = useState('');
  const [bogoProductYId, setBogoProductYId] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [discRes, prodRes] = await Promise.all([
        api.get('/admin/discounts'),
        api.get('/products')
      ]);
      setDiscounts(discRes.data);
      setProducts(prodRes.data);
    } catch (err) {
      console.error('Error loading discounts data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || value === undefined) {
      setError('Por favor completa los campos requeridos (Título y Valor).');
      return;
    }

    setCreating(true);
    setError('');

    try {
      const payload = {
        title: title.trim(),
        code: code.trim() || undefined,
        discountType,
        value: parseFloat(value) || 0,
        isAutomatic,
        minSubtotal: minSubtotal ? parseFloat(minSubtotal) : undefined,
        bogoProductXId: bogoProductXId || undefined,
        bogoProductYId: bogoProductYId || undefined,
        expiresAt: expiresAt || undefined
      };

      await api.post('/admin/discounts', payload);
      
      // Reset form
      setTitle('');
      setCode('');
      setDiscountType('PERCENTAGE');
      setValue('');
      setIsAutomatic(false);
      setMinSubtotal('');
      setBogoProductXId('');
      setBogoProductYId('');
      setExpiresAt('');

      fetchData();
      alert('Regla de descuento creada con éxito.');
    } catch (err: any) {
      console.error('Error creating discount rule:', err);
      setError(err.response?.data?.error || 'Error al guardar la regla de descuento.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteRule = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta regla de descuento?')) return;
    try {
      await api.delete(`/admin/discounts/${id}`);
      fetchData();
    } catch (err) {
      alert('Error al eliminar la regla de descuento.');
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Descuentos y Ofertas</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Configura cupones manuales, descuentos automáticos del carrito, ofertas de envío gratis y promociones 2x1 (BOGO).</p>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
        
        {/* Left: Active Discount Rules */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Reglas de Descuento Activas</h2>
          
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Cargando reglas contables...</div>
          ) : discounts.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
              <Percent size={32} style={{ margin: '0 auto 1rem', display: 'block' }} />
              No tienes descuentos ni cupones creados aún.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {discounts.map(rule => {
                const prodX = products.find(p => p.id === rule.bogoProductXId)?.name;
                const prodY = products.find(p => p.id === rule.bogoProductYId)?.name;

                return (
                  <div 
                    key={rule.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      backgroundColor: rule.isActive ? 'white' : '#fafafa'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.95rem' }}>{rule.title}</span>
                        {rule.isAutomatic ? (
                          <span style={{ fontSize: '0.7rem', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>Automático</span>
                        ) : (
                          <span style={{ fontSize: '0.7rem', backgroundColor: '#f1f5f9', color: '#475569', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>Código: {rule.code}</span>
                        )}
                      </div>
                      
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                        Valor: {rule.discountType === 'PERCENTAGE' ? `${Number(rule.value)}%` : (rule.discountType === 'FIXED' ? `$${Number(rule.value).toFixed(2)}` : 'Envío Gratis')}
                      </div>

                      {/* Rule details */}
                      <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.4rem' }}>
                        {Number(rule.minSubtotal) > 0 && `• Mínimo de compra: $${Number(rule.minSubtotal).toFixed(2)} `}
                        {rule.bogoProductXId && `• Promoción BOGO: Compra "${prodX || 'Prod X'}" y llévate "${prodY || 'Prod Y'}" `}
                        {rule.expiresAt && `• Expira: ${new Date(rule.expiresAt).toLocaleDateString()}`}
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeleteRule(rule.id)}
                      style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Create Rule Form */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PlusCircle size={18} color="#10b981" /> Crear Nueva Regla
          </h2>

          <form onSubmit={handleCreateRule} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            
            {/* Title */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Título de la Regla (Público/Interno)</label>
              <input 
                type="text" 
                placeholder="Ej. Buen Fin 20% Off"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
                required
              />
            </div>

            {/* Automatic / Coupon Code toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '0.25rem 0' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#334155', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={isAutomatic}
                  onChange={(e) => {
                    setIsAutomatic(e.target.checked);
                    if (e.target.checked) setCode('');
                  }}
                />
                Aplicar automáticamente en carrito
              </label>
            </div>

            {/* Alphanumeric Code */}
            {!isAutomatic && (
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Código del Cupón (Alfanumérico)</label>
                <input 
                  type="text" 
                  placeholder="Ej. JIGOTT20"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
                  required={!isAutomatic}
                />
              </div>
            )}

            {/* Type selector */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Tipo de Descuento</label>
                <select 
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white' }}
                >
                  <option value="PERCENTAGE">Porcentaje (%)</option>
                  <option value="FIXED">Monto Fijo ($)</option>
                  <option value="FREE_SHIPPING">Envío Gratis</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Valor del Descuento</label>
                <input 
                  type="number" 
                  step="0.01" 
                  placeholder="Ej. 10 o 50"
                  disabled={discountType === 'FREE_SHIPPING'}
                  value={discountType === 'FREE_SHIPPING' ? '0' : value}
                  onChange={(e) => setValue(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
                  required={discountType !== 'FREE_SHIPPING'}
                />
              </div>
            </div>

            {/* Minimum Purchase */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Mínimo de Compra ($) (Opcional)</label>
              <input 
                type="number" 
                step="0.01" 
                placeholder="Ej. 1000 (Monto mínimo en carrito)"
                value={minSubtotal}
                onChange={(e) => setMinSubtotal(e.target.value)}
                style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
              />
            </div>

            {/* BOGO Rules (Buy Product X and Get Product Y) */}
            <div style={{ border: '1px solid #f1f5f9', padding: '1rem', borderRadius: '6px', backgroundColor: '#fafafa' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '0.75rem' }}>
                <Layers size={14} /> Regla BOGO (Compra X y Llévate Y)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.3rem' }}>Si compran este producto (X)</label>
                  <select 
                    value={bogoProductXId}
                    onChange={(e) => setBogoProductXId(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white', fontSize: '0.8rem' }}
                  >
                    <option value="">-- Ninguno --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.3rem' }}>Se llevan este gratis/descontado (Y)</label>
                  <select 
                    value={bogoProductYId}
                    onChange={(e) => setBogoProductYId(e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white', fontSize: '0.8rem' }}
                  >
                    <option value="">-- Ninguno --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Expiration date */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Fecha de Expiración (Opcional)</label>
              <input 
                type="date" 
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
              />
            </div>

            {/* Submit */}
            <button 
              type="submit" 
              disabled={creating}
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
                opacity: creating ? 0.7 : 1,
                marginTop: '0.5rem'
              }}
            >
              <Check size={16} /> {creating ? 'Guardando regla...' : 'Crear Regla de Descuento'}
            </button>

          </form>
        </div>

      </div>

    </div>
  );
}
