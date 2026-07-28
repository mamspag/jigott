"use client";

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '../../store/authStore';
import { 
  Home, 
  ShoppingCart, 
  Tag, 
  Users, 
  Percent, 
  DollarSign, 
  BarChart3, 
  Settings, 
  ChevronDown, 
  ChevronRight,
  LogOut,
  User as UserIcon
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, token, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !token) {
      router.push('/login');
    }
  }, [mounted, token, router]);

  // Keep orders submenu open if we are on an orders path
  useEffect(() => {
    if (pathname && pathname.startsWith('/admin/orders')) {
      setOrdersOpen(true);
    }
  }, [pathname]);

  if (!mounted || !token) return null;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname?.startsWith(href);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Sidebar Navigation */}
      <aside style={{ 
        width: '260px', 
        background: '#0f172a', 
        color: '#f8fafc', 
        display: 'flex', 
        flexDirection: 'column',
        borderRight: '1px solid #1e293b',
        position: 'sticky',
        top: 0,
        height: '100vh',
        boxSizing: 'border-box'
      }}>
        {/* Brand Header */}
        <div style={{ 
          padding: '1.5rem', 
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1rem',
            color: '#ffffff'
          }}>J</div>
          <div>
            <h1 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0, color: '#f8fafc' }}>JIGOTT Admin</h1>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Panel de Control</span>
          </div>
        </div>

        {/* Scrollable Navigation Area */}
        <nav style={{ 
          flex: 1, 
          padding: '1.5rem 1rem', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '0.25rem',
          overflowY: 'auto'
        }}>
          {/* Dashboard Link */}
          <Link href="/admin" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin') && pathname === '/admin' ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin') && pathname === '/admin' ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <Home size={18} />
            <span>Inicio</span>
          </Link>

          {/* Orders Collapsible Submenu */}
          <div>
            <button 
              onClick={() => setOrdersOpen(!ordersOpen)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                borderRadius: '6px',
                color: pathname?.startsWith('/admin/orders') ? '#ffffff' : '#94a3b8',
                backgroundColor: pathname?.startsWith('/admin/orders') && !ordersOpen ? '#1e293b' : 'transparent',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: 500,
                transition: 'all 0.2s',
                boxSizing: 'border-box',
                textAlign: 'left'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <ShoppingCart size={18} />
                <span>Pedidos</span>
              </div>
              {ordersOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            
            {ordersOpen && (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '0.15rem', 
                paddingLeft: '2.25rem',
                marginTop: '0.25rem',
                marginBottom: '0.5rem'
              }}>
                <Link href="/admin/orders" style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '4px',
                  color: pathname === '/admin/orders' ? '#ffffff' : '#64748b',
                  backgroundColor: pathname === '/admin/orders' ? '#1e293b' : 'transparent',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}>
                  Todos los pedidos
                </Link>
                <Link href="/admin/orders/drafts" style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '4px',
                  color: pathname === '/admin/orders/drafts' ? '#ffffff' : '#64748b',
                  backgroundColor: pathname === '/admin/orders/drafts' ? '#1e293b' : 'transparent',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}>
                  Borradores
                </Link>
                <Link href="/admin/orders/shipping-labels" style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '4px',
                  color: pathname === '/admin/orders/shipping-labels' ? '#ffffff' : '#64748b',
                  backgroundColor: pathname === '/admin/orders/shipping-labels' ? '#1e293b' : 'transparent',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}>
                  Guías de Envío
                </Link>
                <Link href="/admin/orders/abandoned" style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '4px',
                  color: pathname === '/admin/orders/abandoned' ? '#ffffff' : '#64748b',
                  backgroundColor: pathname === '/admin/orders/abandoned' ? '#1e293b' : 'transparent',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}>
                  Pedidos abandonados
                </Link>
              </div>
            )}
          </div>

          {/* Products Link */}
          <Link href="/admin/products" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin/products') ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin/products') ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <Tag size={18} />
            <span>Productos</span>
          </Link>

          {/* Customers Link */}
          <Link href="/admin/customers" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin/customers') ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin/customers') ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <Users size={18} />
            <span>Clientes</span>
          </Link>

          {/* Discounts Link */}
          <Link href="/admin/discounts" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin/discounts') ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin/discounts') ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <Percent size={18} />
            <span>Descuentos</span>
          </Link>

          {/* Finances Link */}
          <Link href="/admin/finances" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin/finances') ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin/finances') ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <DollarSign size={18} />
            <span>Finanzas</span>
          </Link>

          {/* Reports Link */}
          <Link href="/admin/analytics" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin/analytics') ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin/analytics') ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <BarChart3 size={18} />
            <span>Informes</span>
          </Link>

          {/* Settings Link */}
          <Link href="/admin/settings" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            color: isActive('/admin/settings') ? '#ffffff' : '#94a3b8',
            backgroundColor: isActive('/admin/settings') ? '#1e293b' : 'transparent',
            textDecoration: 'none',
            fontSize: '0.9rem',
            fontWeight: 500,
            transition: 'all 0.2s'
          }}>
            <Settings size={18} />
            <span>Configuración</span>
          </Link>
        </nav>

        {/* User Footer Profile */}
        <div style={{
          padding: '1rem',
          borderTop: '1px solid #1e293b',
          backgroundColor: '#020617',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: '#1e293b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <UserIcon size={16} color="#94a3b8" />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user?.fullName || 'Staff Member'}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#64748b', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user?.email || 'admin@jigott.com'}
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            title="Cerrar sesión"
            style={{
              background: 'none',
              border: 'none',
              color: '#ef4444',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.5rem',
              borderRadius: '6px',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
            onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <LogOut size={16} />
          </button>
        </div>

      </aside>

      {/* Main Content Area */}
      <main style={{ 
        flex: 1, 
        padding: '2.5rem', 
        background: '#f8fafc', 
        overflowY: 'auto', 
        height: '100vh',
        boxSizing: 'border-box'
      }}>
        {children}
      </main>

    </div>
  );
}
