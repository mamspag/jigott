"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Loader2 } from 'lucide-react';
import api from '../../utils/api';
import styles from './SearchBar.module.css';

export const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
        setResults(res.data);
        setIsOpen(true);
      } catch (error) {
        console.error('Error fetching search results:', error);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchResults();
    }, 300); // 300ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    <div className={styles.searchWrapper} ref={wrapperRef}>
      <div className={styles.searchContainer}>
        {loading ? (
          <Loader2 size={20} className={styles.spinner} />
        ) : (
          <Search size={20} className={styles.searchIcon} />
        )}
        <input 
          type="text" 
          placeholder="Buscar cosméticos..." 
          className={styles.searchInput}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (query.trim()) setIsOpen(true); }}
        />
      </div>

      {isOpen && (
        <div className={styles.dropdown}>
          {results.length > 0 ? (
            <ul className={styles.resultList}>
              {results.map((product) => {
                const variant = product.variants?.[0];
                return (
                  <Link 
                    key={product.id} 
                    href={`/products/${product.slug}`}
                    className={styles.resultItem}
                    onClick={() => {
                      setIsOpen(false);
                      setQuery('');
                    }}
                  >
                    <img 
                      src={variant?.imageUrl || '/skincare_category.png'} 
                      alt={product.name} 
                      className={styles.resultImage} 
                    />
                    <div className={styles.resultInfo}>
                      <span className={styles.resultName}>{product.name}</span>
                      <span className={styles.resultPrice}>
                        ${Number(variant?.price || 0).toFixed(2)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </ul>
          ) : (
            <div className={styles.noResults}>
              No se encontraron resultados para "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};
