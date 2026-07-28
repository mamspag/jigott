"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../store/cartStore';
import api from '../../utils/api';
import styles from './Checkout.module.css';

export default function CheckoutPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { items, cartTotal, clearCart } = useCartStore();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Shipping Form State
  const [shipping, setShipping] = useState({
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    zipCode: '',
    country: 'Mexico',
    phone: ''
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('credit_card');

  // Coupon State
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{code: string, type: string, value: number} | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (items.length === 0) {
    return (
      <div className={styles.container} style={{ display: 'block', textAlign: 'center', padding: '100px 20px' }}>
        <h2>Tu carrito está vacío</h2>
        <p style={{ marginTop: '20px' }}>Agrega algunos productos antes de proceder al pago.</p>
        <button onClick={() => router.push('/products')} className="btn-primary" style={{ marginTop: '30px' }}>
          Ver Productos
        </button>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setShipping(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyCoupon = async () => {
    if (!couponCodeInput.trim()) return;
    setCouponError('');
    setCouponLoading(true);
    
    try {
      const res = await api.post('/coupons/validate', { code: couponCodeInput.trim() });
      if (res.status === 200) {
        setAppliedCoupon({
          code: res.data.code,
          type: res.data.discountType,
          value: res.data.value
        });
        setCouponCodeInput(''); // clear input on success
      }
    } catch (err: any) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.error || 'Cupón no válido');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        items: items.map(item => ({
          variantId: item.variantId,
          quantity: item.quantity
        })),
        shippingAddress: shipping,
        paymentMethod,
        couponCode: appliedCoupon?.code
      };
      
      const res = await api.post('/orders/place-order', payload);
      
      if (res.status === 201) {
        clearCart();
        router.push(`/checkout/success?orderId=${res.data.orderId}`);
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.response?.data?.error || 'Hubo un error al procesar el pago.');
    } finally {
      setLoading(false);
    }
  };

  const total = cartTotal();
  const FREE_SHIPPING_THRESHOLD = 150;
  
  // Calculate discount
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'PERCENTAGE') {
      discountAmount = total * (appliedCoupon.value / 100);
    } else {
      discountAmount = appliedCoupon.value;
    }
  }
  
  // Prevent negative subtotal
  const discountedSubtotal = Math.max(0, total - discountAmount);
  
  const shippingCost = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 99; // 99 MXN flat rate if under threshold
  const grandTotal = discountedSubtotal + shippingCost;

  return (
    <div className={styles.container}>
      {/* Left Column: Forms */}
      <div className={styles.leftColumn}>
        <form id="checkout-form" onSubmit={handleSubmit}>
          {error && <div className={styles.error}>{error}</div>}
          
          <div className={styles.section}>
            <h2>Dirección de Envío</h2>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Nombre</label>
                <input type="text" name="firstName" value={shipping.firstName} onChange={handleInputChange} required />
              </div>
              <div className={styles.formGroup}>
                <label>Apellidos</label>
                <input type="text" name="lastName" value={shipping.lastName} onChange={handleInputChange} required />
              </div>
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label>Dirección Completa (Calle, Número, Colonia)</label>
                <input type="text" name="address" value={shipping.address} onChange={handleInputChange} required />
              </div>
              <div className={styles.formGroup}>
                <label>Ciudad / Municipio</label>
                <input type="text" name="city" value={shipping.city} onChange={handleInputChange} required />
              </div>
              <div className={styles.formGroup}>
                <label>Código Postal</label>
                <input type="text" name="zipCode" value={shipping.zipCode} onChange={handleInputChange} required />
              </div>
              <div className={styles.formGroup}>
                <label>País</label>
                <input type="text" name="country" value={shipping.country} onChange={handleInputChange} readOnly style={{ backgroundColor: '#f5f5f5' }} />
              </div>
              <div className={styles.formGroup}>
                <label>Teléfono</label>
                <input type="tel" name="phone" value={shipping.phone} onChange={handleInputChange} required />
              </div>
            </div>
          </div>

          <div className={styles.section} style={{ marginTop: '30px' }}>
            <h2>Método de Pago</h2>
            <div className={styles.paymentOptions}>
              <label className={`${styles.paymentOption} ${paymentMethod === 'credit_card' ? styles.selected : ''}`}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="credit_card" 
                  checked={paymentMethod === 'credit_card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div className={styles.paymentLabel}>
                  <strong>Tarjeta de Crédito / Débito</strong>
                  <span>Simulación de pago seguro con Stripe</span>
                </div>
              </label>

              <label className={`${styles.paymentOption} ${paymentMethod === 'paypal' ? styles.selected : ''}`}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="paypal" 
                  checked={paymentMethod === 'paypal'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div className={styles.paymentLabel}>
                  <strong>PayPal</strong>
                  <span>Serás redirigido a PayPal (Simulación)</span>
                </div>
              </label>

              <label className={`${styles.paymentOption} ${paymentMethod === 'mercadopago' ? styles.selected : ''}`}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="mercadopago" 
                  checked={paymentMethod === 'mercadopago'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div className={styles.paymentLabel}>
                  <strong>Mercado Pago</strong>
                  <span>Paga con tu cuenta o efectivo (Simulación)</span>
                </div>
              </label>
            </div>
          </div>
        </form>
      </div>

      {/* Right Column: Order Summary */}
      <div className={styles.rightColumn}>
        <div className={styles.summarySection}>
          <h3>Resumen del Pedido</h3>
          
          <div className={styles.summaryItems}>
            {items.map(item => (
              <div key={item.id} className={styles.summaryItem}>
                <div className={styles.summaryImage}>
                  <img src={item.imageUrl || '/skincare_category.png'} alt={item.name} />
                </div>
                <div className={styles.summaryDetails}>
                  <h4>{item.name}</h4>
                  <p>{item.variantTitle} x {item.quantity}</p>
                </div>
                <div className={styles.summaryPrice}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.couponSection}>
            <div className={styles.couponInputGroup}>
              <input 
                type="text" 
                placeholder="Código de descuento" 
                value={couponCodeInput}
                onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
              />
              <button 
                className={styles.couponBtn}
                onClick={handleApplyCoupon}
                disabled={couponLoading || !couponCodeInput.trim()}
              >
                Aplicar
              </button>
            </div>
            {couponError && <div className={styles.couponError}>{couponError}</div>}
            {appliedCoupon && (
              <div className={styles.couponSuccess}>
                Cupón <strong>{appliedCoupon.code}</strong> aplicado correctamente.
              </div>
            )}
          </div>

          <div className={styles.totals}>
            <div className={styles.totalsRow}>
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            {appliedCoupon && (
              <div className={`${styles.totalsRow} ${styles.discountRow}`}>
                <span>Descuento ({appliedCoupon.code})</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className={styles.totalsRow}>
              <span>Envío</span>
              <span>{shippingCost === 0 ? '¡GRATIS!' : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div className={`${styles.totalsRow} ${styles.grandTotal}`}>
              <span>Total a Pagar</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <button 
            type="submit" 
            form="checkout-form"
            className={styles.submitBtn} 
            disabled={loading}
          >
            {loading ? 'Procesando pago...' : 'Confirmar Compra'}
          </button>
        </div>
      </div>
    </div>
  );
}
