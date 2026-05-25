import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../../api/client.js';

function formatTimer(s) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${m}:${sec}`;
}

export default function JuegoTerapia() {
  const { id } = useParams();          // sesionId
  const navigate = useNavigate();

  const [sesion, setSesion]       = useState(null);
  const [figuras, setFiguras]     = useState([]);
  const [index, setIndex]         = useState(0);
  const [grabadas, setGrabadas]   = useState({});   // figuraId → respuestaAudioId
  const [grabando, setGrabando]   = useState(false);
  const [subiendo, setSubiendo]   = useState(false);
  const [timer, setTimer]         = useState(0);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [consigna, setConsigna]   = useState(null);  // consigna aprobada
  const [fase, setFase]           = useState('consigna'); // 'consigna' | 'juego'

  const mrRef     = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const timerRef  = useRef(null);

  const load = useCallback(async () => {
    try {
      const s = await client.get(`/sesiones/${id}`);
      setSesion(s.data);
      const figs = s.data.terapia.figuras.map((tf) => tf.figura);
      setFiguras(figs);

      const preGrabadas = {};
      s.data.respuestas.forEach((r) => { preGrabadas[r.figuraId] = r.id; });
      setGrabadas(preGrabadas);

      // Cargar consigna aprobada para esta terapia
      const terapiaId = s.data.terapia.id;
      try {
        const recs = await client.get(`/llm/terapia/${terapiaId}/recomendaciones`);
        const aprobada = recs.data.find((r) => r.aprobadaEspecialista);
        setConsigna(aprobada ?? null);
      } catch (_) { /* sin consigna no bloqueamos */ }

      // Si ya hay grabaciones, es una continuación → ir directo al juego
      if (s.data.respuestas.length > 0) setFase('juego');

    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (grabando) {
      timerRef.current = setInterval(() => setTimer((t) => t + 1), 1000);
    } else {
      clearInterval(timerRef.current);
      setTimer(0);
    }
    return () => clearInterval(timerRef.current);
  }, [grabando]);

  // Limpiar stream al desmontar
  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  const iniciarGrabacion = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mr = new MediaRecorder(stream);
      mrRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = async () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        const duracion = timer;
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const ext = mr.mimeType?.includes('ogg') ? '.ogg' : '.webm';
        const file = new File([blob], `audio-${Date.now()}${ext}`, { type: blob.type });
        await subirAudio(file, duracion);
      };

      mr.start();
      setGrabando(true);
    } catch (e) {
      setError(`No se pudo acceder al micrófono: ${e.message}`);
    }
  };

  const detenerGrabacion = () => {
    mrRef.current?.stop();
    setGrabando(false);
  };

  const subirAudio = async (file, duracion) => {
    setSubiendo(true);
    try {
      const figura = figuras[index];
      const fd = new FormData();
      fd.append('audio', file);
      fd.append('sesionId', id);
      fd.append('figuraId', figura.id);
      fd.append('duracion', duracion);
      const res = await client.post('/audios', fd);
      setGrabadas((prev) => ({ ...prev, [figura.id]: res.data.id }));
    } catch (e) { setError(`Error al guardar audio: ${e.message}`); }
    finally { setSubiendo(false); }
  };

  const figuraActual = figuras[index];
  const yaCubiertos  = Object.keys(grabadas).length;

  if (loading) return <div className="loading-text">Preparando sesión...</div>;
  if (error && !sesion) return <div className="alert-error">{error}</div>;
  if (figuras.length === 0)
    return (
      <div className="page">
        <div className="alert-error">
          Esta terapia no tiene figuras asignadas. Agrega figuras desde el módulo Terapias.
        </div>
      </div>
    );

  // ── Pantalla de consigna ──────────────────────────────────────────
  if (fase === 'consigna') {
    return (
      <div className="page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Preparar sesión</h1>
            <p className="page-sub">
              {sesion?.terapia?.nombre} · {sesion?.terapia?.paciente?.nombre}
            </p>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => navigate(`/terapias/${sesion?.terapia?.id}`)}
          >
            ← Cancelar
          </button>
        </div>

        {consigna ? (
          <div className="consigna-card mb-6">
            <div className="consigna-header">
              <span className="consigna-label">Consigna aprobada — leer al niño antes de iniciar</span>
              <span className="badge badge-green">✓ Aprobada por especialista</span>
            </div>
            <blockquote className="consigna-texto">"{consigna.consigna}"</blockquote>
            <div className="consigna-meta">
              Generada el {new Date(consigna.createdAt).toLocaleDateString('es-MX', { dateStyle: 'medium' })}
            </div>
          </div>
        ) : (
          <div className="consigna-sin mb-6">
            <div className="consigna-sin-icon">💬</div>
            <div>
              <div className="consigna-sin-titulo">Sin consigna aprobada</div>
              <div className="consigna-sin-desc">
                Puedes generar una desde la vista de la terapia o continuar sin consigna.
              </div>
              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => navigate(`/terapias/${sesion?.terapia?.id}`)}
              >
                Ir a generar consigna
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            className="btn btn-primary"
            style={{ padding: '14px 40px', fontSize: 16, borderRadius: 50 }}
            onClick={() => setFase('juego')}
          >
            {consigna ? 'Consigna leída — Iniciar actividad' : 'Continuar sin consigna'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* Encabezado */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Sesión en curso</h1>
          <p className="page-sub">
            {sesion?.terapia?.nombre} · {sesion?.terapia?.paciente?.nombre}
          </p>
        </div>
        <button
          className="btn btn-primary"
          disabled={grabando || subiendo}
          onClick={() => navigate(`/sesiones/${id}`)}
        >
          Finalizar sesión →
        </button>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {/* Barra de progreso */}
      <div className="juego-progreso mb-6">
        {figuras.map((fig, i) => (
          <button
            key={fig.id}
            className={`juego-punto${i === index ? ' activo' : ''}${grabadas[fig.id] ? ' grabado' : ''}`}
            onClick={() => { if (!grabando) setIndex(i); }}
            title={fig.nombre}
          >
            {grabadas[fig.id] ? '✓' : i + 1}
          </button>
        ))}
        <span className="juego-progreso-texto">
          {yaCubiertos}/{figuras.length} grabados
        </span>
      </div>

      {/* Tarjeta de figura */}
      <div className="juego-card">
        <div className="juego-figura-wrap">
          {figuraActual?.imagenUrl
            ? <img src={figuraActual.imagenUrl} alt={figuraActual.nombre} className="juego-figura-img" />
            : <div className="juego-figura-placeholder">🖼️</div>}
        </div>

        <div className="juego-figura-info">
          <h2 className="juego-figura-nombre">{figuraActual?.nombre}</h2>
          {grabadas[figuraActual?.id] && (
            <span className="badge badge-green" style={{ fontSize: '13px' }}>✓ Audio grabado</span>
          )}
        </div>

        {/* Controles de grabación */}
        <div className="juego-controles">
          {!grabando && !subiendo && (
            <button
              className="btn-grabar"
              onClick={iniciarGrabacion}
              disabled={subiendo}
            >
              🎙 {grabadas[figuraActual?.id] ? 'Volver a grabar' : 'Iniciar grabación'}
            </button>
          )}

          {grabando && (
            <button className="btn-detener" onClick={detenerGrabacion}>
              ⏹ Detener · {formatTimer(timer)}
            </button>
          )}

          {subiendo && <div className="juego-subiendo">Guardando audio…</div>}
        </div>

        {/* Navegación anterior / siguiente */}
        <div className="juego-nav">
          <button
            className="btn btn-secondary"
            disabled={index === 0 || grabando}
            onClick={() => setIndex((i) => i - 1)}
          >
            ← Anterior
          </button>
          <button
            className="btn btn-secondary"
            disabled={index === figuras.length - 1 || grabando}
            onClick={() => setIndex((i) => i + 1)}
          >
            Siguiente →
          </button>
        </div>
      </div>
    </div>
  );
}
