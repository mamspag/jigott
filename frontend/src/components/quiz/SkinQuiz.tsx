"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './SkinQuiz.module.css';
import api from '../../utils/api';

const QUESTIONS = [
  {
    id: 1,
    question: "¿Cómo sientes tu piel al mediodía?",
    options: [
      { text: "Brillante en toda la cara", icon: "✨", key: "Grasa" },
      { text: "Brillante solo en la nariz y frente", icon: "🌗", key: "Mixta" },
      { text: "Seca y tirante", icon: "🌵", key: "Seca" },
      { text: "Cómoda, sin problemas", icon: "😌", key: "Normal" }
    ]
  },
  {
    id: 2,
    question: "¿Cómo reacciona tu piel a productos nuevos o al sol?",
    options: [
      { text: "Se enrojece o irrita fácilmente", icon: "🌸", key: "Sensible" },
      { text: "Rara vez tengo problemas", icon: "🛡️", key: "Resistente" }
    ]
  },
  {
    id: 3,
    question: "¿Cuál es tu principal objetivo K-Beauty?",
    options: [
      { text: "Control de brillo y acné", icon: "🧼", key: "Acné" },
      { text: "Hidratación profunda", icon: "💧", key: "Hidratación" },
      { text: "Prevenir líneas y firmeza", icon: "⏳", key: "Anti-edad" },
      { text: "Luminosidad y unificar tono", icon: "🌟", key: "Luminosidad" }
    ]
  }
];

export const SkinQuiz = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleAnswer = (key: string) => {
    const newAnswers = [...answers, key];
    setAnswers(newAnswers);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      analyzeSkin(newAnswers);
    }
  };

  const analyzeSkin = (finalAnswers: string[]) => {
    setIsAnalyzing(true);
    
    setTimeout(async () => {
      const [type, sensitivity, goal] = finalAnswers;
      
      let skinDescription = `Piel ${type}`;
      if (sensitivity === "Sensible") {
        skinDescription += " Sensible";
      }

      try {
        const res = await api.get('/products');
        const allProducts = res.data;
        
        let products = [];
        if (goal === "Acné" || type === "Grasa") {
          products = allProducts.filter((p: any) => 
            (p.name.toLowerCase().includes('cica') || p.name.toLowerCase().includes('aloe') || p.name.toLowerCase().includes('toner') || p.name.toLowerCase().includes('tea tree'))
          ).slice(0, 2);
        } else if (goal === "Anti-edad") {
          products = allProducts.filter((p: any) => 
            (p.name.toLowerCase().includes('collagen') || p.name.toLowerCase().includes('pdrn') || p.name.toLowerCase().includes('peptide') || p.name.toLowerCase().includes('retinol'))
          ).slice(0, 2);
        } else if (goal === "Luminosidad") {
          products = allProducts.filter((p: any) => 
            (p.name.toLowerCase().includes('whitening') || p.name.toLowerCase().includes('vita') || p.name.toLowerCase().includes('hyaluronic') || p.name.toLowerCase().includes('snail'))
          ).slice(0, 2);
        } else {
          // Default / Hidratación
          products = allProducts.filter((p: any) => 
            (p.name.toLowerCase().includes('hyaluronic') || p.name.toLowerCase().includes('moisture') || p.name.toLowerCase().includes('aloe') || p.name.toLowerCase().includes('ceramide'))
          ).slice(0, 2);
        }

        // Fallback if none found, just pick 2 random products!
        if (products.length === 0 && allProducts.length > 0) {
          products = allProducts.sort(() => 0.5 - Math.random()).slice(0, 2);
        }

        // Map to expected format
        products = products.map((p: any) => ({
          name: p.name,
          desc: p.description.substring(0, 60) + '...',
          slug: p.slug
        }));

        setResult({
          title: skinDescription,
          description: `Tu enfoque principal debe ser **${goal.toLowerCase()}** usando ingredientes suaves que respeten la barrera de tu piel.`,
          products
        });
      } catch (error) {
        console.error('Failed to fetch products for quiz', error);
      } finally {
        setIsAnalyzing(false);
      }
    }, 2000);
  };

  const restart = () => {
    setCurrentStep(0);
    setAnswers([]);
    setResult(null);
  };

  return (
    <div className={styles.quizWrapper}>
      <div className={styles.decorativeBlob1}></div>
      <div className={styles.decorativeBlob2}></div>
      
      <div className={styles.quizContainer}>
        {/* Intro / Question State */}
        {!isAnalyzing && !result && (
          <div className={`${styles.card} animate-fade-up`}>
            <div className={styles.progressHeader}>
              <span>Pregunta {currentStep + 1} de {QUESTIONS.length}</span>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: `${((currentStep) / QUESTIONS.length) * 100}%` }}
                ></div>
              </div>
            </div>

            <h2 className={styles.questionTitle}>{QUESTIONS[currentStep].question}</h2>
            
            <div className={styles.optionsGrid}>
              {QUESTIONS[currentStep].options.map((opt, idx) => (
                <button 
                  key={idx} 
                  className={styles.optionBtn}
                  onClick={() => handleAnswer(opt.key)}
                >
                  <span className={styles.optionIcon}>{opt.icon}</span>
                  <span className={styles.optionText}>{opt.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Analyzing State */}
        {isAnalyzing && (
          <div className={`${styles.card} ${styles.analyzingCard} animate-fade-up`}>
            <div className={styles.spinner}></div>
            <h2>Analizando tu piel...</h2>
            <p>Nuestra IA está formulando tu rutina K-Beauty ideal.</p>
          </div>
        )}

        {/* Result State */}
        {result && !isAnalyzing && (
          <div className={`${styles.card} ${styles.resultCard} animate-fade-up`}>
            <span className={styles.badgeSuccess}>¡TU RUTINA ESTÁ LISTA!</span>
            <h1 className={styles.resultTitle}>Tu piel es: {result.title}</h1>
            <p className={styles.resultDesc}>{result.description.replace(/\*\*/g, '')}</p>
            
            <h3 className={styles.recommendationTitle}>Recomendaciones Top para ti:</h3>
            <div className={styles.productsList}>
              {result.products.map((p: any, i: number) => (
                <div key={i} className={styles.productCard}>
                  <div className={styles.productInfo}>
                    <h4>{p.name}</h4>
                    <p>{p.desc}</p>
                  </div>
                  <Link href={`/products/${p.slug}`} className={`btn-primary ${styles.buyBtn}`}>
                    Ver Detalles
                  </Link>
                </div>
              ))}
            </div>

            <div className={styles.actions}>
              <Link href="/products" className={`btn-primary ${styles.shopAllBtn}`}>
                Ver Toda la Tienda
              </Link>
              <button onClick={restart} className={styles.restartBtn}>
                Volver a hacer el test
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
