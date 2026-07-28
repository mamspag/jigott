"use client";

import React, { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle } from 'lucide-react';

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || searchParams.get('session_id');

  return (
    <div style={{ maxWidth: '600px', margin: '100px auto', textAlign: 'center', padding: '20px' }}>
      <CheckCircle size={80} color="#10B981" style={{ marginBottom: '20px' }} />
      <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>¡Gracias por tu compra!</h1>
      <p style={{ fontSize: '1.2rem', color: '#555', marginBottom: '30px' }}>
        Tu pedido ha sido confirmado y está siendo procesado.
      </p>
      
      {orderId && (
        <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
          <p style={{ margin: 0, color: '#333' }}>Número de Orden:</p>
          <strong style={{ fontSize: '1.2rem' }}>#{orderId}</strong>
        </div>
      )}

      <button 
        onClick={() => router.push('/profile')} 
        className="btn-primary"
        style={{ padding: '15px 30px', fontSize: '1.1rem' }}
      >
        Ver mis pedidos
      </button>
      
      <button 
        onClick={() => router.push('/')} 
        style={{ display: 'block', margin: '20px auto 0', background: 'none', border: 'none', color: '#666', cursor: 'pointer', textDecoration: 'underline' }}
      >
        Volver a la tienda
      </button>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
