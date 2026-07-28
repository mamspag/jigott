"use client";

import React from 'react';
import { X, ShoppingCart, Heart } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import styles from './QuickViewModal.module.css';

import api from '../../utils/api';
import { useAuthStore } from '../../store/authStore';

interface QuickViewModalProps {
  product: any;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addItem } = useCartStore();
  const { token } = useAuthStore();
  const [addingToWishlist, setAddingToWishlist] = React.useState(false);

  if (!product) return null;

  const defaultVariant = product.variants?.[0];
  const price = defaultVariant ? Number(defaultVariant.price).toFixed(2) : '0.00';

  const handleAddToCart = () => {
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
    onClose();
  };

  const handleAddToWishlist = async () => {
    if (!token) {
      alert("Debes iniciar sesión para agregar a favoritos.");
      return;
    }
    setAddingToWishlist(true);
    try {
      await api.post(`/wishlist/${product.id}`);
      alert("Producto agregado a tu Lista de Deseos");
    } catch (err) {
      console.error(err);
      alert("Error al agregar a favoritos.");
    } finally {
      setAddingToWishlist(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>
          <X size={20} />
        </button>

        <div className={styles.imageSection}>
          {defaultVariant?.imageUrl ? (
            <img src={defaultVariant.imageUrl} alt={product.name} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', color: '#aaa', fontSize: '1.2rem' }}>
              Sin Imagen
            </div>
          )}
        </div>

        <div className={styles.infoSection}>
          <span className={styles.category}>{product.category}</span>
          <h2 className={styles.title}>{product.name}</h2>
          <p className={styles.price}>${price}</p>
          
          <p className={styles.description}>
            {product.description.length > 150 
              ? `${product.description.substring(0, 150)}...` 
              : product.description}
          </p>

          <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
            <button className={`btn-primary ${styles.addToCartBtn}`} onClick={handleAddToCart} style={{ flex: 1 }}>
              <ShoppingCart size={18} style={{ marginRight: '8px' }} />
              Añadir
            </button>
            <button 
              className="btn-secondary" 
              onClick={handleAddToWishlist} 
              disabled={addingToWishlist}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 1rem', background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: '8px' }}
            >
              <Heart size={20} fill={addingToWishlist ? '#ef4444' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
