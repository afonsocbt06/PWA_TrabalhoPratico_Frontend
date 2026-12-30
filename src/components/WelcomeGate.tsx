import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Compass, Landmark, Shield, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useVisitor } from '../context/VisitorContext';

const CHAVE_EQUIPA = 'museu_onboarding_equipa';
const CHAVE_VISITANTE = 'museu_onboarding_visitante';

export const WelcomeGate: React.FC = () => {
  const { codigoSessao, perfilVisitante, guardarPerfil, recarregarResumo } = useVisitor();
  const { user, isLoading } = useAuth();
  const location = useLocation();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [aFechar, setAFechar] = useState(false);
  const [equipa, setEquipa] = useState(
    () => localStorage.getItem(CHAVE_EQUIPA) === '1'
  );
  const [visitanteSemDados, setVisitanteSemDados] = useState(
    () => localStorage.getItem(CHAVE_VISITANTE) === '1'
  );

  useEffect(() => {
    const entrouComoEquipa =
      !!user || location.pathname === '/login' || location.pathname === '/registo';
    if (entrouComoEquipa && !equipa) {
      localStorage.setItem(CHAVE_EQUIPA, '1');
      setEquipa(true);
    }
  }, [user, equipa, location.pathname]);

  const visivel =
    !isLoading &&
    !user &&
    !perfilVisitante &&
    !equipa &&
    !visitanteSemDados &&
    location.pathname !== '/login' &&
    location.pathname !== '/registo' &&
    !location.pathname.startsWith('/backoffice');

  const fecharSuavemente = useCallback((aoTerminar: () => void) => {
    const prefereMovimentoReduzido =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefereMovimentoReduzido) { aoTerminar(); return; }
    setAFechar(true);
    window.setTimeout(() => { aoTerminar(); setAFechar(false); }, 150);
  }, []);

  const entrarComoVisitante = useCallback(() => {
    if (aGuardar || aFechar) return;
    localStorage.setItem(CHAVE_VISITANTE, '1');
    if (!codigoSessao) recarregarResumo().catch(() => {});
    fecharSuavemente(() => setVisitanteSemDados(true));
  }, [aGuardar, aFechar, codigoSessao, recarregarResumo, fecharSuavemente]);

  useEffect(() => {
    if (!visivel) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') entrarComoVisitante(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visivel, entrarComoVisitante]);

  if (!visivel) return null;

  const comecar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) { setErro('Indique o seu nome ou entre como visitante.'); return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErro('Email inválido.'); return; }
    setErro(null);
    setAGuardar(true);
    await guardarPerfil(nome, email);
    setAGuardar(false);
  };

  return (
    <div
      className={`welcome-overlay${aFechar ? ' is-closing' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) entrarComoVisitante(); }}
    >
      <div className="welcome-glow" style={{ top: '-8%', left: '-6%' }} aria-hidden="true" />
      <div className="welcome-glow welcome-glow-2" style={{ bottom: '-10%', right: '-4%' }} aria-hidden="true" />

      <div
        className="welcome-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
      >
        <button
          type="button"
          className="welcome-close-btn"
          onClick={entrarComoVisitante}
          aria-label="Entrar como visitante"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="welcome-icon" aria-hidden="true">
          <Landmark size={26} color="#FFFFFF" />
        </div>

        <h1 id="welcome-title" style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0.25rem 0 0.4rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>
          Bem-vindo ao Museu Vivo
        </h1>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
          Explore à vontade. Entre como visitante ou personalize com o seu nome.
        </p>

        <form onSubmit={comecar} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Nome <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}> (opcional)</span>
            </label>
            <div className="welcome-input">
              <input
                value={nome}
                onChange={(e) => { setNome(e.target.value); if (erro) setErro(null); }}
                placeholder="O seu nome"
                autoComplete="name"
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Email <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}> (opcional)</span>
            </label>
            <div className="welcome-input">
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (erro) setErro(null); }}
                placeholder="nome@exemplo.pt"
                autoComplete="email"
              />
            </div>
          </div>

          {erro && (
            <div role="alert" style={{ padding: '0.5rem 0.7rem', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', color: '#B91C1C', fontSize: '0.78rem', fontWeight: 600 }}>
              {erro}
            </div>
          )}

          <button type="submit" disabled={aGuardar || aFechar} className="welcome-btn-primary" style={{ opacity: aGuardar ? 0.7 : 1 }}>
            {aGuardar ? 'A entrar...' : 'Personalizar e entrar'}
            {!aGuardar && <ArrowRight size={17} aria-hidden="true" />}
          </button>

          <button type="button" disabled={aGuardar || aFechar} onClick={entrarComoVisitante} className="welcome-btn-guest">
            <Compass size={17} color="#818CF8" aria-hidden="true" /> Entrar como visitante
          </button>
        </form>

        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <span>Sem registo obrigatório.</span>
          <Link to="/login" className="welcome-team-link" onClick={() => { localStorage.setItem(CHAVE_EQUIPA, '1'); setEquipa(true); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#818CF8', fontWeight: 700, borderRadius: '6px' }}>
            <Shield size={12} aria-hidden="true" /> Sou da equipa
          </Link>
        </div>
      </div>
    </div>
  );
};
