import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { X, ArrowRight, Search, Image, Flashlight } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface PontoResumo {
  _id: string;
  titulo: string;
  autor: string;
  codigoQR: string;
  sala?: { nome: string };
}

export const ScannerQR: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [lanternaAtiva, setLanternaAtiva] = useState(false);
  const [cameraAtiva, setCameraAtiva] = useState(false);
  const [usandoFallback, setUsandoFallback] = useState(false);
  const [codigoManual, setCodigoManual] = useState('');
  const [pontoDetetado, setPontoDetetado] = useState<PontoResumo | null>(null);
  const [pontosPublicados, setPontosPublicados] = useState<PontoResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    api.get('/pontos', { params: { limit: 6 } }).then((res) => {
      const lista = res.data.dados || [];
      setPontosPublicados(lista);
    });
  }, []);

  const hasBarcodeDetector = 'BarcodeDetector' in window;

  const onQrDetected = (decodedText: string) => {
    const match = decodedText.match(/\/obra\/([^/?#]+)/);
    const code = match ? match[1] : decodedText;
    procurarPorCodigo(code);
  };

  const procurarPorCodigo = async (codigo: string) => {
    setErro(null);
    try {
      const res = await api.get(`/pontos/${codigo.trim()}`);
      setPontoDetetado(res.data);
      if (scannerRef.current && usandoFallback) {
        try { await scannerRef.current.pause(); } catch {}
      }
    } catch {
      setErro(`Nenhum ponto encontrado para "${codigo}".`);
    }
  };

  const iniciarLeituraNativa = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return false;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.warn('Auto-play prevented:', playErr);
        }
      }
      
      if (hasBarcodeDetector) {
        const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        const scanTimer = setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState !== 4) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length > 0) {
              const raw = codes[0].rawValue as string;
              const match = raw.match(/\/obra\/([^/?#]+)/);
              const code = match ? match[1] : raw;
              procurarPorCodigo(code);
            }
          } catch {}
        }, 700);
        (window as any).__scanTimer = scanTimer;
      }
      
      return true;
    } catch (err) {
      console.error('Native camera error:', err);
      return false;
    }
  };

  const iniciarFallback = async () => {
    if (scannerRef.current) return;
    
    try {
      const scanner = new Html5Qrcode('qr-reader-fallback');
      scannerRef.current = scanner;
      
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onQrDetected,
        () => {}
      );
      
      setUsandoFallback(true);
      setCameraAtiva(true);
    } catch (err) {
      console.error('Fallback scanner error:', err);
      setCameraAtiva(false);
    }
  };

  useEffect(() => {
    let nativeSuccess = false;
    
    const init = async () => {
      nativeSuccess = await iniciarLeituraNativa();
      
      // Se não tem BarcodeDetector ou falhou, usa fallback
      if (!nativeSuccess || !hasBarcodeDetector) {
        await iniciarFallback();
      } else {
        setCameraAtiva(true);
      }
    };
    
    init();
    
    return () => {
      if ((window as any).__scanTimer) clearInterval((window as any).__scanTimer);
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const toggleLanterna = async () => {
    if (!videoRef.current || !cameraAtiva) return;
    
    if (usandoFallback && scannerRef.current) {
      // html5-qrcode doesn't expose torch easily
      return;
    }
    
    const stream = videoRef.current.srcObject as MediaStream | null;
    const track = stream?.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      try {
        // @ts-expect-error - torch is a non-standard constraint
        await track.applyConstraints({ advanced: [{ torch: !lanternaAtiva }] });
        setLanternaAtiva(!lanternaAtiva);
      } catch {}
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-color)', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/')} style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} /></button>
        <h1 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Ler Código QR</h1>
        <button onClick={toggleLanterna} disabled={!cameraAtiva || usandoFallback} style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: lanternaAtiva ? '#F59E0B' : 'var(--bg-input)', color: lanternaAtiva ? '#FFFFFF' : 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: (cameraAtiva && !usandoFallback) ? 1 : 0.5 }}><Flashlight size={18} /></button>
      </header>

      <main style={{ maxWidth: '480px', margin: '0 auto', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Scanner Area */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--card-shadow)' }}>
          <div style={{ position: 'relative', aspectRatio: '1 / 1', backgroundColor: '#0F172A', overflow: 'hidden' }}>
            <video 
              ref={videoRef} 
              id="qr-reader-video"
              autoPlay 
              playsInline 
              muted 
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: cameraAtiva && !usandoFallback ? 1 : 0 }} 
              onError={(e) => { console.error('Video error:', e); setCameraAtiva(false); }} 
            />
            <div id="qr-reader-fallback" style={{ width: '100%', height: '100%', display: 'none' }} />
            
            {/* Scan frame overlay */}
            <div style={{ position: 'absolute', inset: '1.5rem', border: '2px solid #6366F1', borderRadius: '12px', boxShadow: '0 0 0 9999px rgba(15,23,42,0.6)', pointerEvents: 'none' }}>
              <div style={{ position: 'absolute', top: -8, left: -8, width: 24, height: 24, borderTop: '3px solid #6366F1', borderLeft: '3px solid #6366F1' }} />
              <div style={{ position: 'absolute', top: -8, right: -8, width: 24, height: 24, borderTop: '3px solid #6366F1', borderRight: '3px solid #6366F1' }} />
              <div style={{ position: 'absolute', bottom: -8, left: -8, width: 24, height: 24, borderBottom: '3px solid #6366F1', borderLeft: '3px solid #6366F1' }} />
              <div style={{ position: 'absolute', bottom: -8, right: -8, width: 24, height: 24, borderBottom: '3px solid #6366F1', borderRight: '3px solid #6366F1' }} />
              <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '2px', backgroundColor: '#818CF8', boxShadow: '0 0 8px #6366F1' }} />
            </div>

            {!cameraAtiva && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: '#EF4444', padding: '1rem', zIndex: 1, textAlign: 'center' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444' }}><Image size={28} /></div>
                <strong style={{ fontSize: '0.95rem', display: 'block', marginBottom: '0.5rem' }}>Câmara não disponível</strong>
                <span style={{ fontSize: '0.85rem', display: 'block', marginBottom: '1rem', maxWidth: '280px' }}>
                  {window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' 
                    ? 'A câmara requer HTTPS. Aceda por localhost ou use entrada manual.'
                    : 'Permita o acesso à câmara nas definições do navegador.'}
                </span>
                <button onClick={() => window.location.reload()} style={{ marginTop: '0.75rem', padding: '0.6rem 1.2rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700, fontSize: '0.9rem' }}>
                  Tentar novamente
                </button>
              </div>
            )}

            {cameraAtiva && usandoFallback && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: '#F59E0B', padding: '1rem', zIndex: 1, backgroundColor: 'rgba(15,23,42,0.9)' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B' }}><Image size={28} /></div>
                <div style={{ textAlign: 'center', maxWidth: '280px' }}>
                  <strong style={{ fontSize: '0.95rem', display: 'block', marginBottom: '0.5rem' }}>Leitor universal ativo</strong>
                  <span style={{ fontSize: '0.85rem' }}>Aponte para o QR Code. Funciona em todos os navegadores.</span>
                </div>
              </div>
            )}

            {cameraAtiva && !usandoFallback && !hasBarcodeDetector && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: '#F59E0B', padding: '1rem', zIndex: 1, backgroundColor: 'rgba(15,23,42,0.9)' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B' }}><Image size={28} /></div>
                <div style={{ textAlign: 'center', maxWidth: '280px' }}>
                  <strong style={{ fontSize: '0.95rem', display: 'block', marginBottom: '0.5rem' }}>Leitura nativa limitada</strong>
                  <span style={{ fontSize: '0.85rem' }}>Este navegador não suporta detecção automática. Use entrada manual ou códigos rápidos.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Manual Input */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem', boxShadow: 'var(--card-shadow)' }}>
          <form onSubmit={(e) => { e.preventDefault(); if (codigoManual.trim()) procurarPorCodigo(codigoManual); }} style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" value={codigoManual} onChange={(e) => setCodigoManual(e.target.value)} placeholder="Ex: MV-PNT-A1B2C3" style={{ flex: 1, padding: '0.7rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '0.9rem' }} />
            <button type="submit" style={{ padding: '0.7rem 1.2rem', borderRadius: '8px', backgroundColor: '#4F46E5', color: '#FFFFFF', fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Search size={18} /> Ler</button>
          </form>
        </div>

        {/* Quick QR Codes */}
        {pontosPublicados.length > 0 && (
          <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem', boxShadow: 'var(--card-shadow)' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Códigos rápidos</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {pontosPublicados.slice(0, 5).map((p) => (
                <button key={p._id} onClick={() => procurarPorCodigo(p.codigoQR)} style={{ padding: '0.35rem 0.65rem', borderRadius: '6px', backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: 600 }}>{p.codigoQR}</button>
              ))}
            </div>
          </div>
        )}

        {erro && <p style={{ color: '#EF4444', fontSize: '0.85rem', textAlign: 'center', padding: '0.5rem' }}>{erro}</p>}

        {/* Result Card */}
        {pontoDetetado && (
          <div style={{ backgroundColor: 'var(--bg-card)', border: '2px solid #4F46E5', borderRadius: '16px', padding: '1.25rem', boxShadow: 'var(--card-shadow)', animation: 'slideDown 0.3s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' }}><Image size={22} /></div>
              <div style={{ flex: 1 }}>
                <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, color: '#4F46E5', textTransform: 'uppercase' }}>QR: {pontoDetetado.codigoQR}</span>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>{pontoDetetado.titulo}</h2>
              </div>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{pontoDetetado.sala?.nome || 'Museu'} • {pontoDetetado.autor}</p>
            <button onClick={() => navigate(`/obra/${pontoDetetado.codigoQR}`)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', backgroundColor: '#4F46E5', color: '#FFFFFF', padding: '0.85rem', borderRadius: '10px', fontSize: '0.95rem', fontWeight: 700 }}><span>Abrir Guia</span><ArrowRight size={18} /></button>
          </div>
        )}
      </main>

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};