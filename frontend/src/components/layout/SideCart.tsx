"use client";

import React, { useState } from 'react';
import { useCartStore } from '../../store/cartStore';
import { useRouter } from 'next/navigation';
import { X, Plus, Minus, Trash2, ShoppingCart } from 'lucide-react';
import api from '../../utils/api';
import styles from './SideCart.module.css';

import { AnimatePresence, motion } from 'framer-motion';

export const SideCart = () => {
  const { isCartOpen, toggleCart, items, updateQuantity, removeItem, cartTotal, addItem } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  React.useEffect(() => {
    if (isCartOpen) {
      api.get('/products/recommendations')
        .then(res => setRecommendations(res.data))
        .catch(err => console.error('Failed to load recommendations', err));
    }
  }, [isCartOpen]);

  const handleAddRec = (product: any) => {
    const defaultVariant = product.variants?.[0];
    if (!defaultVariant) return;

    addItem({
      id: product.slug, 
      variantId: defaultVariant.id,
      productId: product.id,
      name: product.name,
      variantTitle: defaultVariant.title,
      price: Number(defaultVariant.price),
      quantity: 1,
      imageUrl: defaultVariant.imageUrl || ''
    });
  };

  const router = useRouter();

  const handleCheckout = () => {
    toggleCart(false);
    router.push('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div 
            className={styles.overlay} 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => toggleCart(false)} 
          />
          <motion.div 
            className={styles.cartDrawer}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className={styles.header}>
              <h2>Tu Carrito</h2>
              <button onClick={() => toggleCart(false)} className={styles.closeBtn}>
                <X size={24} />
              </button>
            </div>

            <div className={styles.itemsList}>
              {items.length === 0 ? (
                <p className={styles.emptyCart}>Tu carrito está vacío.</p>
              ) : (
                items.map(item => (
                  <div key={item.id} className={styles.cartItem}>
                    <div className={styles.itemImageFallback}>
                      <img src={item.imageUrl || '/skincare_category.png'} alt={item.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                    </div>
                    <div className={styles.itemDetails}>
                      <h4>{item.name}</h4>
                      <p className={styles.variant}>{item.variantTitle}</p>
                      <p className={styles.price}>${item.price.toFixed(2)}</p>
                      
                      <div className={styles.quantityControls}>
                        <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}><Minus size={14}/></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={14}/></button>
                      </div>
                    </div>
                    <button onClick={() => removeItem(item.id)} className={styles.removeBtn}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {recommendations.length > 0 && (
              <div className={styles.recommendations}>
                <h3>Sugerencias para ti</h3>
                <div className={styles.carousel}>
                  {recommendations.map(rec => {
                    const defaultVariant = rec.variants?.[0];
                    return (
                      <div key={rec.id} className={styles.recCard}>
                        <div className={styles.recImage}>
                          <button 
                            className={styles.cartIconTopLeft} 
                            onClick={() => handleAddRec(rec)}
                            title="Añadir al Carrito"
                          >
                            <ShoppingCart size={16} />
                          </button>
                          <img src={defaultVariant?.imageUrl || '/skincare_category.png'} alt={rec.name} />
                        </div>
                        <p className={styles.recTitle}>{rec.name}</p>
                        <p className={styles.recPrice}>${Number(defaultVariant?.price || 0).toFixed(2)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={styles.footer}>
              <div className={styles.totals}>
                <span>Subtotal</span>
                <span>${cartTotal().toFixed(2)}</span>
              </div>
              <button 
                className={`btn-primary ${styles.checkoutBtn}`} 
                disabled={items.length === 0 || loading}
                onClick={handleCheckout}
              >
                {loading ? 'Redirigiendo...' : 'Proceder al Pago'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
