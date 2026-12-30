import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, resolveMediaUrl } from '../services/api';
import { useVisitor } from '../context/VisitorContext';
import { Compass, QrCode, ChevronRight, Search, Clock, MapPin, Award, Mail, Map } from 'lucide-react';

interface MuseuData {
  nome: string;
  descricao: string;
  horario: string;
  contactos: { email: string; telefone: string; morada: string };
  imagemUrl: string;
}

interface SalaItem {
  _id: string;
  nome: string;
  piso: string;
  descricao: string;
  totalPontos: number;
}

interface PercursoItem {
  _id: string;
  nome: string;
  descricao: string;
  duracaoEstimada: number;
  pontos: any[];
}

interface PontoItem {
  _id: string;
  titulo: string;
  autor: string;
  categoria: string;
  imagemUrl: string;
  codigoQR: string;
  sala?: { _id: string; nome: string; piso: string };
}

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { resumo } = useVisitor();

  const [museu, setMuseu] = useState<MuseuData | null>(null);
  const [salas, setSalas] = useState<SalaItem[]>([]);
  const [percursos, setPercursos] = useState<PercursoItem[]>([]);
  const [pontos, setPontos] = useState<PontoItem[]>([]);
  const [salaSelecionada, setSalaSelecionada] = useState<string>('');
  const [pesquisa, setPesquisa] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const carregarGuia = async () => {
      try {
        const [mRes, sRes, pRes] = await Promise.all([
          api.get('/museu'),
          api.get('/salas'),
          api.get('/percursos'),
        ]);
        setMuseu(mRes.data);
        setSalas(sRes.data.dados || []);
        setPercursos(pRes.data.dados || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    carregarGuia();
  }, []);

  useEffect(() => {
    const carregarPontos = async () => {
      try {
        const params: any = { limit: viewMode === 'grid' ? 12 : 20 };
        if (salaSelecionada) params.sala = salaSelecionada;
        if (pesquisa.trim()) params.search = pesquisa.trim();
        const res = await api.get('/pontos', { params });
        setPontos(res.data.dados || []);
      } catch {
        // ignore
      }
    };
    carregarPontos();
  }, [salaSelecionada, pesquisa, viewMode]);

  const badgeColors = [
    { bg: '#FEF3C7', text: '#D97706' },
    { bg: '#EEF2FF', text: '#4F46E5' },
    { bg: '#FDF2F8', text: '#DB2777' },
  ];

  const hasContent = !loading && (pontos.length > 0 || salas.length > 0 || percursos.length > 0);

  return (
    <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '1rem' }}>
      {/* Hero Simplificado */}
      <section style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
            borderRadius: '12px',
            padding: '1.5rem',
            color: '#FFFFFF',
          }}
        >
          <h1 style={{ fontSize: 'clamp(1.3rem, 4vw, 1.8rem)', fontWeight: 800, marginBottom: '0.5rem' }}>
            {museu?.nome || 'Bem-vindo ao Museu!'}
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#CBD5E1', lineHeight: 1.5, marginBottom: '1rem', maxWidth: '500px' }}>
            {museu?.descricao || 'Explore obras, descubra histórias e participe em desafios durante a visita.'}
          </p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link
              to="/percursos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#FFFFFF',
                color: '#1E1B4B',
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
              }}
            >
              <Compass size={16} color="#4F46E5" />
              <span>Percursos</span>
            </Link>
            <button
              onClick={() => navigate('/scan')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#4F46E5',
                color: '#FFFFFF',
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                border: '1px solid #818CF8',
              }}
            >
              <QrCode size={16} />
              <span>Ler QR</span>
            </button>
          </div>
        </div>
      </section>

      {/* Resumo da Sessão - Compacto */}
      {resumo && (
        <Link
          to="/percursos"
          style={{ textDecoration: 'none', marginBottom: '1rem', display: 'block' }}
        >
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            boxShadow: 'var(--card-shadow)',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#4F46E5'} onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D97706' }}>
                <Award size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {resumo.pontosVisitados.length} obras • {resumo.pontuacaoTotal} XP
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  {resumo.distincoesConquistadas.length > 0
                    ? `${resumo.distincoesConquistadas.length} distinção(ões)`
                    : 'Complete percursos e desafios para ganhar distinções'}
                </div>
              </div>
            </div>
            <ChevronRight size={18} color="#4F46E5" />
          </div>
        </Link>
      )}

      {/* Pesquisa + Filtros */}
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            placeholder="Pesquisar obras, autores, código QR..."
            style={{
              width: '100%',
              padding: '0.65rem 1rem 0.65rem 40px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              outline: 'none',
              boxShadow: 'var(--card-shadow)',
            }}
          />
        </div>
        <select
          value={salaSelecionada}
          onChange={(e) => setSalaSelecionada(e.target.value)}
          style={{
            padding: '0.65rem 2.5rem 0.65rem 1rem',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            appearance: 'none',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 0.75rem center',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <option value="">Todas as Salas</option>
          {salas.map((s) => <option key={s._id} value={s._id}>{s.nome}</option>)}
        </select>
        <button
          onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          title={viewMode === 'grid' ? 'Ver lista' : 'Ver grelha'}
          style={{
            padding: '0.65rem',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-secondary)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          {viewMode === 'grid' ? <Map size={18} /> : <Search size={18} />}
        </button>
      </div>

      {pesquisa && (
        <div style={{ marginBottom: '0.75rem', padding: '0.5rem 0.75rem', backgroundColor: 'var(--accent-light)', borderRadius: '6px', fontSize: '0.75rem', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>Resultados para: <strong>{pesquisa}</strong></span>
          <button onClick={() => setPesquisa('')} style={{ background: 'none', color: '#4F46E5', fontWeight: 700 }}>Limpar</button>
        </div>
      )}

      {/* Conteúdo Principal */}
      {hasContent ? (
        <>
          {/* Percursos - apenas se não houver pesquisa/sala */}
          {!pesquisa && !salaSelecionada && percursos.length > 0 && (
            <section style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Percursos</h2>
                <Link to="/percursos" style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4F46E5' }}>Ver todos →</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {percursos.slice(0, 3).map((perc) => {
                  const prog = resumo?.progressoPercursos?.find((p) => p.percursoId === perc._id);
                  return (
                    <Link key={perc._id} to="/percursos" style={{ textDecoration: 'none' }}>
                      <div style={{
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px',
                        padding: '1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        boxShadow: 'var(--card-shadow)',
                        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                      }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(79,70,229,0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'var(--card-shadow)'; }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                          <div style={{ width: '44px', height: '44px', borderRadius: '8px', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5', flexShrink: 0 }}>
                            <Map size={20} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>{perc.nome}</h3>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.3rem' }}>
                              <Clock size={12} /> {perc.duracaoEstimada} min • {perc.pontos?.length || 0} obras
                            </p>
                            <span style={{ backgroundColor: '#ECFDF5', color: '#059669', padding: '0.1rem 0.4rem', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700 }}>
                              {prog?.percentagem ?? 0}% concluído
                            </span>
                          </div>
                        </div>
                        <ChevronRight size={18} color="var(--text-muted)" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Salas */}
          {salas.length > 0 && (
            <section style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Salas</h2>
                {salaSelecionada && <button onClick={() => setSalaSelecionada('')} style={{ background: 'none', fontSize: '0.8rem', fontWeight: 600, color: '#4F46E5' }}>Ver todas</button>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {salas.map((sala, idx) => {
                  const color = badgeColors[idx % badgeColors.length];
                  const ativa = salaSelecionada === sala._id;
                  return (
                    <Link key={sala._id} to={`/sala/${sala._id}`} style={{ textDecoration: 'none' }}>
                      <div
                        onClick={(e) => { e.preventDefault(); setSalaSelecionada(ativa ? '' : sala._id); }}
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          border: ativa ? '2px solid #4F46E5' : '1px solid var(--border-color)',
                          borderRadius: '10px',
                          padding: '0.85rem 1rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          boxShadow: 'var(--card-shadow)',
                          cursor: 'pointer',
                          gap: '0.75rem',
                          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                        }} onMouseEnter={(e) => { if (!ativa) { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(79,70,229,0.1)'; } }} onMouseLeave={(e) => { if (!ativa) { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'var(--card-shadow)'; } }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: color.bg, color: color.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.78rem', flexShrink: 0 }}>
                            S{idx + 1}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>{sala.nome}</h4>
                            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{sala.piso} • {sala.totalPontos} obras</p>
                          </div>
                        </div>
                        <ChevronRight size={16} color="var(--text-muted)" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Obras/Pontos */}
          <section>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {salaSelecionada ? `Obras na Sala` : (pesquisa ? 'Resultados' : 'Obras & Pontos de Interesse')}
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{loading ? 'A carregar...' : `${pontos.length} obra(s)`}</span>
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>A carregar...</div>
            ) : pontos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                <Search size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                <p>Nenhuma obra encontrada</p>
              </div>
            ) : (
              <div
                style={{
                  display: viewMode === 'grid' ? 'grid' : 'flex',
                  gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(240px, 1fr))' : undefined,
                  flexDirection: viewMode === 'list' ? 'column' : undefined,
                  gap: '0.75rem',
                }}
              >
                {pontos.map((ponto) => (
                  <Link key={ponto._id} to={`/obra/${ponto.codigoQR}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      boxShadow: 'var(--card-shadow)',
                      display: viewMode === 'list' ? 'flex' : 'block',
                      transition: 'border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
                    }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#4F46E5'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(79,70,229,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'var(--card-shadow)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                    >
                      <div style={{
                        width: viewMode === 'list' ? '120px' : '100%',
                        height: viewMode === 'list' ? '100%' : '150px',
                        minHeight: viewMode === 'list' ? '100px' : undefined,
                        backgroundColor: '#1E293B',
                        position: 'relative',
                        flexShrink: 0,
                      }}>
                        {ponto.imagemUrl ? (
                          <img src={resolveMediaUrl(ponto.imagemUrl)} alt={ponto.titulo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', fontSize: '0.8rem' }}>Sem imagem</div>
                        )}
                        <span style={{ position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(15,23,42,0.85)', color: '#FFFFFF', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700 }}>{ponto.categoria}</span>
                      </div>
                      <div style={{ padding: '0.85rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: viewMode === 'list' ? 'center' : 'flex-start' }}>
                        <h4 style={{ fontSize: viewMode === 'list' ? '0.9rem' : '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ponto.titulo}</h4>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ponto.autor}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#4F46E5', fontWeight: 700 }}>
                          <span>{ponto.sala?.nome || 'Galeria'}</span>
                          <span>Ver →</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Info Museu - Compacta */}
          {museu && (
            <section style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Clock size={14} /> {museu.horario}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><MapPin size={14} /> {museu.contactos?.morada}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Mail size={14} /> {museu.contactos?.email}</span>
              </div>
            </section>
          )}
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
          <Search size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Nenhum conteúdo disponível</h3>
          <p>O museu ainda não tem obras, salas ou percursos publicados.</p>
        </div>
      )}
    </div>
  );
};
