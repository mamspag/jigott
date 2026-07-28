"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    api.get('/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error('Error fetching products:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Cargando productos...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Productos</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Administra el catálogo de productos de tu tienda JIGOTT</p>
        </div>
        <Link href="/admin/products/new">
          <button style={{
            backgroundColor: '#0f172a',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '6px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#1e293b')}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#0f172a')}
          >
            Agregar producto
          </button>
        </Link>
      </div>

      {/* Products Table Card */}
      <div style={{
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}>
        {products.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: 500, marginBottom: '0.5rem' }}>No hay productos registrados</p>
            <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Comienza agregando tu primer producto de belleza JIGOTT.</p>
            <Link href="/admin/products/new">
              <button style={{
                backgroundColor: '#0f172a',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                cursor: 'pointer'
              }}>
                Crear producto
              </button>
            </Link>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <tr>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase' }}>Producto</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase' }}>Estado</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase' }}>Categoría</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase' }}>Inventario</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase' }}>Precio</th>
                <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const totalStock = product.variants?.reduce((sum: number, v: any) => sum + v.stock, 0) || 0;
                
                // Get price display
                let priceDisplay = '—';
                if (product.variants && product.variants.length > 0) {
                  const prices = product.variants.map((v: any) => Number(v.price));
                  const minPrice = Math.min(...prices);
                  const maxPrice = Math.max(...prices);
                  priceDisplay = minPrice === maxPrice 
                    ? `$${minPrice.toFixed(2)}` 
                    : `$${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)}`;
                }

                // Get product primary image
                const mainImage = product.variants?.[0]?.imageUrl || '/logo_jigott.png';

                return (
                  <tr key={product.id} style={{ borderBottom: '1px solid #e2e8f0', transition: 'background-color 0.15s' }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '6px',
                          backgroundColor: '#f1f5f9',
                          backgroundImage: `url(${mainImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          border: '1px solid #e2e8f0'
                        }} />
                        <div>
                          <div style={{ fontWeight: 600, color: '#1e293b' }}>{product.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>
                            {product.variants?.length || 0} variante(s)
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        backgroundColor: product.isActive ? '#dcfce7' : '#fee2e2',
                        color: product.isActive ? '#15803d' : '#b91c1c'
                      }}>
                        {product.isActive ? 'Activo' : 'Borrador'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: '#475569' }}>
                      {product.category}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: totalStock === 0 ? '#b91c1c' : '#475569', fontWeight: totalStock === 0 ? 600 : 400 }}>
                      {totalStock === 0 ? 'Sin Stock' : `${totalStock} disponibles`}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#1e293b' }}>
                      {priceDisplay}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                      <Link href={`/admin/products/edit?id=${product.id}`}>
                        <button style={{
                          border: '1px solid #cbd5e1',
                          backgroundColor: 'white',
                          color: '#1e293b',
                          padding: '0.4rem 0.8rem',
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          transition: 'background-color 0.15s'
                        }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                        >
                          Editar
                        </button>
                      </Link>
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
