"use client";

import React from 'react';
import Link from 'next/link';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { ShoppingBag, Menu, User } from 'lucide-react';
import { SearchBar } from './SearchBar';
import Image from 'next/image';
import styles from './Header.module.css';

import { motion } from 'framer-motion';

const FREE_SHIPPING_THRESHOLD = 150;

export const Header = () => {
  const [mounted, setMounted] = React.useState(false);
  const { user } = useAuthStore();
  const { cartTotal, toggleCart, items } = useCartStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const total = mounted ? cartTotal() : 0;
  const totalItems = mounted ? items.reduce((acc, item) => acc + item.quantity, 0) : 0;
  
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const progressPercentage = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <motion.header 
      className={styles.header}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      {/* Free Shipping Bar */}
      <div className={styles.shippingBar}>
        {amountToFreeShipping > 0 ? (
          <p>Te faltan <strong>${amountToFreeShipping.toFixed(2)}</strong> para <strong>ENVÍO GRATIS</strong></p>
        ) : (
          <p>¡Felicidades! Tienes <strong>ENVÍO GRATIS</strong></p>
        )}
        <div className={styles.progressBarContainer}>
          <div className={styles.progressBar} style={{ width: `${progressPercentage}%` }} />
        </div>
      </div>

      <div className={styles.navContainer}>
        <div className={styles.mobileMenu}>
          <Menu size={24} />
        </div>

        <Link href="/" className={styles.logo}>
          <Image 
            src="/logo_jigott.png" 
            alt="JIGOTT" 
            width={220} 
            height={70} 
            className={styles.logoImg}
            priority
          />
        </Link>

        {/* Desktop Navigation Menu */}
        <nav className={styles.desktopNav}>
          <Link href="/products" className={styles.navLink}>Productos</Link>
          <Link href="/products?mainCategory=Skincare" className={styles.navLink}>Skincare</Link>
          <Link href="/products?mainCategory=Cuidado%20Capilar" className={styles.navLink}>Cuidado Capilar</Link>
          <Link href="/contact" className={styles.navLink}>Contacto</Link>
        </nav>

        <div className={styles.actions}>
          <SearchBar />

          <Link href={user ? '/profile' : '/login'} className={styles.userBtn}>
            <User size={24} />
          </Link>

          <button className={`${styles.cartBtn} ${styles.attentionShake}`} onClick={() => toggleCart()}>
            <ShoppingBag size={24} />
            {totalItems > 0 && <span className={styles.cartBadge}>{totalItems}</span>}
          </button>
        </div>
      </div>
    </motion.header>
  );
};
