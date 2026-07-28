"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Package, Heart, Sparkles, LogOut, Trash2 } from 'lucide-react';
import api from '../../utils/api';
import { useAuthStore } from '../../store/authStore';
import styles from './Profile.module.css';

type TabType = 'resumen' | 'pedidos' | 'wishlist' | 'recomendados';

export default function ProfilePage() {
  const { user, token, logout } = useAuthStore();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<TabType>('resumen');
  const [orders, setOrders] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [ordersRes, wishlistRes, recsRes] = await Promise.all([
          api.get('/orders/my-orders'),
          api.get('/wishlist'),
          api.get('/products/recommendations')
        ]);
        setOrders(ordersRes.data);
        setWishlist(wishlistRes.data);
        setRecommendations(recsRes.data);
      } catch (err) {
        console.error('Error fetching profile data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, router]);

  if (!user) return null;

  const removeFromWishlist = async (productId: number) => {
    try {
      await api.delete(`/wishlist/${productId}`);
      setWishlist(prev => prev.filter(w => w.productId !== productId));
    } catch (err) {
      console.error('Error removing from wishlist', err);
    }
  };

  const renderContent = () => {
    if (loading) return <p>Cargando información...</p>;

    switch (activeTab) {
      case 'resumen':
        return (
          <>
            <h2 className={styles.sectionTitle}>Hola, {user.fullName}</h2>
            <div className={styles.card}>
              <h3>Datos de la Cuenta</h3>
              <p><strong>Email:</strong> {user.email}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className={styles.card}>
                <h3>Total de Pedidos</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#0f172a' }}>{orders.length}</p>
              </div>
              <div className={styles.card}>
                <h3>Artículos en Wishlist</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>{wishlist.length}</p>
              </div>
            </div>
          </>
        );
      
      case 'pedidos':
        return (
          <>
            <h2 className={styles.sectionTitle}>Mis Pedidos</h2>
            {orders.length === 0 ? (
              <div className={styles.card}><p>Aún no has realizado ningún pedido.</p></div>
            ) : (
              orders.map(order => (
                <div key={order.id} className={styles.card}>
                  <div className={styles.orderHeader}>
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.85rem' }}>PEDIDO N.º {order.id}</span>
                      <p style={{ fontWeight: '500', margin: '0.25rem 0 0' }}>{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        background: order.status === 'Paid' ? '#dcfce7' : '#fef9c3',
                        color: order.status === 'Paid' ? '#166534' : '#854d0e',
                        padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600'
                      }}>
                        {order.status}
                      </span>
                      <p style={{ fontWeight: 'bold', marginTop: '0.5rem' }}>Total: ${Number(order.total).toFixed(2)}</p>
                    </div>
                  </div>
                  <div>
                    {order.items.map((item: any) => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontSize: '0.95rem' }}>
                        <span>{item.quantity}x {item.variant.product.name} ({item.variant.title})</span>
                        <span>${(Number(item.priceAtPurchase) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </>
        );

      case 'wishlist':
        return (
          <>
            <h2 className={styles.sectionTitle}>Mi Lista de Deseos</h2>
            {wishlist.length === 0 ? (
              <div className={styles.card}><p>No tienes productos guardados.</p></div>
            ) : (
              <div className={styles.grid}>
                {wishlist.map(w => {
                  const product = w.product;
                  const defaultVariant = product.variants?.[0];
                  return (
                    <div key={w.id} className={styles.productCard}>
                      <div className={styles.imageWrapper}>
                        <button className={styles.removeBtn} onClick={() => removeFromWishlist(product.id)}>
                          <Trash2 size={16} />
                        </button>
                        <Link href={`/products/${product.slug}`}>
                          <img src={defaultVariant?.imageUrl || '/skincare_category.png'} alt={product.name} />
                        </Link>
                      </div>
                      <div className={styles.info}>
                        <h4>{product.name}</h4>
                        <p className={styles.price}>${Number(defaultVariant?.price || 0).toFixed(2)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        );

      case 'recomendados':
        return (
          <>
            <h2 className={styles.sectionTitle}>Recomendados para ti</h2>
            <p style={{ marginBottom: '1.5rem', color: '#64748b' }}>Basado en tus gustos y compras anteriores.</p>
            <div className={styles.grid}>
              {recommendations.map(product => {
                const defaultVariant = product.variants?.[0];
                return (
                  <Link href={`/products/${product.slug}`} key={product.id} className={styles.productCard}>
                    <div className={styles.imageWrapper}>
                      <img src={defaultVariant?.imageUrl || '/skincare_category.png'} alt={product.name} />
                    </div>
                    <div className={styles.info}>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>{product.category}</span>
                      <h4 style={{ margin: '0.5rem 0' }}>{product.name}</h4>
                      <p className={styles.price}>${Number(defaultVariant?.price || 0).toFixed(2)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        );
    }
  };

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className={styles.userName}>{user.fullName}</p>
            <p className={styles.userEmail}>{user.email}</p>
          </div>
        </div>

        <nav className={styles.navMenu}>
          <button 
            className={`${styles.navItem} ${activeTab === 'resumen' ? styles.activeNavItem : ''}`}
            onClick={() => setActiveTab('resumen')}
          >
            <User size={18} /> Resumen
          </button>
          <button 
            className={`${styles.navItem} ${activeTab === 'pedidos' ? styles.activeNavItem : ''}`}
            onClick={() => setActiveTab('pedidos')}
          >
            <Package size={18} /> Mis Pedidos
          </button>
          <button 
            className={`${styles.navItem} ${activeTab === 'wishlist' ? styles.activeNavItem : ''}`}
            onClick={() => setActiveTab('wishlist')}
          >
            <Heart size={18} /> Lista de Deseos
          </button>
          <button 
            className={`${styles.navItem} ${activeTab === 'recomendados' ? styles.activeNavItem : ''}`}
            onClick={() => setActiveTab('recomendados')}
          >
            <Sparkles size={18} /> Recomendados para ti
          </button>
          
          <button 
            className={`${styles.navItem} ${styles.logoutBtn}`}
            onClick={() => { logout(); router.push('/login'); }}
            style={{ marginTop: '2rem' }}
          >
            <LogOut size={18} /> Cerrar Sesión
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className={styles.content}>
        {renderContent()}
      </main>
    </div>
  );
}
