"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../utils/api';
import { 
  PlusCircle, 
  Trash2, 
  Link as LinkIcon, 
  Check, 
  Copy,
  ShoppingBag,
  UserCheck
} from 'lucide-react';
import Link from 'next/link';

export default function AdminOrderDraftsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  
  // Form states
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [draftItems, setDraftItems] = useState<any[]>([]);
  const [discountAmount, setDiscountAmount] = useState('');
  const [creating, setCreating] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Selector states
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [customPrice, setCustomPrice] = useState('');

  useEffect(() => {
    // Fetch products
    api.get('/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error('Error loading products for drafts:', err))
      .finally(() => setLoadingProducts(false));
  }, []);

  const handleAddItem = () => {
    if (!selectedProductId || !selectedVariantId) {
      alert('Por favor selecciona un producto y su variante.');
      return;
    }

    const product = products.find(p => p.id === Number(selectedProductId));
    const variant = product?.variants?.find((v: any) => v.id === Number(selectedVariantId));

    if (!variant) return;

    // Check if variant already added
    const existingIndex = draftItems.findIndex(item => item.variantId === variant.id);
    const qty = parseInt(quantity, 10) || 1;
    const price = customPrice ? parseFloat(customPrice) : Number(variant.price);

    if (existingIndex > -1) {
      const updated = [...draftItems];
      updated[existingIndex].quantity += qty;
      if (customPrice) {
        updated[existingIndex].customPrice = price;
      }
      setDraftItems(updated);
    } else {
      setDraftItems(prev => [...prev, {
        productId: product.id,
        productName: product.name,
        variantId: variant.id,
        variantTitle: variant.title,
        sku: variant.sku,
        originalPrice: Number(variant.price),
        customPrice: customPrice ? price : undefined,
        quantity: qty
      }]);
    }

    // Reset selector
    setSelectedVariantId('');
    setQuantity('1');
    setCustomPrice('');
  };

  const handleRemoveItem = (index: number) => {
    setDraftItems(prev => prev.filter((_, i) => i !== index));
  };

  const getSubtotal = () => {
    return draftItems.reduce((sum, item) => {
      const price = item.customPrice !== undefined ? item.customPrice : item.originalPrice;
      return sum + price * item.quantity;
    }, 0);
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !fullName.trim()) {
      setError('Por favor ingresa los datos del cliente (nombre y correo).');
      return;
    }
    if (draftItems.length === 0) {
      setError('Añade al menos un producto al pedido.');
      return;
    }

    setCreating(true);
    setError('');
    setGeneratedLink('');

    try {
      const res = await api.post('/admin/orders/drafts', {
        email: email.trim(),
        fullName: fullName.trim(),
        items: draftItems.map(item => ({
          variantId: item.variantId,
          quantity: item.quantity,
          customPrice: item.customPrice
        })),
        discountAmount: discountAmount ? parseFloat(discountAmount) : 0
      });

      setGeneratedLink(res.data.paymentLink);
    } catch (err: any) {
      console.error('Error creating order draft:', err);
      setError(err.response?.data?.error || 'Error al crear el borrador del pedido.');
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedProduct = products.find(p => p.id === Number(selectedProductId));

  const subtotal = getSubtotal();
  const discount = discountAmount ? parseFloat(discountAmount) : 0;
  const shipping = subtotal > 1000 || subtotal === 0 ? 0 : 99;
  const total = Math.max(0, subtotal - discount + shipping);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '4rem' }}>
      
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        borderBottom: '1px solid #e2e8f0',
        paddingBottom: '1rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link href="/admin/orders" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem' }}>← Pedidos</Link>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a', marginTop: '0.5rem' }}>Crear Borrador de Pedido</h1>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '1rem', borderRadius: '6px', marginBottom: '2rem', fontSize: '0.9rem' }}>
          ⚠️ {error}
        </div>
      )}

      {generatedLink && (
        <div style={{
          backgroundColor: '#f0fdf4',
          border: '1px solid #bbf7d0',
          color: '#166534',
          padding: '1.5rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '1rem' }}>
            <Check size={20} color="#16a34a" /> ¡Borrador creado con éxito!
          </div>
          <p style={{ fontSize: '0.85rem', color: '#15803d', margin: '0.5rem 0 1rem 0' }}>
            Envía este enlace de pago al cliente por WhatsApp o Correo para que complete su compra con Stripe.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              value={generatedLink} 
              readOnly 
              style={{
                flex: 1,
                padding: '0.6rem',
                border: '1px solid #bbf7d0',
                borderRadius: '6px',
                backgroundColor: 'white',
                fontSize: '0.85rem',
                color: '#166534'
              }}
            />
            <button 
              onClick={copyToClipboard}
              style={{
                backgroundColor: '#16a34a',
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
              {copied ? 'Copiado' : 'Copiar Enlace'}
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleCreateDraft} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column (Items & Search) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card 1: Add Item Selector */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingBag size={18} color="#0284c7" /> Agregar Productos al Pedido
            </h2>
            
            {loadingProducts ? (
              <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Cargando catálogo de productos...</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#475569', marginBottom: '0.4rem' }}>Seleccionar Producto</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => {
                        setSelectedProductId(e.target.value);
                        setSelectedVariantId('');
                      }}
                      style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white' }}
                    >
                      <option value="">-- Elige un producto --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#475569', marginBottom: '0.4rem' }}>Seleccionar Variante</label>
                    <select
                      value={selectedVariantId}
                      onChange={(e) => setSelectedVariantId(e.target.value)}
                      disabled={!selectedProductId}
                      style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white' }}
                    >
                      <option value="">-- Elige una variante --</option>
                      {selectedProduct?.variants?.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.title} (${Number(v.price).toFixed(2)})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr', gap: '1rem', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#475569', marginBottom: '0.4rem' }}>Cantidad</label>
                    <input 
                      type="number" 
                      min="1" 
                      value={quantity} 
                      onChange={(e) => setQuantity(e.target.value)}
                      style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', color: '#475569', marginBottom: '0.4rem' }}>Precio Especial Unitario (Opcional)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      placeholder="Dejar vacío para precio normal"
                      value={customPrice} 
                      onChange={(e) => setCustomPrice(e.target.value)}
                      style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={handleAddItem}
                    style={{
                      backgroundColor: '#0284c7',
                      color: 'white',
                      border: 'none',
                      padding: '0.6rem 1rem',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.25rem',
                      height: '38px'
                    }}
                  >
                    <PlusCircle size={16} /> Añadir
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Card 2: Items List */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Artículos Añadidos</h2>
            
            {draftItems.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                Aún no has agregado productos a este pedido.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {draftItems.map((item, index) => {
                  const price = item.customPrice !== undefined ? item.customPrice : item.originalPrice;
                  return (
                    <div 
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem',
                        border: '1px solid #f1f5f9',
                        borderRadius: '6px',
                        backgroundColor: '#fafafa'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.9rem' }}>{item.productName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                          Variante: {item.variantTitle} | SKU: {item.sku}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#0f172a', marginTop: '0.25rem' }}>
                          Precio Unitario: ${price.toFixed(2)} {item.customPrice !== undefined && <span style={{ color: '#0284c7', fontSize: '0.75rem' }}>(Precio personalizado)</span>}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Cant: {item.quantity}</div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>${(price * item.quantity).toFixed(2)}</div>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveItem(index)}
                          style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Column (Customer & Pricing) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Customer CRM info card */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserCheck size={18} color="#4f46e5" /> Datos del Cliente
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Nombre Completo</label>
                <input 
                  type="text" 
                  placeholder="Ej. Sofía Gómez"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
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
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Correo Electrónico</label>
                <input 
                  type="email" 
                  placeholder="Ej. sofia.gomez@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
            </div>
          </div>

          {/* Pricing calculations card */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Resumen Contable</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Subtotal:</span>
                <span style={{ fontWeight: 600 }}>${subtotal.toFixed(2)}</span>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#475569', marginBottom: '0.4rem' }}>Descuento Manual ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    boxSizing: 'border-box',
                    fontSize: '0.85rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span style={{ color: '#64748b' }}>Envío estimado:</span>
                <span>${shipping.toFixed(2)}</span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                fontWeight: 700, 
                fontSize: '1rem', 
                color: '#0f172a',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '0.75rem',
                marginTop: '0.5rem'
              }}>
                <span>Total a Cobrar:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              type="submit"
              disabled={creating || draftItems.length === 0}
              style={{
                width: '100%',
                backgroundColor: '#0f172a',
                color: 'white',
                border: 'none',
                padding: '0.75rem',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                marginTop: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '0.9rem',
                opacity: (creating || draftItems.length === 0) ? 0.7 : 1
              }}
            >
              <LinkIcon size={16} /> {creating ? 'Generando borrador...' : 'Generar Enlace de Pago'}
            </button>
          </div>

        </div>

      </form>

    </div>
  );
}
