"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  Percent, 
  PlusCircle, 
  Check, 
  FileText,
  TrendingUp,
  Cpu
} from 'lucide-react';

export default function AdminFinancesPage() {
  const [financeData, setFinanceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Payout form states
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutDesc, setPayoutDesc] = useState('');
  const [loggingPayout, setLoggingPayout] = useState(false);

  // Cost form states
  const [costAmount, setCostAmount] = useState('');
  const [costDesc, setCostDesc] = useState('');
  const [loggingCost, setLoggingCost] = useState(false);

  const fetchFinanceMetrics = () => {
    setLoading(true);
    api.get('/admin/finances')
      .then(res => setFinanceData(res.data))
      .catch(err => console.error('Error fetching finances:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFinanceMetrics();
  }, []);

  const handleLogPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payoutAmount || parseFloat(payoutAmount) <= 0) return;
    setLoggingPayout(true);

    try {
      await api.post('/admin/finances/payouts', {
        amount: parseFloat(payoutAmount),
        description: payoutDesc || 'Retiro a cuenta bancaria'
      });
      setPayoutAmount('');
      setPayoutDesc('');
      fetchFinanceMetrics();
      alert('Retiro bancario registrado correctamente.');
    } catch (err) {
      alert('Error al registrar el retiro.');
    } finally {
      setLoggingPayout(false);
    }
  };

  const handleLogCost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!costAmount || parseFloat(costAmount) <= 0 || !costDesc.trim()) return;
    setLoggingCost(true);

    try {
      await api.post('/admin/finances/costs', {
        amount: parseFloat(costAmount),
        description: costDesc.trim()
      });
      setCostAmount('');
      setCostDesc('');
      fetchFinanceMetrics();
      alert('Costo operativo registrado correctamente.');
    } catch (err) {
      alert('Error al registrar el costo.');
    } finally {
      setLoggingCost(false);
    }
  };

  if (loading || !financeData) {
    return <div style={{ padding: '3rem', color: '#64748b', textAlign: 'center' }}>Cargando información contable...</div>;
  }

  const { summary, logs } = financeData;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Finanzas</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Controla la rentabilidad real de tu negocio, restando comisiones de pago, impuestos y costos fijos.</p>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        
        {/* Gross Sales */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>VENTAS BRUTAS</span>
            <DollarSign size={14} color="#64748b" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: '0.4rem 0' }}>
            ${summary.grossSales.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Ingreso total facturado</span>
        </div>

        {/* Stripe Fees */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>COMISIONES PASARELA</span>
            <ArrowDownRight size={14} color="#ef4444" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ef4444', margin: '0.4rem 0' }}>
            -${summary.gatewayFees.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#ef4444' }}>Costo estimado Stripe (3.6% + $0.3)</span>
        </div>

        {/* Taxes VAT */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>IMPUESTOS RETENIDOS</span>
            <Percent size={14} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#d97706', margin: '0.4rem 0' }}>
            ${summary.taxRetained.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#b45309' }}>IVA 16% acumulado por pagar</span>
        </div>

        {/* Software Costs */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>COSTOS OPERATIVOS</span>
            <Cpu size={14} color="#dc2626" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#dc2626', margin: '0.4rem 0' }}>
            -${summary.totalCosts.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#991b1b' }}>Software, dominios y licencias</span>
        </div>

        {/* Net Profit */}
        <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', borderRadius: '8px', padding: '1.25rem', color: 'white', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.75rem', fontWeight: 600 }}>
            <span>UTILIDAD NETA</span>
            <TrendingUp size={14} color="#10b981" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981', margin: '0.4rem 0' }}>
            ${summary.netProfit.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Margen real disponible</span>
        </div>

      </div>

      {/* Forms & Log Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
        
        {/* Left Column: Financial Logs */}
        <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Registro Contable</h2>
          
          {logs.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
              <FileText size={32} style={{ margin: '0 auto 1rem', display: 'block' }} />
              No hay movimientos de costos o retiros registrados.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {logs.map((log: any) => (
                <div 
                  key={log.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem 1rem',
                    border: '1px solid #f1f5f9',
                    borderRadius: '6px',
                    backgroundColor: '#fafafa'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        padding: '0.15rem 0.4rem',
                        borderRadius: '4px',
                        backgroundColor: log.type === 'PAYOUT' ? '#dbeafe' : '#fecaca',
                        color: log.type === 'PAYOUT' ? '#1e40af' : '#991b1b'
                      }}>
                        {log.type === 'PAYOUT' ? 'RETIRO BANCARIO' : 'COSTO OPERATIVO'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#334155', marginTop: '0.4rem', fontWeight: 500 }}>
                      {log.description}
                    </div>
                  </div>
                  <div style={{ 
                    fontWeight: 700, 
                    fontSize: '0.95rem',
                    color: log.type === 'PAYOUT' ? '#1e40af' : '#dc2626'
                  }}>
                    -${Number(log.amount).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Register Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Payout log form */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowUpRight size={18} color="#2563eb" /> Registrar Retiro a Banco (Payout)
            </h2>
            <form onSubmit={handleLogPayout} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#475569', marginBottom: '0.3rem' }}>Monto de Transferencia ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box', fontSize: '0.85rem' }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#475569', marginBottom: '0.3rem' }}>Detalle / Referencia</label>
                <input 
                  type="text" 
                  placeholder="Ej. Retiro quincenal Bancomer"
                  value={payoutDesc}
                  onChange={(e) => setPayoutDesc(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box', fontSize: '0.85rem' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={loggingPayout}
                style={{
                  width: '100%',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  border: 'none',
                  padding: '0.6rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.25rem',
                  opacity: loggingPayout ? 0.7 : 1
                }}
              >
                <PlusCircle size={14} /> Registrar Retiro
              </button>
            </form>
          </div>

          {/* Cost log form */}
          <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowDownRight size={18} color="#dc2626" /> Registrar Costo Operativo
            </h2>
            <form onSubmit={handleLogCost} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#475569', marginBottom: '0.3rem' }}>Monto de Costo ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00"
                  value={costAmount}
                  onChange={(e) => setCostAmount(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box', fontSize: '0.85rem' }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#475569', marginBottom: '0.3rem' }}>Descripción del Gasto</label>
                <input 
                  type="text" 
                  placeholder="Ej. Servidor AWS, Licencia Shopify App"
                  value={costDesc}
                  onChange={(e) => setCostDesc(e.target.value)}
                  style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box', fontSize: '0.85rem' }}
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={loggingCost}
                style={{
                  width: '100%',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  border: 'none',
                  padding: '0.6rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.25rem',
                  opacity: loggingCost ? 0.7 : 1
                }}
              >
                <PlusCircle size={14} /> Registrar Costo
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
