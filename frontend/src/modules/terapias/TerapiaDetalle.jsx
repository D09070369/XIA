import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../../api/client.js';

const AREA_LABEL = { fonologia: 'Fonología', morfosintaxis: 'Morfosintaxis', pragmatica: 'Pragmática' };
const NIVEL_COLOR = { bajo: 'badge-green', medio: 'badge-blue', alto: 'badge-red' };

export default function TerapiaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [terapia, setTerapia]             = useState(null);
  const [xai, setXai]                     = useState(null);
  const [recomendaciones, setRecs]        = useState([]);
  const [loadingPage, setLoadingPage]     = useState(true);
  const [loadingXai, setLoadingXai]       = useState(false);
  const [loadingLlm, setLoadingLlm]       = useState(false);
  const [iniciandoSesion, setIniciando]   = useState(false);
  const [error, setError]                 = useState('');

  const loadAll = useCallback(async () => {
    setLoadingPage(true); setError('');
    try {
      const [t, x, r] = await Promise.all([
        client.get(`/terapias/${id}`),
        client.get(`/llm/terapia/${id}/xai`),
        client.get(`/llm/terapia/${id}/recomendaciones`),
      ]);
      setTerapia(t.data); setXai(x.data); setRecs(r.data);
    } catch (e) { setError(e.message); }
    finally { setLoadingPage(false); }
  }, [id]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const regenerarXai = async () => {
    setLoadingXai(true); setError('');
    try {
      const res = await client.post(`/llm/terapia/${id}/xai`);
      setXai(res.data);
    } catch (e) { setError(e.message); }
    finally { setLoadingXai(false); }
  };

  const generarConsigna = async () => {
    setLoadingLlm(true); setError('');
    try {
      const res = await client.post(`/llm/terapia/${id}/recomendar`);
      setRecs((prev) => [res.data, ...prev]);
    } catch (e) { setError(e.message); }
    finally { setLoadingLlm(false); }
  };

  const iniciarSesion = async () => {
    setIniciando(true); setError('');
    try {
      const res = await client.post('/sesiones', { terapiaId: id });
      navigate(`/sesiones/${res.data.id}/juego`);
    } catch (e) { setError(e.message); setIniciando(false); }
  };

  const toggleAprobar = async (rec) => {
    try {
      const res = await client.patch(`/llm/recomendaciones/${rec.id}/aprobar`, {
        aprobadaEspecialista: !rec.aprobadaEspecialista,
      });
      setRecs((prev) => prev.map((r) => (r.id === rec.id ? res.data : r)));
    } catch (e) { setError(e.message); }
  };

  if (loadingPage) return <div className="loading-text">Cargando terapia...</div>;
  if (!terapia)    return <div className="alert-error">{error || 'Terapia no encontrada'}</div>;

  const reglasActivadas = xai?.reglasActivadas ? JSON.parse(xai.reglasActivadas) : [];

  return (
    <div className="page">
      {/* Encabezado */}
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm mb-4" onClick={() => navigate('/terapias')}>
            ← Volver a Terapias
          </button>
          <h1 className="page-title">{terapia.nombre}</h1>
          <p className="page-sub">{terapia.objetivoTerapeutico}</p>
        </div>
        <button className="btn btn-primary" onClick={iniciarSesion} disabled={iniciandoSesion}>
          {iniciandoSesion ? 'Creando…' : '🎙 Nueva sesión'}
        </button>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {/* Info paciente */}
      <div className="detalle-grid mb-6">
        <div className="detalle-card">
          <div className="detalle-card-label">Paciente</div>
          <div className="detalle-card-value">{terapia.paciente.nombre}</div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Área de dificultad</div>
          <div className="detalle-card-value">
            <span className="badge badge-purple">{AREA_LABEL[terapia.paciente.areaDificultad] ?? terapia.paciente.areaDificultad}</span>
          </div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Nivel</div>
          <div className="detalle-card-value">
            <span className={`badge ${NIVEL_COLOR[terapia.paciente.nivelDificultad] ?? 'badge-blue'}`}>
              {terapia.paciente.nivelDificultad}
            </span>
          </div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Sesiones registradas</div>
          <div className="detalle-card-value">
            <span className="badge badge-green">{terapia._count?.sesiones ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Figuras asignadas */}
      {terapia.figuras.length > 0 && (
        <div className="seccion mb-6">
          <div className="seccion-header">
            <h2 className="seccion-title">Figuras asignadas ({terapia.figuras.length})</h2>
          </div>
          <div className="figuras-detalle-grid">
            {terapia.figuras.map((tf) => (
              <div key={tf.figura.id} className="figura-detalle-item">
                {tf.figura.imagenUrl
                  ? <img src={tf.figura.imagenUrl} alt={tf.figura.nombre} className="figura-detalle-img" />
                  : <div className="figura-detalle-placeholder">🖼️</div>}
                <span className="figura-detalle-nombre">{tf.figura.nombre}</span>
                <span className="figura-detalle-cat">{tf.figura.categoria?.nombre}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Sección XAI ─────────────────────────────── */}
      <div className="seccion mb-6">
        <div className="seccion-header">
          <div>
            <h2 className="seccion-title">🔍 Análisis XAI — Explicabilidad</h2>
            <p className="seccion-sub">Reglas activadas por el motor de decisión transparente</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={regenerarXai} disabled={loadingXai}>
            {loadingXai ? 'Analizando...' : '↺ Regenerar análisis'}
          </button>
        </div>

        {xai && (
          <>
            <div className="xai-actividad mb-4">
              <div className="xai-actividad-label">Actividad recomendada</div>
              <div className="xai-actividad-value">{xai.actividadRecomendada}</div>
            </div>

            <div className="reglas-grid">
              {reglasActivadas
                .sort((a, b) => b.peso - a.peso)
                .map((r) => (
                  <div key={r.regla} className={`regla-card peso-${r.peso}`}>
                    <div className="regla-nombre">{r.regla}</div>
                    <div className="regla-desc">{r.descripcion}</div>
                    <div className="regla-peso">{'★'.repeat(r.peso)}</div>
                  </div>
                ))}
            </div>
          </>
        )}
      </div>

      {/* ── Historial de sesiones ───────────────────── */}
      {terapia.sesiones?.length > 0 && (
        <div className="seccion mb-6">
          <div className="seccion-header">
            <div>
              <h2 className="seccion-title">📅 Historial de sesiones</h2>
              <p className="seccion-sub">{terapia.sesiones.length} sesión(es) registrada(s)</p>
            </div>
          </div>
          <div className="sesiones-lista">
            {terapia.sesiones.map((s) => (
              <div key={s.id} className="sesion-row">
                <div>
                  <div className="sesion-fecha">
                    {new Date(s.fecha).toLocaleDateString('es-MX', { dateStyle: 'medium' })}
                  </div>
                  {s.observaciones && (
                    <div className="sesion-obs">{s.observaciones}</div>
                  )}
                </div>
                <div className="flex gap-2" style={{ alignItems: 'center' }}>
                  <span className="badge badge-blue">{s._count?.respuestas ?? 0} resp.</span>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/sesiones/${s.id}`)}
                  >
                    Ver sesión
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/sesiones/${s.id}/juego`)}
                  >
                    🎙 Continuar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Sección LLM ─────────────────────────────── */}
      <div className="seccion">
        <div className="seccion-header">
          <div>
            <h2 className="seccion-title">🤖 Asistente IA — Consignas terapéuticas</h2>
            <p className="seccion-sub">Generadas por LLaMA 3.1 vía Ollama · Aprobación obligatoria del especialista</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={generarConsigna} disabled={loadingLlm}>
            {loadingLlm ? '⏳ Generando...' : '+ Generar consigna'}
          </button>
        </div>

        {loadingLlm && (
          <div className="llm-loading">
            <span className="llm-loading-dot" />
            Consultando modelo de lenguaje local (puede tardar 10-30 seg)…
          </div>
        )}

        {recomendaciones.length === 0 && !loadingLlm ? (
          <p className="text-muted" style={{ padding: '16px 0', fontSize: '13px' }}>
            Sin consignas generadas. Presiona "+ Generar consigna" para que el asistente IA proponga una actividad.
          </p>
        ) : (
          <div className="recomendaciones-lista">
            {recomendaciones.map((rec) => (
              <div key={rec.id} className={`rec-card${rec.aprobadaEspecialista ? ' aprobada' : ''}`}>
                <div className="rec-header">
                  <span className="rec-fecha">{new Date(rec.createdAt).toLocaleString('es-MX')}</span>
                  <span className={`badge ${rec.aprobadaEspecialista ? 'badge-green' : 'badge-blue'}`}>
                    {rec.aprobadaEspecialista ? '✓ Aprobada' : 'Pendiente revisión'}
                  </span>
                </div>
                <blockquote className="rec-consigna">"{rec.consigna}"</blockquote>
                <div className="rec-justificacion">
                  <strong>Justificación XAI:</strong>
                  <pre className="rec-pre">{rec.justificacion}</pre>
                </div>
                <div className="rec-actions">
                  <button
                    className={`btn btn-sm ${rec.aprobadaEspecialista ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => toggleAprobar(rec)}
                  >
                    {rec.aprobadaEspecialista ? 'Quitar aprobación' : '✓ Aprobar consigna'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
