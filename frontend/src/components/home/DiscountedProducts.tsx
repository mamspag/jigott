"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import api from '../../utils/api';
import styles from './DiscountedProducts.module.css';
import { motion } from 'framer-motion';

export const DiscountedProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const { addItem } = useCartStore();

  useEffect(() => {
    api.get('/products')
      .then(res => {
        const activeProducts = res.data.filter((p: any) => p.isActive).slice(0, 3);
        setProducts(activeProducts);
      })
      .catch(err => console.error(err));
  }, []);

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    const defaultVariant = product.variants[0];
    if (!defaultVariant) return;
    
    const finalPrice = defaultVariant.price * 0.85;

    addItem({
      id: product.slug,
      variantId: defaultVariant.id,
      productId: product.id,
      name: product.name,
      variantTitle: 'Promoción',
      price: finalPrice,
      quantity: 1,
      imageUrl: defaultVariant.imageUrl || ''
    });
  };

  if (products.length === 0) return null;

  const containerVariants: import('framer-motion').Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants: import('framer-motion').Variants = {
    hidden: { opacity: 0, y: 50, rotateX: -15 },
    show: { 
      opacity: 1, 
      y: 0, 
      rotateX: 0,
      transition: { type: 'spring', stiffness: 100, damping: 20 }
    }
  };

  return (
    <section className={styles.section}>
      <div className="container">
        <motion.div 
          className={styles.header}
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h2>Ofertas Exclusivas</h2>
          <Link href="/products" className={styles.viewAll}>Ver todo el catálogo →</Link>
        </motion.div>

        <motion.div 
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {products.map((product) => {
            const defaultVariant = product.variants[0];
            const originalPrice = Number(defaultVariant?.price || 0);
            const discountPrice = originalPrice * 0.85;

            return (
              <motion.div variants={cardVariants} key={product.id}>
                <Link 
                  href={`/products/${product.slug}`} 
                  className={styles.productCard}
                >
                  <div className={styles.imageWrapper}>
                    <button 
                      className={styles.cartIconTopLeft} 
                      onClick={(e) => handleAddToCart(e, product)}
                      title="Añadir al Carrito"
                    >
                      <ShoppingCart size={20} />
                    </button>
                    
                    {defaultVariant?.imageUrl ? (
                      <img src={defaultVariant.imageUrl} alt={product.name} className={styles.image} />
                    ) : (
                      <div className={styles.image} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', color: '#aaa', fontSize: '0.9rem' }}>
                        Sin Imagen
                      </div>
                    )}
                    
                    <div className={styles.discountBadge}>-15%</div>
                  </div>
                  <div className={styles.info}>
                    <span className={styles.category}>{product.category}</span>
                    <h3>{product.name}</h3>
                    
                    <div className={styles.priceRow}>
                      <span className={styles.originalPrice}>${originalPrice.toFixed(2)}</span>
                      <span className={styles.price}>${discountPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
