"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { playClickSound, playSuccessSound } from '../../utils/audioUtils';
import styles from './RoutineQuiz.module.css';

type Step = 'intro' | 'skin_type' | 'concern' | 'analyzing' | 'results';

export const RoutineQuiz = () => {
  const [step, setStep] = useState<Step>('intro');
  const [skinType, setSkinType] = useState('');
  const [concern, setConcern] = useState('');

  const handleStart = () => {
    playClickSound();
    setStep('skin_type');
  };

  const handleSkinType = (type: string) => {
    playClickSound();
    setSkinType(type);
    setStep('concern');
  };

  const handleConcern = (c: string) => {
    playClickSound();
    setConcern(c);
    setStep('analyzing');
  };

  useEffect(() => {
    if (step === 'analyzing') {
      const timer = setTimeout(() => {
        playSuccessSound();
        setStep('results');
      }, 2500); // Simulate AI analysis
      return () => clearTimeout(timer);
    }
  }, [step]);

  const resetQuiz = () => {
    playClickSound();
    setStep('intro');
    setSkinType('');
    setConcern('');
  };

  return (
    <section id="routine-quiz" className={styles.section}>
      <div className={styles.backgroundGlow}></div>
      <div className={styles.container}>
        
        <div className={`glass-effect ${styles.quizCard}`}>
          
          {step === 'intro' && (
            <div className={`${styles.stepContent} animate-fade-up`}>
              <span className={styles.badge}>AI SKIN ADVISOR</span>
              <h2>Descubre tu Rutina Ideal</h2>
              <p>Responde 2 breves preguntas y nuestra IA creará una rutina de K-Beauty personalizada para revelar tu "Glass Skin".</p>
              <button className={`btn-primary ${styles.actionBtn}`} onClick={handleStart}>
                Iniciar Test
              </button>
            </div>
          )}

          {step === 'skin_type' && (
            <div className={`${styles.stepContent} animate-fade-up`}>
              <h3>1. ¿Cómo sientes tu piel al despertar?</h3>
              <div className={styles.optionsGrid}>
                <button className={styles.optionBtn} onClick={() => handleSkinType('Seca')}>
                  <span className={styles.icon}>🌵</span>
                  Seca y tirante
                </button>
                <button className={styles.optionBtn} onClick={() => handleSkinType('Grasa')}>
                  <span className={styles.icon}>✨</span>
                  Brillante y oleosa
                </button>
                <button className={styles.optionBtn} onClick={() => handleSkinType('Mixta')}>
                  <span className={styles.icon}>🌗</span>
                  Brillo solo en la zona T
                </button>
                <button className={styles.optionBtn} onClick={() => handleSkinType('Sensible')}>
                  <span className={styles.icon}>🌸</span>
                  Enrojecida e irritada
                </button>
              </div>
            </div>
          )}

          {step === 'concern' && (
            <div className={`${styles.stepContent} animate-fade-up`}>
              <h3>2. ¿Cuál es tu principal objetivo?</h3>
              <div className={styles.optionsGrid}>
                <button className={styles.optionBtn} onClick={() => handleConcern('Hidratacion')}>
                  <span className={styles.icon}>💧</span>
                  Hidratación Profunda
                </button>
                <button className={styles.optionBtn} onClick={() => handleConcern('Anti-edad')}>
                  <span className={styles.icon}>⏳</span>
                  Prevenir arrugas
                </button>
                <button className={styles.optionBtn} onClick={() => handleConcern('Luminosidad')}>
                  <span className={styles.icon}>🌟</span>
                  Piel opaca / Manchas
                </button>
              </div>
            </div>
          )}

          {step === 'analyzing' && (
            <div className={`${styles.stepContent} ${styles.analyzingContent} animate-fade-up`}>
              <div className={styles.scanner}></div>
              <h3>Analizando tu piel...</h3>
              <p>Generando la rutina K-Beauty perfecta para piel {skinType.toLowerCase()} buscando {concern.toLowerCase()}.</p>
            </div>
          )}

          {step === 'results' && (
            <div className={`${styles.stepContent} animate-fade-up`}>
              <span className={styles.badgeSuccess}>¡TU RUTINA ESTÁ LISTA!</span>
              <h2>Tu Rutina Glass Skin</h2>
              
              <div className={styles.resultMatch}>
                {concern === 'Anti-edad' || skinType === 'Seca' ? (
                  <div className={styles.recommendedProduct}>
                    <img src="/skincare_category.png" alt="Snail Repairing Cream" />
                    <div>
                      <h4>JIGOTT Snail Repairing Cream</h4>
                      <p>Altamente hidratante y regeneradora. Perfecta para piel {skinType.toLowerCase()}.</p>
                      <Link href="/products" className={`btn-primary ${styles.buyBtn}`}>Ver Producto</Link>
                    </div>
                  </div>
                ) : (
                  <div className={styles.recommendedProduct}>
                    <img src="/skincare_category.png" alt="Collagen Water Bomb" />
                    <div>
                      <h4>JIGOTT Collagen Water Bomb Cream</h4>
                      <p>Textura ligera de rápida absorción que aporta el agua exacta que necesitas.</p>
                      <Link href="/products" className={`btn-primary ${styles.buyBtn}`}>Ver Producto</Link>
                    </div>
                  </div>
                )}
              </div>

              <button className={styles.restartBtn} onClick={resetQuiz}>
                Volver a hacer el test
              </button>
            </div>
          )}

        </div>
      </div>
    </section>
  );
};
