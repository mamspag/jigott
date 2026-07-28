"use client";
import React from 'react';
import styles from './Contact.module.css';

export default function ContactPage() {
  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.info}>
          <h1 className="animate-fade-up">Ponte en contacto</h1>
          <p className="animate-fade-up-delay">¿Tienes dudas sobre tu rutina de skincare o necesitas ayuda con tu pedido? Estamos aquí para escucharte.</p>
          
          <div className={`${styles.contactDetails} animate-fade-up-delay-2`}>
            <div>
              <strong>Email:</strong>
              <p>hola@jigott.com</p>
            </div>
            <div>
              <strong>Horario:</strong>
              <p>Lunes - Viernes: 9:00 AM - 6:00 PM</p>
            </div>
          </div>
        </div>

        <form className={`${styles.form} animate-fade-up-delay-2`}>
          <div className={styles.inputGroup}>
            <label>Nombre Completo</label>
            <input type="text" placeholder="Tu nombre" />
          </div>
          <div className={styles.inputGroup}>
            <label>Correo Electrónico</label>
            <input type="email" placeholder="tu@email.com" />
          </div>
          <div className={styles.inputGroup}>
            <label>Mensaje</label>
            <textarea rows={5} placeholder="¿En qué podemos ayudarte?"></textarea>
          </div>
          <button type="button" className={`btn-primary ${styles.submitBtn}`}>Enviar Mensaje</button>
        </form>
      </div>
    </div>
  );
}
