"use client";
import React from 'react';

export const WhatsAppButton = () => {
  const phoneNumber = "521234567890"; // Reemplaza con el número real de la tienda
  const message = "¡Hola! Estoy interesado en los productos de Jigott.";

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a 
      href={whatsappUrl} 
      target="_blank" 
      rel="noopener noreferrer"
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '20px',
        backgroundColor: '#25D366',
        color: 'white',
        borderRadius: '50%',
        width: '60px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
        zIndex: 1000,
        transition: 'transform 0.3s ease',
        textDecoration: 'none'
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      aria-label="Contact us on WhatsApp"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 448 512"
        width="35"
        height="35"
        fill="currentColor"
      >
        <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zM223.9 413.3c-33.1 0-65.5-8.9-94-25.7l-6.7-4-69.8 18.3L72 334.1l-4.4-7.1c-18.4-29.6-28.1-63.7-28.1-98.9 0-103 83.8-186.8 186.9-186.8 50 0 97 19.5 132.4 54.9 35.4 35.4 54.9 82.5 54.9 132.5 0 103.2-83.9 186.9-187 186.9zm102.6-139.5c-5.6-2.8-33.3-16.4-38.5-18.3-5.2-1.9-9-.2-12.8 5.6-3.8 5.8-14.7 18.3-18 22.1-3.3 3.8-6.6 4.2-12.2 1.4-5.6-2.8-23.7-8.8-45.2-28.1-16.7-15-28-33.5-31.3-39.2-3.3-5.6-.4-8.8 2.4-11.6 2.5-2.5 5.6-6.6 8.5-9.9 2.8-3.3 3.8-5.6 5.6-9.4 1.9-3.8.9-7.1-.5-9.9-1.4-2.8-12.8-30.9-17.5-42.3-4.6-11.1-9.3-9.6-12.8-9.8-3.3-.2-7.1-.2-10.8-.2-3.8 0-9.9 1.4-15 7.1-5.2 5.6-19.7 19.3-19.7 47s20.2 54.5 23 58.2c2.8 3.8 39.7 60.6 96 85 13.4 5.8 23.9 9.3 32.1 11.9 13.5 4.3 25.8 3.7 35.5 2.2 11-1.7 33.3-13.6 38-26.8 4.7-13.2 4.7-24.4 3.3-26.8-1.4-2.3-5.2-3.8-10.8-6.6z" />
      </svg>
    </a>
  );
};
