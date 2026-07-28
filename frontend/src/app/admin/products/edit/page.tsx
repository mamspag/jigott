"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../utils/api';

function EditProductForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // General product state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Skincare');
  const [isActive, setIsActive] = useState(true);

  // Variants list
  const [variants, setVariants] = useState<any[]>([]);

  // Gallery states
  const [imagesList, setImagesList] = useState<string[]>([]);
  const [globalUploading, setGlobalUploading] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  // Fetch product data on mount
  useEffect(() => {
    if (!id) {
      setError('ID de producto no proporcionado.');
      setLoading(false);
      return;
    }

    api.get(`/admin/products/${id}`)
      .then(res => {
        const product = res.data;
        setName(product.name || '');
        setDescription(product.description || '');
        setSlug(product.slug || '');
        setCategory(product.category || 'Skincare');
        setIsActive(product.isActive);
        
        // Parse images list (comma-separated string to array)
        if (product.images) {
          setImagesList(product.images.split(',').filter((img: string) => img.trim() !== ''));
        } else {
          setImagesList([]);
        }

        // Set variants
        if (product.variants && product.variants.length > 0) {
          setVariants(product.variants.map((v: any) => ({
            id: v.id,
            title: v.title || '',
            price: v.price !== null ? String(v.price) : '',
            compareAtPrice: v.compareAtPrice !== null ? String(v.compareAtPrice) : '',
            sku: v.sku || '',
            stock: v.stock !== null ? String(v.stock) : '',
            imageUrl: v.imageUrl || ''
          })));
        } else {
          setVariants([{ title: 'Estándar', price: '', compareAtPrice: '', sku: '', stock: '', imageUrl: '' }]);
        }
      })
      .catch(err => {
        console.error('Error fetching product for editing:', err);
        setError('No se pudieron cargar los detalles del producto. Verifica que exista y tengas permisos.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const handleGlobalFileUpload = async (files: FileList) => {
    setGlobalUploading(true);
    setError('');

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const formData = new FormData();
      formData.append('image', file);

      try {
        const res = await api.post('/admin/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        setImagesList(prev => [...prev, res.data.imageUrl]);
      } catch (err: any) {
        console.error('Error uploading image to gallery:', err);
        setError(err.response?.data?.error || 'Error al intentar subir alguna imagen de la galería.');
      }
    }
    setGlobalUploading(false);
  };

  const handleFileUpload = async (index: number, file: File) => {
    if (!file) return;
    setUploadingIndex(index);
    setError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await api.post('/admin/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      handleVariantChange(index, 'imageUrl', res.data.imageUrl);
    } catch (err: any) {
      console.error('Error uploading image:', err);
      setError(err.response?.data?.error || 'Error al intentar subir la imagen.');
    } finally {
      setUploadingIndex(null);
    }
  };

  // Handle variants input change
  const handleVariantChange = (index: number, field: string, value: string) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  // Add another variant row
  const addVariantRow = () => {
    setVariants([...variants, { title: '', price: '', compareAtPrice: '', sku: '', stock: '', imageUrl: '' }]);
  };

  // Remove a variant row
  const removeVariantRow = (index: number) => {
    if (variants.length === 1) return;
    const updated = variants.filter((_, i) => i !== index);
    setVariants(updated);
  };

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    // Validations
    if (!name.trim()) {
      setError('El nombre del producto es obligatorio.');
      setSaving(false);
      return;
    }

    // Prepare payload
    const formattedVariants = variants.map((v, i) => ({
      title: v.title.trim() || `Variante ${i + 1}`,
      price: parseFloat(v.price) || 0,
      compareAtPrice: v.compareAtPrice ? parseFloat(v.compareAtPrice) : null,
      sku: v.sku.trim() || `SKU-${Date.now()}-${i}`,
      stock: parseInt(v.stock, 10) || 0,
      imageUrl: v.imageUrl.trim() || null
    }));

    if (formattedVariants.some(v => v.price <= 0)) {
      setError('El precio debe ser un número mayor a 0 para todas las variantes.');
      setSaving(false);
      return;
    }

    try {
      await api.put(`/admin/products/${id}`, {
        name: name.trim(),
        description: description.trim(),
        slug: slug.trim() || undefined,
        category,
        isActive,
        variants: formattedVariants,
        images: imagesList.join(',')
      });
      
      router.push('/admin/products');
    } catch (err: any) {
      console.error('Error updating product:', err);
      setError(err.response?.data?.error || 'Error al intentar actualizar el producto.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Cargando información del producto...</div>;
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '4rem' }}>
      
      {/* Top sticky bar */}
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
            <Link href="/admin/products" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem' }}>← Productos</Link>
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a', marginTop: '0.5rem' }}>Editar Producto</h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/admin/products">
            <button type="button" style={{
              backgroundColor: 'white',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              padding: '0.6rem 1.2rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              Cancelar
            </button>
          </Link>
          <button type="submit" disabled={saving} style={{
            backgroundColor: '#0f172a',
            color: 'white',
            border: 'none',
            padding: '0.6rem 1.5rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 500,
            opacity: saving ? 0.7 : 1
          }}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#fee2e2',
          border: '1px solid #fca5a5',
          color: '#991b1b',
          padding: '1rem',
          borderRadius: '6px',
          marginBottom: '2rem',
          fontWeight: 500,
          fontSize: '0.9rem'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Main Grid: Left is main form, Right is sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column (Main Form) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card 1: Title and Description */}
          <div style={{
            background: 'white',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Detalles del producto</h2>
            
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.5rem' }}>Nombre</label>
              <input
                type="text"
                placeholder="Ej. Aloe Vera Soothing Gel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.5rem' }}>Slug (identificador URL opcional)</label>
              <input
                type="text"
                placeholder="Ej. aloe-vera-soothing-gel (autogenerado si se deja vacío)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.5rem' }}>Descripción</label>
              <textarea
                placeholder="Escribe los beneficios, ingredientes y modo de uso del producto..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Card 1.5: Galería Multimedia */}
          <div style={{
            background: 'white',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Galería Multimedia</h2>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.2rem' }}>
              Sube las imágenes y videos del producto. Aparecerán en el carrusel de la página de detalles del producto.
            </p>
            
            {/* Dropzone area */}
            <div 
              style={{
                border: '2px dashed #cbd5e1',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                backgroundColor: '#fafafa',
                cursor: 'pointer',
                marginBottom: '1.5rem',
                transition: 'border-color 0.2s'
              }}
              onClick={() => {
                const input = document.getElementById('global-media-input');
                if (input) input.click();
              }}
            >
              <input
                id="global-media-input"
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleGlobalFileUpload(e.target.files);
                  }
                }}
                style={{ display: 'none' }}
              />
              <div style={{ color: '#64748b', fontSize: '0.9rem' }}>
                <span style={{ color: '#2563eb', fontWeight: 600 }}>Sube archivos</span> o arrástralos aquí
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                Acepta imágenes y videos (.mp4, .webm, etc.)
              </div>
            </div>

            {globalUploading && (
              <div style={{ color: '#2563eb', fontSize: '0.9rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid currentColor', borderRightColor: 'transparent', borderRadius: '50%' }}></span>
                Subiendo archivos multimedia...
              </div>
            )}

            {/* Media list */}
            {imagesList.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                gap: '1rem',
                marginTop: '1rem'
              }}>
                {imagesList.map((url, idx) => {
                  const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(url);
                  return (
                    <div 
                      key={idx} 
                      style={{
                        position: 'relative',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        padding: '2px',
                        backgroundColor: 'white',
                        aspectRatio: '1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}
                    >
                      {isVideo ? (
                        <video
                          src={url}
                          muted
                          controls
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            backgroundColor: '#000'
                          }}
                        />
                      ) : (
                        <img
                          src={url}
                          alt={`Product media ${idx}`}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                      )}
                      
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setImagesList(prev => prev.filter((_, i) => i !== idx));
                        }}
                        style={{
                          position: 'absolute',
                          top: '4px',
                          right: '4px',
                          backgroundColor: 'rgba(239, 68, 68, 0.9)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                        }}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Card 2: Variants list (Pricing & Inventory) */}
          <div style={{
            background: 'white',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Precios e Inventario (Variantes)</h2>
              <button 
                type="button" 
                onClick={addVariantRow}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontWeight: 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                + Añadir variante
              </button>
            </div>

            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Define los precios, existencias y SKUs. Si el producto tiene un único tamaño/color, déjalo como "Estándar".
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {variants.map((v, index) => (
                <div 
                  key={index} 
                  style={{
                    border: '1px solid #f1f5f9',
                    backgroundColor: '#fafafa',
                    padding: '1.2rem',
                    borderRadius: '8px',
                    position: 'relative'
                  }}
                >
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariantRow(index)}
                      style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        border: 'none',
                        background: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 500
                      }}
                    >
                      Eliminar
                    </button>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Título de Variante (Ej. 150ml, Tono 01)</label>
                      <input
                        type="text"
                        placeholder="Ej. Estándar"
                        value={v.title}
                        onChange={(e) => handleVariantChange(index, 'title', e.target.value)}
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
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Imagen del Producto</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', height: '38px' }}>
                        {v.imageUrl ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {/\.(mp4|webm|ogg|mov)$/i.test(v.imageUrl) ? (
                              <video
                                src={v.imageUrl}
                                muted
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '6px',
                                  objectFit: 'cover',
                                  border: '1px solid #e2e8f0',
                                  backgroundColor: '#000'
                                }}
                              />
                            ) : (
                              <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '6px',
                                backgroundColor: '#f1f5f9',
                                backgroundImage: `url(${v.imageUrl})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                border: '1px solid #e2e8f0'
                              }} />
                            )}
                            <button
                              type="button"
                              onClick={() => handleVariantChange(index, 'imageUrl', '')}
                              style={{
                                border: '1px solid #cbd5e1',
                                backgroundColor: 'white',
                                padding: '0.3rem 0.6rem',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                color: '#ef4444',
                                fontWeight: 500
                              }}
                            >
                              Quitar
                            </button>
                          </div>
                        ) : (
                          <div style={{ position: 'relative' }}>
                            <button
                              type="button"
                              disabled={uploadingIndex === index}
                              style={{
                                border: '1px solid #cbd5e1',
                                backgroundColor: 'white',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '6px',
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                                color: '#1e293b',
                                fontWeight: 500
                              }}
                              onClick={() => {
                                const input = document.getElementById(`file-input-${index}`);
                                if (input) input.click();
                              }}
                            >
                              {uploadingIndex === index ? 'Subiendo...' : 'Subir Multimedia'}
                            </button>
                            <input
                              id={`file-input-${index}`}
                              type="file"
                              accept="image/*,video/*"
                              onChange={(e) => {
                                const files = e.target.files;
                                if (files && files[0]) {
                                  handleFileUpload(index, files[0]);
                                }
                              }}
                              style={{ display: 'none' }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Precio de Venta ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={v.price}
                        onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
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
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Precio Comparación ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={v.compareAtPrice}
                        onChange={(e) => handleVariantChange(index, 'compareAtPrice', e.target.value)}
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
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>SKU (Código único)</label>
                      <input
                        type="text"
                        placeholder="Ej. JIG-ALOE-300"
                        value={v.sku}
                        onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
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
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Stock Disponible</label>
                      <input
                        type="number"
                        placeholder="0"
                        value={v.stock}
                        onChange={(e) => handleVariantChange(index, 'stock', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card 1: Product Status */}
          <div style={{
            background: 'white',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem' }}>Estado del producto</h2>
            <select
              value={isActive ? 'true' : 'false'}
              onChange={(e) => setIsActive(e.target.value === 'true')}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '0.95rem',
                backgroundColor: 'white'
              }}
            >
              <option value="true">Activo (visible en la tienda)</option>
              <option value="false">Borrador (oculto en la tienda)</option>
            </select>
          </div>

          {/* Card 2: Organization / Category */}
          <div style={{
            background: 'white',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            padding: '1.5rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem' }}>Organización</h2>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: '#475569', marginBottom: '0.5rem' }}>Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  backgroundColor: 'white'
                }}
              >
                <option value="Skincare">Skincare (Cuidado facial)</option>
                <option value="Makeup">Makeup (Maquillaje)</option>
              </select>
            </div>
          </div>
        </div>

      </div>

    </form>
  );
}

export default function EditProductPage() {
  return (
    <Suspense fallback={<div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Cargando editor...</div>}>
      <EditProductForm />
    </Suspense>
  );
}
