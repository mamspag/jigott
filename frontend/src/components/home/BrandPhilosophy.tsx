"use client";
import React from 'react';
import styles from './BrandPhilosophy.module.css';

import { motion, Variants } from 'framer-motion';

export const BrandPhilosophy = () => {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 50 } }
  };

  const imageVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <section className={styles.section}>
      <motion.div 
        className={`container ${styles.grid}`}
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.div className={styles.imageWrapper} variants={imageVariants}>
          <img src="/filosofia_jigott.png" alt="Korean Skincare Routine" className={styles.image} />
          <div className={styles.glowEffect}></div>
        </motion.div>
        
        <div className={styles.content}>
          <motion.h2 variants={itemVariants}>Filosofía de Belleza Integral</motion.h2>
          <motion.h3 variants={itemVariants}>De la Piel al Cabello: Cuidado Holístico.</motion.h3>
          <motion.p variants={itemVariants}>
            En JIGOTT creemos que la verdadera belleza comienza con fórmulas de alto impacto. Importados directamente desde Seúl, nuestros productos fusionan extractos curativos (como Baba de Caracol y Cica) con biotecnología avanzada (PDRN y Péptidos) para llevar tu rutina de skincare y cuidado capilar a nivel profesional.
          </motion.p>
          <motion.button className={`btn-primary ${styles.outlineBtn}`} variants={itemVariants}>
            Conoce nuestra historia
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
};
