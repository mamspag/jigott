"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
  Search, 
  User, 
  Mail, 
  MapPin, 
  Tag as TagIcon, 
  FileText,
  DollarSign,
  ShoppingBag,
  Edit,
  Check
} from 'lucide-react';

export default function AdminCustomersCRMPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  // Edit states for side-drawer
  const [editTags, setEditTags] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCustomers = () => {
    setLoading(true);
    api.get(`/admin/customers?search=${searchTerm}`)
      .then(res => {
        setCustomers(res.data);
      })
      .catch(err => console.error('Error loading CRM customers:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, [searchTerm]);

  const handleSelectCustomer = (customer: any) => {
    setSelectedCustomer(customer);
    setEditTags(customer.tags || '');
    setEditNotes(customer.notes || '');
  };

  const handleSaveCRM = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    setSaving(true);

    try {
      const res = await api.put(`/admin/customers/${selectedCustomer.id}`, {
        tags: editTags.trim(),
        notes: editNotes.trim()
      });

      // Update local state list
      setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? { 
        ...c, 
        tags: res.data.tags, 
        notes: res.data.notes 
      } : c));

      setSelectedCustomer((prev: any) => ({
        ...prev,
        tags: res.data.tags,
        notes: res.data.notes
      }));

      alert('Cambios del cliente guardados con éxito.');
    } catch (err) {
      alert('Error al guardar datos del cliente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Clientes (CRM)</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Administra los perfiles de tus clientes, consulta su historial de compras y clasifícalos con etiquetas.</p>
      </div>

      {/* Search Filter Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        background: 'white',
        padding: '1rem',
        borderRadius: '8px',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, position: 'relative' }}>
          <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '10px' }} />
          <input
            type="text"
            placeholder="Buscar clientes por nombre, correo electrónico o etiqueta (ej. VIP)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.6rem 0.6rem 0.6rem 2.2rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              fontSize: '0.9rem',
              boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {/* Customers List Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
        <div style={{
          background: 'white',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>Buscando perfiles...</div>
          ) : customers.length === 0 ? (
            <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
              <p style={{ fontSize: '1rem', fontWeight: 500 }}>No hay clientes registrados en este momento.</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <tr>
                  <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Cliente</th>
                  <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Etiquetas</th>
                  <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Pedidos Realizados</th>
                  <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem' }}>Monto Gastado (LTV)</th>
                  <th style={{ padding: '1rem 1.5rem', color: '#475569', fontWeight: 600, fontSize: '0.85rem', textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => {
                  const tagsArray = customer.tags ? customer.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t !== '') : [];
                  
                  return (
                    <tr key={customer.id} style={{ borderBottom: '1px solid #e2e8f0', transition: 'background-color 0.15s' }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: '#f1f5f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <User size={18} color="#64748b" />
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#0f172a' }}>{customer.fullName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {tagsArray.length === 0 ? (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontStyle: 'italic' }}>Sin etiquetas</span>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                            {tagsArray.map((tag: string, i: number) => (
                              <span key={i} style={{
                                backgroundColor: '#f0fdf4',
                                color: '#15803d',
                                border: '1px solid #bbf7d0',
                                padding: '0.15rem 0.4rem',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: 500
                              }}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', color: '#334155', fontWeight: 500 }}>
                        {customer.ordersCount} pedido(s)
                      </td>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#0f172a' }}>
                        ${customer.totalSpent.toFixed(2)}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                        <button 
                          onClick={() => handleSelectCustomer(customer)}
                          style={{
                            border: '1px solid #cbd5e1',
                            backgroundColor: 'white',
                            padding: '0.4rem 0.8rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                          }}
                        >
                          <Edit size={12} /> Gestionar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Customer CRM Drawer Side Panel */}
      {selectedCustomer && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '450px',
          height: '100vh',
          backgroundColor: 'white',
          boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
          zIndex: 100,
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflowY: 'auto'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#0f172a' }}>Perfil de Cliente</h2>
            <button 
              onClick={() => setSelectedCustomer(null)}
              style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#64748b' }}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSaveCRM} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Header info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#e0f2fe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <User size={24} color="#0284c7" />
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', margin: 0 }}>{selectedCustomer.fullName}</h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>ID de Cliente: #{selectedCustomer.id}</span>
              </div>
            </div>

            {/* Statistics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', color: '#64748b', fontSize: '0.75rem', fontWeight: 500 }}>
                  <DollarSign size={14} /> VALOR DE POR VIDA
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                  ${selectedCustomer.totalSpent.toFixed(2)}
                </div>
              </div>
              <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', color: '#64748b', fontSize: '0.75rem', fontWeight: 500 }}>
                  <ShoppingBag size={14} /> PEDIDOS
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginTop: '0.25rem' }}>
                  {selectedCustomer.ordersCount}
                </div>
              </div>
            </div>

            {/* General Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569' }}>
                <Mail size={16} />
                <span>{selectedCustomer.email}</span>
              </div>
              {selectedCustomer.shippingAddress && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: '#475569', marginTop: '0.25rem' }}>
                  <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{selectedCustomer.shippingAddress}</span>
                </div>
              )}
            </div>

            {/* Tags editor */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                <TagIcon size={14} /> Etiquetas (separadas por comas)
              </label>
              <input 
                type="text" 
                placeholder="Ej. VIP, Mayorista, Nuevo"
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxSizing: 'border-box',
                  fontSize: '0.9rem'
                }}
              />
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginTop: '0.25rem' }}>
                Usa etiquetas para segmentar a los clientes en la búsqueda.
              </span>
            </div>

            {/* Notes editor */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                <FileText size={14} /> Notas Internas (Solo personal)
              </label>
              <textarea 
                placeholder="Escribe detalles del cliente (preferencias, acuerdos especiales, etc.)..."
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={5}
                style={{
                  width: '100%',
                  padding: '0.6rem',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxSizing: 'border-box',
                  fontSize: '0.9rem',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Save Button */}
            <button 
              type="submit"
              disabled={saving}
              style={{
                backgroundColor: '#0f172a',
                color: 'white',
                border: 'none',
                padding: '0.75rem',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: 'auto',
                opacity: saving ? 0.7 : 1
              }}
            >
              <Check size={16} /> {saving ? 'Guardando...' : 'Guardar Información'}
            </button>

          </form>
        </div>
      )}

    </div>
  );
}
