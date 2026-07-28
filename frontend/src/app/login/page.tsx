"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../utils/api';
import { useAuthStore } from '../../store/authStore';
import styles from './Auth.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUser } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      setUser(response.data.user, response.data.token);
      router.push('/profile');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.authCard}>
        <h1>Iniciar Sesión</h1>
        {error && <p className={styles.error}>{error}</p>}
        <form onSubmit={handleLogin} className={styles.form}>
          <div className={styles.inputGroup}>
            <label>Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Contraseña</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Cargando...' : 'Entrar'}
          </button>
        </form>
        <div className={styles.divider}>O continúa con</div>
        
        <div className={styles.socialButtons}>
          <button 
            className={`${styles.socialBtn} ${styles.googleBtn}`}
            onClick={() => alert('Simulación: Iniciando sesión con Google... (Requiere API Key de Google Cloud)')}
          >
            Google
          </button>
          <button 
            className={`${styles.socialBtn} ${styles.facebookBtn}`}
            onClick={() => alert('Simulación: Iniciando sesión con Facebook... (Requiere API Key de Meta)')}
          >
            Facebook
          </button>
        </div>

        <p className={styles.redirect}>
          ¿No tienes una cuenta? <Link href="/register">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
}
