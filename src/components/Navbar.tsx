import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useVisitor } from '../context/VisitorContext';
import {
  Sun,
  Moon,
  LogOut,
  Shield,
  Map,
  QrCode,
  ShoppingBag,
  MessageSquare,
  Home as HomeIcon,
  Menu,
  X,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { codigoSessao, perfilVisitante, totalItensCarrinho } = useVisitor();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isBackofficeRoute = location.pathname.startsWith('/backoffice');

  // No backoffice desktop, o BackofficeLayout já tem a sua barra lateral completa
  if (isBackofficeRoute && user) {
    return null;
  }

  const p = location.pathname;
  const navLinks = [
    { path: '/', label: 'Início', icon: HomeIcon, exact: true },
    { path: '/percursos', label: 'Percursos', icon: Map },
    { path: '/scan', label: 'Ler QR', icon: QrCode },
    { path: '/loja', label: 'Loja', icon: ShoppingBag, badge: totalItensCarrinho },
    { path: '/apoio', label: 'Apoio', icon: MessageSquare },
  ];

  const isActive = (path: string, exact = false) => 
    exact ? p === path : p.startsWith(path);

  return (
    <>
      <header
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-color)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, textDecoration: 'none' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                backgroundColor: '#4F46E5',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.1rem',
                color: '#FFFFFF',
              }}
            >
              M
            </div>
            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '0.02em' }}>
              MUSEU VIVO
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            {navLinks.map(({ path, label, icon: Icon, badge, exact }) => (
              <Link
                key={path}
                to={path}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: isActive(path, exact) ? '#4F46E5' : 'var(--text-secondary)',
                  backgroundColor: isActive(path, exact) ? 'var(--accent-light)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
              >
                <Icon size={17} />
                <span>{label}</span>
                {badge && badge > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-6px',
                    backgroundColor: '#EF4444',
                    color: '#FFFFFF',
                    borderRadius: '10px',
                    width: '16px',
                    height: '16px',
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {badge}
                  </span>
                )}
              </Link>
            ))}
            {user && (
              <Link
                to="/backoffice"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  backgroundColor: '#4F46E5',
                  textDecoration: 'none',
                }}
              >
                <Shield size={14} />
                <span>Painel</span>
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            {/* Visitor session badge - only on mobile/tablet */}
            {!user && codigoSessao && (
              <Link
                to="/percursos"
                className="visitor-badge"
                style={{
                  display: 'none',
                  alignItems: 'center',
                  gap: '0.35rem',
                  backgroundColor: 'var(--accent-light)',
                  border: '1px solid var(--accent-badge)',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '20px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: '#4F46E5',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#10B981', flexShrink: 0 }} />
                <span>{perfilVisitante?.nome || `Visitante`}</span>
              </Link>
            )}

            <button
              onClick={toggleTheme}
              title={`Tema ${theme === 'light' ? 'escuro' : 'claro'}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-input)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                flexShrink: 0,
              }}
            >
              {theme === 'light' ? <Sun size={16} color="#D97706" /> : <Moon size={16} color="#818CF8" />}
            </button>

            {user ? (
              <button
                onClick={handleLogout}
                title="Sair"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#FEE2E2',
                  color: '#DC2626',
                }}
              >
                <LogOut size={16} />
              </button>
            ) : (
              <Link
                to="/login"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  backgroundColor: '#4F46E5',
                  textDecoration: 'none',
                }}
              >
                <Shield size={14} />
                <span>Entrar</span>
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ display: 'none', padding: '8px' }}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileMenuOpen && (
          <div style={{
            padding: '0 1rem 1rem',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
            animation: 'slideDown 0.2s ease-out',
          }}>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {navLinks.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    color: isActive(path) ? '#4F46E5' : 'var(--text-primary)',
                    backgroundColor: isActive(path) ? 'var(--accent-light)' : 'transparent',
                    textDecoration: 'none',
                  }}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </Link>
              ))}
              {user ? (
                <Link
                  to="/backoffice"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#4F46E5',
                    textDecoration: 'none',
                  }}
                >
                  <Shield size={20} />
                  <span>Painel ({user.perfil})</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#4F46E5',
                    textDecoration: 'none',
                  }}
                >
                  <Shield size={20} />
                  <span>Entrar no Backoffice</span>
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Mobile Bottom Nav - Cleaner */}
      <nav className="mobile-bottom-nav" style={{ display: 'none' }}>
        {navLinks.map(({ path, label, icon: Icon, badge }) => (
          <Link
            key={path}
            to={path}
            className={`bottom-nav-item ${isActive(path) ? 'active' : ''}`}
            style={{ textDecoration: 'none', position: 'relative' }}
          >
            <Icon size={22} />
            <span>{label}</span>
            {badge && badge > 0 && (
              <span style={{
                position: 'absolute',
                top: '2px',
                right: '4px',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '16px',
                height: '16px',
                fontSize: '0.62rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {badge}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </>
  );
};
