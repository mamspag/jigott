"use client";

import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { 
  TrendingUp, 
  ShoppingBag, 
  Percent, 
  Users, 
  AlertCircle, 
  CheckCircle,
  ArrowRight,
  PlusCircle,
  FileSpreadsheet,
  Package
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = () => {
    api.get('/admin/dashboard-stats')
      .then(res => {
        setStats(res.data);
      })
      .catch(err => {
        console.error('Error fetching dashboard stats:', err);
        setError('No se pudieron cargar las estadísticas del dashboard.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
    // Poll every 30 seconds for real-time visit mock update
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div style={{ padding: '3rem', color: '#64748b', textAlign: 'center' }}>Cargando estadísticas de la tienda...</div>;
  }

  if (error || !stats) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '8px' }}>
        ⚠️ {error || 'Error al procesar la información.'}
      </div>
    );
  }

  const { totalSales, totalOrders, conversionRate, activeVisits, tasks, salesChart } = stats;

  // SVG Chart Dimensions & Computations
  const chartWidth = 550;
  const chartHeight = 220;
  const padding = 40;
  const maxVal = Math.max(...salesChart.map((d: any) => d.ventas), 500);

  const points = salesChart.map((d: any, index: number) => {
    const x = padding + (index * (chartWidth - padding * 2)) / (salesChart.length - 1);
    const y = chartHeight - padding - (d.ventas * (chartHeight - padding * 2)) / maxVal;
    return { x, y, data: d };
  });

  const linePath = points.map((p: any, i: number) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z` 
    : '';

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Inicio</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Resumen del estado y ventas de JIGOTT en tiempo real.</p>
        </div>
        <div style={{ 
          fontSize: '0.85rem', 
          color: '#0284c7', 
          backgroundColor: '#e0f2fe', 
          padding: '0.5rem 1rem', 
          borderRadius: '20px', 
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#0284c7',
            display: 'inline-block',
            animation: 'pulse 1.5s infinite'
          }} />
          {activeVisits} visitas activas
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        
        {/* Total Sales */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', fontWeight: 500 }}>
            <span>VENTAS TOTALES</span>
            <TrendingUp size={16} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: '0.5rem 0' }}>
            ${totalSales.toFixed(2)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 500 }}>
            ↑ 12.3% comparado con la semana anterior
          </div>
        </div>

        {/* Total Orders */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', fontWeight: 500 }}>
            <span>PEDIDOS</span>
            <ShoppingBag size={16} color="#6366f1" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: '0.5rem 0' }}>
            {totalOrders}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>
            Pedidos completados y en proceso
          </div>
        </div>

        {/* Conversion Rate */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', fontWeight: 500 }}>
            <span>TASA DE CONVERSIÓN</span>
            <Percent size={16} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: '0.5rem 0' }}>
            {conversionRate}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 500 }}>
            Ventas vs checkouts iniciados
          </div>
        </div>

        {/* Active Visits */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.85rem', fontWeight: 500 }}>
            <span>SESIONES EN TIEMPO REAL</span>
            <Users size={16} color="#06b6d4" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#0f172a', margin: '0.5rem 0' }}>
            {activeVisits}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#06b6d4', fontWeight: 500 }}>
            Usuarios navegando en tu tienda ahora
          </div>
        </div>

      </div>

      {/* Main Double Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '2rem' }}>
        
        {/* Left Column (Charts and Tasks) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Sales chart card */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.5rem' }}>Historial de Ventas (Últimos 7 días)</h2>
            
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ overflow: 'visible' }}>
                <defs>
                  <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Y-axis helper lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                  const y = padding + ratio * (chartHeight - padding * 2);
                  const val = (maxVal * (1 - ratio)).toFixed(0);
                  return (
                    <g key={i}>
                      <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                      <text x={padding - 8} y={y + 4} fill="#94a3b8" fontSize="10" textAnchor="end">${val}</text>
                    </g>
                  );
                })}

                {/* Area path */}
                {areaPath && <path d={areaPath} fill="url(#chart-grad)" />}

                {/* Line path */}
                {linePath && <path d={linePath} fill="none" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />}

                {/* Dots and Labels */}
                {points.map((p: any, i: number) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r="4.5" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
                    {/* Hover text boxes */}
                    <text x={p.x} y={p.y - 12} fill="#0f172a" fontSize="9" fontWeight="600" textAnchor="middle">
                      ${p.data.ventas.toFixed(0)}
                    </text>
                    {/* X-axis labels */}
                    <text x={p.x} y={chartHeight - padding + 18} fill="#94a3b8" fontSize="10.5" textAnchor="middle">
                      {p.data.name}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Pending Tasks Checklist */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Tareas Pendientes</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Task 1: Orders to Pack */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                backgroundColor: tasks.pendingOrders > 0 ? '#fffbeb' : '#f0fdf4',
                border: tasks.pendingOrders > 0 ? '1px solid #fde68a' : '1px solid #bbf7d0',
                borderRadius: '6px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {tasks.pendingOrders > 0 ? (
                    <AlertCircle size={20} color="#d97706" />
                  ) : (
                    <CheckCircle size={20} color="#16a34a" />
                  )}
                  <div>
                    <div style={{ fontWeight: 600, color: tasks.pendingOrders > 0 ? '#92400e' : '#166534', fontSize: '0.9rem' }}>
                      {tasks.pendingOrders > 0 ? `Tienes ${tasks.pendingOrders} pedidos listos para preparar` : 'Todos los pedidos están preparados'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: tasks.pendingOrders > 0 ? '#b45309' : '#14532d', marginTop: '0.15rem' }}>
                      {tasks.pendingOrders > 0 ? 'Por favor empaqueta los productos y genera las guías de envío.' : '¡Buen trabajo! No hay entregas retrasadas.'}
                    </div>
                  </div>
                </div>
                {tasks.pendingOrders > 0 && (
                  <Link href="/admin/orders">
                    <button style={{
                      backgroundColor: '#d97706',
                      color: 'white',
                      border: 'none',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      Preparar <ArrowRight size={14} />
                    </button>
                  </Link>
                )}
              </div>

              {/* Task 2: Out of Stock */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                backgroundColor: tasks.outOfStock > 0 ? '#fef2f2' : '#f0fdf4',
                border: tasks.outOfStock > 0 ? '1px solid #fecaca' : '1px solid #bbf7d0',
                borderRadius: '6px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {tasks.outOfStock > 0 ? (
                    <AlertCircle size={20} color="#dc2626" />
                  ) : (
                    <CheckCircle size={20} color="#16a34a" />
                  )}
                  <div>
                    <div style={{ fontWeight: 600, color: tasks.outOfStock > 0 ? '#991b1b' : '#166534', fontSize: '0.9rem' }}>
                      {tasks.outOfStock > 0 ? `Tienes ${tasks.outOfStock} variantes sin existencias (stock 0)` : 'Inventario en niveles óptimos'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: tasks.outOfStock > 0 ? '#b91c1c' : '#14532d', marginTop: '0.15rem' }}>
                      {tasks.outOfStock > 0 ? 'Los clientes no podrán comprar estas variantes hasta que resurta stock.' : 'No tienes variantes agotadas actualmente.'}
                    </div>
                  </div>
                </div>
                {tasks.outOfStock > 0 && (
                  <Link href="/admin/products">
                    <button style={{
                      backgroundColor: '#dc2626',
                      color: 'white',
                      border: 'none',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      Revisar <ArrowRight size={14} />
                    </button>
                  </Link>
                )}
              </div>

              {/* Task 3: Abandoned Checkouts */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                backgroundColor: tasks.unrecoveredCheckouts > 0 ? '#eff6ff' : '#f0fdf4',
                border: tasks.unrecoveredCheckouts > 0 ? '1px solid #bfdbfe' : '1px solid #bbf7d0',
                borderRadius: '6px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {tasks.unrecoveredCheckouts > 0 ? (
                    <AlertCircle size={20} color="#2563eb" />
                  ) : (
                    <CheckCircle size={20} color="#16a34a" />
                  )}
                  <div>
                    <div style={{ fontWeight: 600, color: tasks.unrecoveredCheckouts > 0 ? '#1e40af' : '#166534', fontSize: '0.9rem' }}>
                      {tasks.unrecoveredCheckouts > 0 ? `Tienes ${tasks.unrecoveredCheckouts} carritos abandonados sin recuperar` : 'Todos los carritos fueron recuperados'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: tasks.unrecoveredCheckouts > 0 ? '#1d4ed8' : '#14532d', marginTop: '0.15rem' }}>
                      {tasks.unrecoveredCheckouts > 0 ? 'Envía un recordatorio de correo para incentivar la compra.' : 'No tienes prospectos abandonados acumulados.'}
                    </div>
                  </div>
                </div>
                {tasks.unrecoveredCheckouts > 0 && (
                  <Link href="/admin/orders/abandoned">
                    <button style={{
                      backgroundColor: '#2563eb',
                      color: 'white',
                      border: 'none',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      Recuperar <ArrowRight size={14} />
                    </button>
                  </Link>
                )}
              </div>

            </div>
          </div>

        </div>

        {/* Right Column (Quick Actions) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Quick operations card */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1.2rem' }}>Acciones Rápidas</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              
              <Link href="/admin/products/new" style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #f1f5f9',
                  backgroundColor: '#fafafa',
                  color: '#1e293b',
                  transition: 'background-color 0.2s',
                  cursor: 'pointer'
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                >
                  <PlusCircle size={20} color="#0284c7" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Agregar nuevo producto</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>Sube catálogo con variantes y galería multimedia</div>
                  </div>
                </div>
              </Link>

              <Link href="/admin/orders/drafts" style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #f1f5f9',
                  backgroundColor: '#fafafa',
                  color: '#1e293b',
                  transition: 'background-color 0.2s',
                  cursor: 'pointer'
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                >
                  <FileSpreadsheet size={20} color="#4f46e5" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Crear pedido borrador</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>Registra una venta telefónica o de WhatsApp manual</div>
                  </div>
                </div>
              </Link>

              <Link href="/admin/orders/shipping-labels" style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #f1f5f9',
                  backgroundColor: '#fafafa',
                  color: '#1e293b',
                  transition: 'background-color 0.2s',
                  cursor: 'pointer'
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = '#fafafa'}
                >
                  <Package size={20} color="#0891b2" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Generar guías de envío</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>Compra etiquetas e imprime guías de rastreo</div>
                  </div>
                </div>
              </Link>

            </div>
          </div>

          {/* Quick tip card */}
          <div style={{ 
            background: 'linear-gradient(135deg, #1e293b, #0f172a)', 
            borderRadius: '8px', 
            padding: '1.5rem', 
            color: 'white',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#38bdf8', marginBottom: '0.75rem' }}>Tip Contable</h3>
            <p style={{ fontSize: '0.8rem', lineHeight: 1.5, color: '#94a3b8' }}>
              Recuerda registrar tus costos operativos de software o inventario en el módulo de **Finanzas** para obtener un margen de rentabilidad neto real restando comisiones.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
