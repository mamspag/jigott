"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
  BarChart3, 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  DollarSign, 
  Calendar,
  Share2
} from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard-stats')
      .then(res => setStats(res.data))
      .catch(err => console.error('Error fetching analytics stats:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return <div style={{ padding: '3rem', color: '#64748b', textAlign: 'center' }}>Procesando reportes y gráficas contables...</div>;
  }

  const { totalSales, totalOrders, conversionRate, salesChart } = stats;

  // Calculate Average Order Value (AOV)
  const aov = totalOrders > 0 ? totalSales / totalOrders : 0;

  // Mocked advanced analytics data
  const bestSellers = [
    { name: 'Aloe Vera Gel', sales: 42, color: '#10b981' },
    { name: 'Collagen Cream', sales: 28, color: '#6366f1' },
    { name: 'Vitamin Ampoule', sales: 25, color: '#f59e0b' },
    { name: 'Snail Moisture', sales: 19, color: '#06b6d4' }
  ];

  const trafficSources = [
    { source: 'Buscadores (Google)', percentage: 45, color: '#3b82f6' },
    { source: 'Directo (Tienda)', percentage: 30, color: '#10b981' },
    { source: 'Redes Sociales', percentage: 18, color: '#8b5cf6' },
    { source: 'Boletín de Correo', percentage: 7, color: '#f59e0b' }
  ];

  // Retention rate donut math
  const retentionRate = 32; // 32% returning customers
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (retentionRate / 100) * circumference;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Informes y Estadísticas</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Analiza la rentabilidad general, rendimiento de productos y el comportamiento de tus clientes.</p>
      </div>

      {/* Primary KPI Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        
        {/* Gross Revenue */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>VENTAS BRUTAS</span>
            <DollarSign size={14} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: '0.4rem 0' }}>
            ${totalSales.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 500 }}>↑ 8.4% este mes</span>
        </div>

        {/* Total Orders */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>TICKET PROMEDIO (AOV)</span>
            <TrendingUp size={14} color="#6366f1" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: '0.4rem 0' }}>
            ${aov.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#6366f1', fontWeight: 500 }}>Venta promedio por pedido</span>
        </div>

        {/* Total Orders */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>PEDIDOS TOTALES</span>
            <ShoppingBag size={14} color="#06b6d4" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: '0.4rem 0' }}>
            {totalOrders}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Pedidos registrados en total</span>
        </div>

        {/* Conversion Rate */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>CONVERSIÓN DE CHECKOUT</span>
            <Users size={14} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: '0.4rem 0' }}>
            {conversionRate}%
          </div>
          <span style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 500 }}>Eficiencia de cierre de compra</span>
        </div>

      </div>

      {/* Main Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', flexWrap: 'wrap' }}>
        
        {/* Chart 1: Best Sellers Bar Chart */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.5rem' }}>Productos Más Vendidos (Volumen)</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            {bestSellers.map((item, index) => {
              const maxSales = Math.max(...bestSellers.map(s => s.sales));
              const percentage = (item.sales / maxSales) * 100;
              
              return (
                <div key={index}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem', fontWeight: 500 }}>
                    <span style={{ color: '#334155' }}>{item.name}</span>
                    <span style={{ color: '#0f172a', fontWeight: 600 }}>{item.sales} unidades</span>
                  </div>
                  {/* Bar container */}
                  <div style={{ width: '100%', height: '12px', backgroundColor: '#f1f5f9', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${percentage}%`, 
                      height: '100%', 
                      backgroundColor: item.color, 
                      borderRadius: '10px',
                      transition: 'width 0.5s ease-out'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Customer Retention Donut Chart */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Tasa de Retención de Clientes</h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flex: 1, justifyContent: 'center' }}>
            {/* SVG Donut */}
            <div style={{ position: 'relative', width: '100px', height: '100px' }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="none" 
                  stroke="#6366f1" 
                  strokeWidth="8" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={strokeDashoffset} 
                  strokeLinecap="round" 
                  transform="rotate(-90 50 50)" 
                />
              </svg>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{retentionRate}%</span>
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.95rem' }}>Clientes Recurrentes</div>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem', lineHeight: 1.4 }}>
                Un <strong>{retentionRate}%</strong> de tus compradores han realizado más de un pedido en tu tienda. Esto indica una alta fidelidad a la marca de belleza coreana JIGOTT.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Traffic sources card */}
      <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.5rem' }}>Origen del Tráfico de Visitas</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          {trafficSources.map((item, index) => (
            <div 
              key={index}
              style={{
                border: '1px solid #f1f5f9',
                padding: '1rem',
                borderRadius: '8px',
                backgroundColor: '#fafafa',
                borderLeft: `4px solid ${item.color}`
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>{item.source}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                {item.percentage}%
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
