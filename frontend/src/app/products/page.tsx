"use client";
import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { QuickViewModal } from '../../components/product/QuickViewModal';
import { Search, SlidersHorizontal, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import api from '../../utils/api';
import styles from './Products.module.css';

interface Variant {
  id: number;
  sku: string;
  title: string;
  price: number;
  stock: number;
  imageUrl: string | null;
}

interface Product {
  id: number;
  slug: string;
  name: string;
  category: string;
  isActive: boolean;
  variants: Variant[];
}

function getProductMainCategory(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('hair') || n.includes('capilar')) return 'Cuidado Capilar';
  return 'Skincare';
}

function getProductFunction(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('toner')) return 'Toner';
  if (n.includes('eye cream')) return 'Eye Cream';
  if (n.includes('b.b cream') || n.includes('bb cream')) return 'BB Cream';
  if (n.includes('sunscreen') || n.includes('sun block') || n.includes('sun protect')) return 'Sun Care';
  if (n.includes('cream')) return 'Cream';
  if (n.includes('ampoule')) return 'Ampoule';
  if (n.includes('cleanser') || n.includes('cleansing')) return 'Cleanser';
  if (n.includes('mask') || n.includes('patch') || n.includes('pack')) return 'Mask & Patch';
  if (n.includes('serum') || n.includes('essence')) return 'Serum & Essence';
  if (n.includes('balm')) return 'Balm';
  if (n.includes('water')) return 'Water';
  return 'Otros';
}

function getProductSkinTypes(name: string): string[] {
  const n = name.toLowerCase();
  const types = [];
  
  if (n.includes('cica') || n.includes('tea tree') || n.includes('witch') || n.includes('peeling') || n.includes('toner') || n.includes('water')) {
    types.push('Grasa');
  }
  if (n.includes('hyaluronic') || n.includes('collagen') || n.includes('avocado') || n.includes('aloe') || n.includes('snail') || n.includes('cream') || n.includes('ampoule') || n.includes('balm') || n.includes('pdrn')) {
    types.push('Seca');
  }
  if (n.includes('pdrn') || n.includes('cica') || n.includes('collagen') || n.includes('serum') || n.includes('essence') || n.includes('mask') || n.includes('sun')) {
    types.push('Mixta');
  }

  if (types.length === 0) {
    return ['Grasa', 'Mixta', 'Seca'];
  }
  return Array.from(new Set(types));
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMainCategory, setSelectedMainCategory] = useState('Todos');
  const [selectedFunction, setSelectedFunction] = useState('Todos');
  const [selectedSkinType, setSelectedSkinType] = useState('Todos');
  const [sortOrder, setSortOrder] = useState('featured'); 
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProductForQuickView, setSelectedProductForQuickView] = useState<Product | null>(null);
  
  const [functions, setFunctions] = useState<string[]>(['Todos']);
  const mainCategories = ['Todos', 'Skincare', 'Cuidado Capilar'];
  const skinTypes = ['Todos', 'Grasa', 'Mixta', 'Seca'];

  // Handle URL changes to update filters
  useEffect(() => {
    const skinTypeParam = searchParams.get('skinType');
    if (skinTypeParam && skinTypes.includes(skinTypeParam)) {
      setSelectedSkinType(skinTypeParam);
    } else if (!skinTypeParam) {
      setSelectedSkinType('Todos');
    }

    const mainCatParam = searchParams.get('mainCategory');
    if (mainCatParam && mainCategories.includes(mainCatParam)) {
      setSelectedMainCategory(mainCatParam);
    } else if (!mainCatParam) {
      setSelectedMainCategory('Todos');
    }
  }, [searchParams]);

  useEffect(() => {
    api.get('/products')
      .then(res => {
        const activeProducts = res.data.filter((p: Product) => p.isActive);
        setProducts(activeProducts);
        
        // Extract unique functions from products
        const uniqueFunctions = Array.from(new Set(activeProducts.map((p: Product) => getProductFunction(p.name)))) as string[];
        setFunctions(['Todos', ...uniqueFunctions.sort()]);
        
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const { addItem } = useCartStore();

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault(); 
    const defaultVariant = product.variants[0];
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

  const filteredProducts = useMemo(() => {
    let result = products;

    if (selectedMainCategory !== 'Todos') {
      result = result.filter(p => getProductMainCategory(p.name) === selectedMainCategory);
    }
    if (selectedFunction !== 'Todos') {
      result = result.filter(p => getProductFunction(p.name) === selectedFunction);
    }
    if (selectedSkinType !== 'Todos') {
      result = result.filter(p => getProductSkinTypes(p.name).includes(selectedSkinType));
    }
    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (sortOrder === 'price-asc') {
      result = [...result].sort((a, b) => Number(a.variants[0]?.price || 0) - Number(b.variants[0]?.price || 0));
    } else if (sortOrder === 'price-desc') {
      result = [...result].sort((a, b) => Number(b.variants[0]?.price || 0) - Number(a.variants[0]?.price || 0));
    }

    return result;
  }, [searchTerm, selectedMainCategory, selectedFunction, selectedSkinType, sortOrder, products]);

  return (
    <div className={styles.container}>
      {selectedProductForQuickView && (
        <QuickViewModal 
          product={selectedProductForQuickView} 
          onClose={() => setSelectedProductForQuickView(null)} 
        />
      )}
      <div className={styles.header}>
        <h1 className="animate-fade-up">Colección JIGOTT</h1>
        <p className="animate-fade-up-delay">Descubre nuestra línea completa de productos K-Beauty.</p>
      </div>

      <div className={styles.layout}>
        <button 
          className={styles.mobileFilterBtn}
          onClick={() => setShowFiltersMobile(!showFiltersMobile)}
        >
          <SlidersHorizontal size={20} /> Filtros y Ordenar
        </button>

        <aside className={`${styles.sidebar} ${showFiltersMobile ? styles.showSidebar : ''} animate-fade-up-delay`}>
          <div className={styles.filterSection}>
            <h3>Buscar</h3>
            <div className={styles.searchBox}>
              <Search size={18} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Nombre del producto..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.filterSection}>
            <h3>Línea</h3>
            <div className={styles.categories}>
              {mainCategories.map(cat => (
                <button 
                  key={cat} 
                  className={`${styles.categoryBtn} ${selectedMainCategory === cat ? styles.activeCategory : ''}`}
                  onClick={() => setSelectedMainCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterSection}>
            <h3>Tipo de Piel</h3>
            <div className={styles.categories}>
              {skinTypes.map(type => (
                <button 
                  key={type} 
                  className={`${styles.categoryBtn} ${selectedSkinType === type ? styles.activeCategory : ''}`}
                  onClick={() => setSelectedSkinType(type)}
                >
                  {type === 'Todos' ? 'Cualquiera' : `Piel ${type}`}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterSection}>
            <h3>Función</h3>
            <div className={styles.categories}>
              {functions.map(func => (
                <button 
                  key={func} 
                  className={`${styles.categoryBtn} ${selectedFunction === func ? styles.activeCategory : ''}`}
                  onClick={() => setSelectedFunction(func)}
                >
                  {func}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterSection}>
            <h3>Ordenar por</h3>
            <select 
              className={styles.selectBox}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="featured">Destacados</option>
              <option value="price-asc">Precio: Menor a Mayor</option>
              <option value="price-desc">Precio: Mayor a Menor</option>
            </select>
          </div>
        </aside>

        <main className={styles.mainContent}>
          <div className={styles.resultsCount}>
            <span>Mostrando {filteredProducts.length} productos</span>
          </div>

          {loading ? (
            <div className={styles.noResults}>Cargando productos...</div>
          ) : filteredProducts.length === 0 ? (
            <div className={styles.noResults}>
              <p>No se encontraron productos que coincidan con tu búsqueda.</p>
              <button className="btn-primary" onClick={() => { setSearchTerm(''); setSelectedMainCategory('Todos'); setSelectedFunction('Todos'); setSelectedSkinType('Todos'); }}>
                Limpiar Filtros
              </button>
            </div>
          ) : (
            <div className={styles.grid}>
              {filteredProducts.map(product => {
                const defaultVariant = product.variants[0];
                const price = Number(defaultVariant?.price || 0);
                
                return (
                <Link href={`/products/${product.slug}`} key={product.id} className={`${styles.productCard} animate-fade-up-delay-2`}>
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

                    <button 
                      className={styles.quickViewBtn}
                      onClick={(e) => { 
                        e.preventDefault(); 
                        setSelectedProductForQuickView(product);
                      }}
                    >
                      Vista Previa
                    </button>
                  </div>
                  <div className={styles.info}>
                    <span className={styles.category}>{getProductFunction(product.name)}</span>
                    <h3>{product.name}</h3>
                    
                    <div className={styles.priceRow}>
                        <span className={styles.price}>${price.toFixed(2)}</span>
                    </div>
                  </div>
                </Link>
              )})}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div style={{ padding: '100px', textAlign: 'center' }}>Cargando catálogo...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
