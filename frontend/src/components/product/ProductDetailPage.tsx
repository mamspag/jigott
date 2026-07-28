"use client";

import React, { useState, useEffect } from 'react';
import { useCartStore } from '../../store/cartStore';
import styles from './ProductDetailPage.module.css';

import { Play, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '../../store/authStore';
interface Media {
  type: 'image' | 'video';
  url: string;
}

interface Variant {
  id: number;
  sku: string;
  title: string;
  price: number;
  stock: number;
}

interface Product {
  id: number;
  slug?: string;
  name: string;
  description: string;
  category: string;
  media?: Media[];
  variants: Variant[];
}

export const ProductDetailPage = ({ product }: { product: Product }) => {
  const { addItem } = useCartStore();
  const { user } = useAuthStore();
  const isAdmin = user?.email === 'admin@jigott.com';
  const [selectedVariant, setSelectedVariant] = useState<Variant>(product.variants[0]);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(product.media ? product.media[0] : null);
  const [isSticky, setIsSticky] = useState(false);
  const [crossSells, setCrossSells] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    import('../../utils/api').then(({ default: api }) => {
      api.get('/products')
        .then(res => {
          const allProducts = res.data;
          
          // Extraer la primera palabra clave principal del producto actual (ej. "PDRN", "Cica", "Snail", "Collagen", "Hyaluronic")
          const words = product.name.split(' ');
          const mainKeyword = words.length > 1 ? words[1] : words[0]; // Usualmente "Jigott [Keyword] ..."

          // 1. Buscar sugerencias de la misma LÍNEA (ej. todos los que digan PDRN)
          let related = allProducts.filter((p: any) => 
            p.id !== product.id && 
            p.name.includes(mainKeyword)
          );
          
          // 2. Si no hay suficientes de la misma línea, rellenar con la misma CATEGORÍA
          if (related.length < 2) {
            const sameCategory = allProducts.filter((p: any) => 
              p.id !== product.id && 
              p.category === product.category && 
              !related.some((r: any) => r.id === p.id)
            );
            related = [...related, ...sameCategory];
          }

          // Mezclar aleatoriamente para que se vea dinámico
          related.sort(() => 0.5 - Math.random());

          setCrossSells(related);
        })
        .catch(err => console.error('Error loading cross-sells', err));
        
      if (product.slug) {
        api.get(`/products/${product.slug}/reviews`)
          .then(res => setReviews(res.data))
          .catch(err => console.error('Error loading reviews', err));
      }
    });

    const handleScroll = () => {
      if (window.scrollY > 400) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAddCrossSell = (product: any) => {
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

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const { default: api } = await import('../../utils/api');
      const res = await api.post(`/products/${product.slug}/reviews`, reviewForm);
      setReviews([res.data, ...reviews]);
      setReviewForm({ rating: 5, comment: '' });
    } catch (error) {
      alert("Error enviando reseña. Inicia sesión si no lo has hecho.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    addItem({
      id: selectedVariant.sku,
      variantId: selectedVariant.id,
      productId: product.id,
      name: product.name,
      variantTitle: selectedVariant.title,
      price: Number(selectedVariant.price),
      quantity: 1,
      imageUrl: selectedMedia && selectedMedia.type === 'image' ? selectedMedia.url : ''
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {/* Gallery */}
        <div className={styles.gallery}>
          <div className={styles.mainMediaContainer}>
            {selectedMedia ? (
              selectedMedia.type === 'video' ? (
                <video 
                  src={selectedMedia.url} 
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  className={styles.mainMedia} 
                />
              ) : (
                <img src={selectedMedia.url} alt={product.name} className={styles.mainMedia} />
              )
            ) : (
              <div className={styles.mainImagePlaceholder}>
                <span>Imagen Principal ({product.category})</span>
              </div>
            )}
          </div>
          
          <div className={styles.thumbnails}>
            {product.media ? (
              product.media.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`${styles.thumbnailWrapper} ${selectedMedia === item ? styles.activeThumb : ''}`}
                  onClick={() => setSelectedMedia(item)}
                >
                  {item.type === 'video' ? (
                    <div className={styles.videoThumb}>
                      <video src={item.url} muted playsInline className={styles.thumbImage} />
                      <div className={styles.playOverlay}><Play size={16} /></div>
                    </div>
                  ) : (
                    <img src={item.url} className={styles.thumbImage} alt={`Thumb ${idx}`} />
                  )}
                </div>
              ))
            ) : (
              <>
                <div className={styles.thumbPlaceholder} />
                <div className={styles.thumbPlaceholder} />
                <div className={styles.thumbPlaceholder} />
              </>
            )}
          </div>
        </div>

        {/* Info */}
        <div className={styles.info}>
          <h1 className={styles.title}>{product.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500, backgroundColor: '#f1f5f9', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
              SKU: {selectedVariant.sku}
            </span>
            {isAdmin && (
              <Link href={`/admin/products/edit?id=${product.id}`} style={{ textDecoration: 'none' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem', color: '#0284c7', fontWeight: 500, cursor: 'pointer' }}>
                  <Pencil size={14} /> Editar producto
                </span>
              </Link>
            )}
          </div>
          <p className={styles.price}>${Number(selectedVariant.price).toFixed(2)}</p>
          
          <div className={styles.description}>
            <p>{product.description}</p>
          </div>

          <div className={styles.variants}>
            <h3>Selecciona una opción:</h3>
            <div className={styles.variantOptions}>
              {product.variants.map((variant) => (
                <button
                  key={variant.id}
                  className={`${styles.variantBtn} ${selectedVariant.id === variant.id ? styles.activeVariant : ''}`}
                  onClick={() => setSelectedVariant(variant)}
                  disabled={variant.stock === 0}
                >
                  {variant.title}
                </button>
              ))}
            </div>
          </div>

          {/* Sticky Add To Cart wrapper for mobile */}
          <div className={`${styles.addToCartWrapper} ${isSticky ? styles.sticky : ''}`}>
            <button 
              className={`btn-primary ${styles.addToCartBtn}`} 
              onClick={handleAddToCart}
              disabled={selectedVariant.stock === 0}
            >
              {selectedVariant.stock === 0 ? 'Agotado' : 'Añadir al Carrito'}
            </button>
          </div>

          {/* Cross Selling */}
          {crossSells.length > 0 && (
            <div className={styles.crossSelling}>
              <h3>Completa tu rutina K-Beauty</h3>
              {crossSells.slice(0, 2).map((rec) => {
                const defaultVariant = rec.variants?.[0];
                return (
                  <div key={rec.id} className={styles.crossSellItem}>
                    <div className={styles.crossSellImage}>
                      <img 
                        src={defaultVariant?.imageUrl || '/skincare_category.png'} 
                        alt={rec.name} 
                        style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px'}} 
                      />
                    </div>
                    <div className={styles.crossSellDetails}>
                      <h4>{rec.name}</h4>
                      <p style={{fontSize: '0.85rem', color: '#666', marginBottom: '8px'}}>
                        ${Number(defaultVariant?.price || 0).toFixed(2)}
                      </p>
                      <button 
                        className={styles.addCrossSellBtn}
                        onClick={() => handleAddCrossSell(rec)}
                      >
                        + Añadir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* Reviews Section */}
          <div className={styles.reviewsSection} style={{ marginTop: '3rem', borderTop: '1px solid #eaeaea', paddingTop: '2rem' }}>
            <h2>Reseñas de Clientes</h2>
            
            <form onSubmit={submitReview} style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Calificación (1-5 Estrellas):</label>
                <select 
                  value={reviewForm.rating} 
                  onChange={e => setReviewForm({...reviewForm, rating: Number(e.target.value)})}
                  style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  {[5,4,3,2,1].map(num => (
                    <option key={num} value={num}>{num} {num === 1 ? 'Estrella' : 'Estrellas'}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Comentario:</label>
                <textarea 
                  value={reviewForm.comment}
                  onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
                  required
                  rows={3}
                  placeholder="¿Qué te pareció el producto?"
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', resize: 'vertical' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={submittingReview}
                className="btn-primary"
                style={{ alignSelf: 'flex-start', padding: '0.75rem 1.5rem' }}
              >
                {submittingReview ? 'Enviando...' : 'Escribir Reseña'}
              </button>
            </form>

            <div className={styles.reviewsList} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {reviews.length === 0 ? (
                <p>Sé el primero en reseñar este producto.</p>
              ) : (
                reviews.map((rev: any) => (
                  <div key={rev.id} style={{ padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong>{rev.user?.fullName || 'Cliente Verificado'}</strong>
                      <span style={{ color: '#FFD700' }}>{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                    </div>
                    <p style={{ fontSize: '0.95rem', color: '#444' }}>{rev.comment}</p>
                    <small style={{ color: '#888' }}>{new Date(rev.createdAt).toLocaleDateString()}</small>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
