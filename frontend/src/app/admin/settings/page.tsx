"use client";

import React, { useState } from 'react';
import { 
  CreditCard, 
  Truck, 
  Users, 
  Globe, 
  Check, 
  PlusCircle, 
  ShieldAlert, 
  ToggleLeft, 
  ToggleRight,
  Trash2
} from 'lucide-react';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('gateways'); // gateways, shipping, rbac, localization

  // Gateways settings
  const [stripeSandbox, setStripeSandbox] = useState(true);
  const [paypalSandbox, setPaypalSandbox] = useState(true);
  const [mpSandbox, setMpSandbox] = useState(true);

  // Shipping zones settings
  const [shippingRates, setShippingRates] = useState([
    { id: 1, name: 'Envío Estándar Nacional', min: 0, max: 1000, price: 99 },
    { id: 2, name: 'Envío Gratis Nacional', min: 1000, max: 99999, price: 0 },
    { id: 3, name: 'Envío Express Couriers', min: 0, max: 99999, price: 199 }
  ]);
  const [newRateName, setNewRateName] = useState('');
  const [newRateMin, setNewRateMin] = useState('');
  const [newRateMax, setNewRateMax] = useState('');
  const [newRatePrice, setNewRatePrice] = useState('');

  // RBAC staff settings
  const [staff, setStaff] = useState([
    { id: 1, name: 'Mamspag JIGOTT', email: 'admin@jigott.com', role: 'Administrador' },
    { id: 2, name: 'Carlos Almacén', email: 'logistica@jigott.com', role: 'Almacén' },
    { id: 3, name: 'Ana Marketing', email: 'marketing@jigott.com', role: 'Marketing' }
  ]);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Almacén');

  // Localization settings
  const [timezone, setTimezone] = useState('America/Mexico_City');
  const [weightUnit, setWeightUnit] = useState('kg');
  const [currency, setCurrency] = useState('MXN');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Configuraciones guardadas con éxito en el servidor.');
  };

  const handleAddRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRateName || newRatePrice === '') return;
    setShippingRates(prev => [...prev, {
      id: Date.now(),
      name: newRateName,
      min: parseFloat(newRateMin) || 0,
      max: parseFloat(newRateMax) || 99999,
      price: parseFloat(newRatePrice)
    }]);
    setNewRateName('');
    setNewRateMin('');
    setNewRateMax('');
    setNewRatePrice('');
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName || !newStaffEmail) return;
    setStaff(prev => [...prev, {
      id: Date.now(),
      name: newStaffName,
      email: newStaffEmail,
      role: newStaffRole
    }]);
    setNewStaffName('');
    setNewStaffEmail('');
    setNewStaffRole('Almacén');
  };

  const handleDeleteRate = (id: number) => {
    setShippingRates(prev => prev.filter(r => r.id !== id));
  };

  const handleDeleteStaff = (id: number) => {
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 600, color: '#0f172a' }}>Configuración</h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Administra los parámetros de tu negocio, pasarelas de pago, tarifas de envío y permisos del staff.</p>
      </div>

      {/* Main Settings Box */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '220px 1fr',
        background: 'white',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        minHeight: '450px',
        overflow: 'hidden'
      }}>
        
        {/* Navigation Tabs List */}
        <aside style={{
          borderRight: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          padding: '1rem 0',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {[
            { id: 'gateways', label: 'Pasarelas de Pago', icon: <CreditCard size={16} /> },
            { id: 'shipping', label: 'Envíos y Entregas', icon: <Truck size={16} /> },
            { id: 'rbac', label: 'Personal (RBAC)', icon: <Users size={16} /> },
            { id: 'localization', label: 'Localización', icon: <Globe size={16} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.25rem',
                border: 'none',
                backgroundColor: activeTab === tab.id ? '#e2e8f0' : 'transparent',
                color: activeTab === tab.id ? '#0f172a' : '#475569',
                fontWeight: activeTab === tab.id ? 600 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer',
                textAlign: 'left',
                borderLeft: activeTab === tab.id ? '3px solid #0f172a' : '3px solid transparent'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Configurations Form Container */}
        <main style={{ padding: '2rem' }}>
          
          {/* TAB 1: Payment Gateways */}
          {activeTab === 'gateways' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Proveedores de Pago</h2>
                <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>Activa y configura las pasarelas de pago disponibles para tus clientes en el checkout.</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                {/* Stripe Config */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>Stripe (Tarjetas de Crédito/Débito)</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Estado actual: {stripeSandbox ? 'Entorno de Pruebas (Sandbox)' : 'Producción (En vivo)'}
                    </div>
                  </div>
                  <button 
                    onClick={() => setStripeSandbox(!stripeSandbox)}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex' }}
                  >
                    {stripeSandbox ? (
                      <ToggleLeft size={36} color="#94a3b8" />
                    ) : (
                      <ToggleRight size={36} color="#10b981" />
                    )}
                  </button>
                </div>

                {/* PayPal Config */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>PayPal Checkout</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Estado actual: {paypalSandbox ? 'Entorno de Pruebas (Sandbox)' : 'Producción (En vivo)'}
                    </div>
                  </div>
                  <button 
                    onClick={() => setPaypalSandbox(!paypalSandbox)}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex' }}
                  >
                    {paypalSandbox ? (
                      <ToggleLeft size={36} color="#94a3b8" />
                    ) : (
                      <ToggleRight size={36} color="#10b981" />
                    )}
                  </button>
                </div>

                {/* Mercado Pago Config */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#0f172a' }}>Mercado Pago</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Estado actual: {mpSandbox ? 'Entorno de Pruebas (Sandbox)' : 'Producción (En vivo)'}
                    </div>
                  </div>
                  <button 
                    onClick={() => setMpSandbox(!mpSandbox)}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex' }}
                  >
                    {mpSandbox ? (
                      <ToggleLeft size={36} color="#94a3b8" />
                    ) : (
                      <ToggleRight size={36} color="#10b981" />
                    )}
                  </button>
                </div>

              </div>

              <button 
                onClick={handleSaveSettings}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: '#0f172a',
                  color: 'white',
                  border: 'none',
                  padding: '0.6rem 1.5rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  marginTop: '1rem'
                }}
              >
                <Check size={16} /> Guardar Cambios de Pasarela
              </button>
            </div>
          )}

          {/* TAB 2: Shipping & Delivery Settings */}
          {activeTab === 'shipping' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Envíos y Tarifas</h2>
                <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>Configura tarifas fijas de envío basadas en el monto total de compra del carrito del cliente.</p>
              </div>

              {/* Shipping Rates Table */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                  <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <tr>
                      <th style={{ padding: '0.75rem 1rem' }}>Nombre de Tarifa</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Rango de Compra</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Costo de Envío</th>
                      <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shippingRates.map(rate => (
                      <tr key={rate.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>{rate.name}</td>
                        <td style={{ padding: '0.75rem 1rem', color: '#64748b' }}>
                          ${rate.min.toFixed(0)} - ${rate.max >= 99999 ? 'Sin límite' : rate.max.toFixed(0)}
                        </td>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>
                          {rate.price === 0 ? 'Gratis' : `$${rate.price.toFixed(2)}`}
                        </td>
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                          <button 
                            type="button"
                            onClick={() => handleDeleteRate(rate.id)}
                            style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add shipping rate form */}
              <div style={{ backgroundColor: '#fafafa', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.75rem' }}>
                  + Agregar nueva tarifa de envío
                </div>
                <form onSubmit={handleAddRate} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '0.75rem', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7rem', color: '#475569', marginBottom: '0.25rem' }}>Nombre</label>
                    <input 
                      type="text" 
                      placeholder="Ej. Envío Express"
                      value={newRateName}
                      onChange={(e) => setNewRateName(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7rem', color: '#475569', marginBottom: '0.25rem' }}>Mínimo ($)</label>
                    <input 
                      type="number" 
                      placeholder="0"
                      value={newRateMin}
                      onChange={(e) => setNewRateMin(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7rem', color: '#475569', marginBottom: '0.25rem' }}>Máximo ($)</label>
                    <input 
                      type="number" 
                      placeholder="9999"
                      value={newRateMax}
                      onChange={(e) => setNewRateMax(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7rem', color: '#475569', marginBottom: '0.25rem' }}>Tarifa ($)</label>
                    <input 
                      type="number" 
                      placeholder="99.00"
                      value={newRatePrice}
                      onChange={(e) => setNewRatePrice(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }}
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    style={{
                      backgroundColor: '#0f172a',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '30px'
                    }}
                  >
                    Agregar
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: Staff Members (RBAC) */}
          {activeTab === 'rbac' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Gestión de Accesos (RBAC)</h2>
                <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                  Define los roles de tus empleados. El de Almacén sólo accede a Pedidos, Marketing a Descuentos y Productos, y el Administrador tiene acceso total.
                </p>
              </div>

              {/* Staff table */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                  <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <tr>
                      <th style={{ padding: '0.75rem 1rem' }}>Empleado</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Correo Electrónico</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Rol Asignado</th>
                      <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Quitar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map(member => (
                      <tr key={member.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>{member.name}</td>
                        <td style={{ padding: '0.75rem 1rem', color: '#64748b' }}>{member.email}</td>
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '0.15rem 0.4rem',
                            borderRadius: '4px',
                            backgroundColor: member.role === 'Administrador' ? '#fee2e2' : (member.role === 'Almacén' ? '#e0f2fe' : '#f3e8ff'),
                            color: member.role === 'Administrador' ? '#991b1b' : (member.role === 'Almacén' ? '#0369a1' : '#6b21a8')
                          }}>
                            {member.role}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                          {member.email !== 'admin@jigott.com' ? (
                            <button 
                              type="button"
                              onClick={() => handleDeleteStaff(member.id)}
                              style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          ) : (
                            <ShieldAlert size={14} color="#94a3b8" style={{ display: 'inline-block' }} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add staff form */}
              <div style={{ backgroundColor: '#fafafa', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.75rem' }}>
                  + Registrar nuevo miembro del staff
                </div>
                <form onSubmit={handleAddStaff} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1fr', gap: '0.75rem', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7er', color: '#475569', marginBottom: '0.25rem' }}>Nombre</label>
                    <input 
                      type="text" 
                      placeholder="Ej. Sofía López"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7rem', color: '#475569', marginBottom: '0.25rem' }}>Email</label>
                    <input 
                      type="email" 
                      placeholder="Ej. sofia@jigott.com"
                      value={newStaffEmail}
                      onChange={(e) => setNewStaffEmail(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.7rem', color: '#475569', marginBottom: '0.25rem' }}>Rol</label>
                    <select 
                      value={newStaffRole}
                      onChange={(e) => setNewStaffRole(e.target.value)}
                      style={{ width: '100%', padding: '0.4rem', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: 'white' }}
                    >
                      <option value="Almacén">Almacén (Pedidos)</option>
                      <option value="Marketing">Marketing (Catálogo y Ofertas)</option>
                      <option value="Administrador">Administrador (Total)</option>
                    </select>
                  </div>
                  <button 
                    type="submit"
                    style={{
                      backgroundColor: '#0f172a',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '30px'
                    }}
                  >
                    Añadir
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: Localization */}
          {activeTab === 'localization' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Localización y Moneda</h2>
                <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>Configura el huso horario predeterminado, la moneda base de cobro y la unidad de medida para el cálculo de fletes.</p>
              </div>

              <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '400px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Moneda Principal de la Tienda</label>
                  <select 
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white', fontSize: '0.85rem' }}
                  >
                    <option value="MXN">MXN ($) - Peso Mexicano</option>
                    <option value="USD">USD ($) - Dólar Estadounidense</option>
                    <option value="EUR">EUR (€) - Euro</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Unidad de Medida de Peso</label>
                  <select 
                    value={weightUnit}
                    onChange={(e) => setWeightUnit(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white', fontSize: '0.85rem' }}
                  >
                    <option value="kg">Kilogramos (kg)</option>
                    <option value="lb">Libras (lb)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, color: '#475569', marginBottom: '0.4rem' }}>Zona Horaria del Servidor</label>
                  <select 
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', backgroundColor: 'white', fontSize: '0.85rem' }}
                  >
                    <option value="America/Mexico_City">America/Mexico_City (GMT-6)</option>
                    <option value="America/Bogota">America/Bogota (GMT-5)</option>
                    <option value="America/New_York">America/New_York (GMT-5)</option>
                    <option value="Europe/Madrid">Europe/Madrid (GMT+1)</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  style={{
                    backgroundColor: '#0f172a',
                    color: 'white',
                    border: 'none',
                    padding: '0.6rem 1.5rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    marginTop: '1rem',
                    alignSelf: 'flex-start'
                  }}
                >
                  <Check size={16} /> Guardar Ajustes de Localización
                </button>
              </form>
            </div>
          )}

        </main>

      </div>

    </div>
  );
}
