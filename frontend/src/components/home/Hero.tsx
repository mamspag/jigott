"use client";
import React from 'react';
import styles from './Hero.module.css';
import Link from 'next/link';

import { motion } from 'framer-motion';

export const Hero = () => {
  // Animation variants
  const staggerContainer: import('framer-motion').Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const fadeUpVariant: import('framer-motion').Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 50, damping: 15 } }
  };

  return (
    <div className={styles.heroContainer}>
      <div className={styles.heroGrid}>
        
        {/* Left Side: Content */}
        <motion.div 
          className={styles.heroContent}
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          <motion.div className={styles.badge} variants={fadeUpVariant}>
            <span>🌟 K-BEAUTY REVOLUTION</span>
          </motion.div>
          <motion.h1 variants={fadeUpVariant}>
            El Secreto de la Piel de Cristal
          </motion.h1>
          <motion.p variants={fadeUpVariant}>
            Descubre la auténtica cosmética coreana. Fórmulas premium con PDRN, Centella Asiática (Cica) y Ácido Hialurónico para transformar tu piel y cabello.
          </motion.p>
          <motion.div className={styles.actionGroup} variants={fadeUpVariant}>
            <Link href="/products" className={`btn-primary ${styles.ctaBtn}`}>
              Descubre tus productos ideales
            </Link>
            <Link href="/quiz" className={styles.ctaBtnSecondary}>
              Descubre tu tipo de piel
            </Link>
          </motion.div>
        </motion.div>

        {/* Right Side: High-Impact Model Image */}
        <motion.div 
          className={styles.heroImageWrapper}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <img src="/korean_model_hero1.png" alt="Korean Glass Skin Model" className={styles.heroModel} />
          {/* Floating Element for Aesthetic */}
          <motion.div 
            className={`${styles.floatingElement} glass-effect`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1, y: [0, -15, 0] }}
            transition={{ 
              opacity: { duration: 0.6, delay: 0.5 },
              scale: { duration: 0.6, delay: 0.5 },
              y: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }
            }}
          >
            <p>100% <strong>Glowing</strong> Skin</p>
          </motion.div>
        </motion.div>

      </div>

      {/* Marquee Ticker */}
      <div className={styles.marqueeContainer}>
        <div className={styles.marquee}>
          <span>✨ K-BEAUTY ORIGINAL • PDRN Y CICA • CUIDADO CAPILAR AVANZADO • PIEL DE CRISTAL ✨ K-BEAUTY ORIGINAL • PDRN Y CICA • CUIDADO CAPILAR AVANZADO • PIEL DE CRISTAL ✨</span>
          <span>✨ K-BEAUTY ORIGINAL • PDRN Y CICA • CUIDADO CAPILAR AVANZADO • PIEL DE CRISTAL ✨ K-BEAUTY ORIGINAL • PDRN Y CICA • CUIDADO CAPILAR AVANZADO • PIEL DE CRISTAL ✨</span>
        </div>
      </div>
    </div>
  );
};
