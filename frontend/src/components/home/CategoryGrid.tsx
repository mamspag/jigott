"use client";
import React from 'react';
import styles from './CategoryGrid.module.css';
import Link from 'next/link';
import { motion } from 'framer-motion';

const MotionLink = motion(Link as any);

export const CategoryGrid = () => {
  const containerVariants: import('framer-motion').Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants: import('framer-motion').Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 80, damping: 15 }
    }
  };

  return (
    <section className={styles.section}>
      <div className="container">
        <motion.h2 
          className={styles.title}
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
        >
          Explora por Tipo de Piel
        </motion.h2>
        
        <motion.div 
          className={styles.bentoGrid}
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Piel Grasa (Large) */}
          <MotionLink 
            href="/products?skinType=Grasa" 
            className={`${styles.bentoItem} ${styles.large}`}
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className={styles.image} style={{ backgroundColor: '#e8f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <span style={{ fontSize: '4rem' }}>✨</span>
            </div>
            <div className={`glass-effect ${styles.label}`}>
              <h3>Piel Grasa</h3>
              <p>Control de brillo y texturas ligeras</p>
            </div>
          </MotionLink>

          {/* Piel Mixta (Medium) */}
          <MotionLink 
            href="/products?skinType=Mixta" 
            className={`${styles.bentoItem} ${styles.medium}`}
            variants={itemVariants}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className={styles.image} style={{ backgroundColor: '#fcf3e3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <span style={{ fontSize: '3rem' }}>🌗</span>
            </div>
            <div className={`glass-effect ${styles.label}`}>
              <h3>Piel Mixta</h3>
              <p>Equilibrio perfecto para la zona T</p>
            </div>
          </MotionLink>

          {/* Piel Seca (Small) */}
          <MotionLink 
            href="/products?skinType=Seca" 
            className={`${styles.bentoItem} ${styles.small} ${styles.bgAccent}`}
            variants={itemVariants}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className={styles.textContent}>
              <span style={{ fontSize: '2rem', marginBottom: '8px', display: 'block' }}>🌵</span>
              <h3>Piel Seca</h3>
              <p>Hidratación profunda y duradera</p>
              <span className={styles.arrow}>→</span>
            </div>
          </MotionLink>
        </motion.div>
      </div>
    </section>
  );
};
