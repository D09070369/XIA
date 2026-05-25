import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../../api/client.js';

const AREA_LABEL  = { fonologia: 'Fonología', morfosintaxis: 'Morfosintaxis', pragmatica: 'Pragmática' };
const NIVEL_COLOR = { bajo: 'badge-green', medio: 'badge-blue', alto: 'badge-red' };

function StarBar({ value }) {
  if (value == null) return <span className="text-muted" style={{ fontSize: 12 }}>Sin evaluar</span>;
  const pct = (value / 5) * 100;
  const color = value >= 4 ? '#16a34a' : value >= 3 ? '#2563eb' : '#dc2626';
  return (
    <div className="star-bar-wrap">
      <div className="star-bar-track">
        <div className="star-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="star-bar-label" style={{ color }}>{value} ★</span>
    </div>
  );
}

function TendenciaFlecha({ sesiones }) {
  const medias = sesiones.map((s) => s.mediaEstrellas).filter((m) => m != null);
  if (medias.length < 2) return null;
  const diff = medias[medias.length - 1] - medias[0];
  if (diff > 0.3)  return <span className="tendencia subida">↑ Mejorando</span>;
  if (diff < -0.3) return <span className="tendencia bajada">↓ Revisión</span>;
  return <span className="tendencia estable">→ Estable</span>;
}

export default function PacienteProgreso() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await client.get(`/pacientes/${id}/progreso`);
      setData(res.data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="loading-text">Cargando progreso…</div>;
  if (!data)   return <div className="alert-error">{error}</div>;

  const totalSesiones   = data.terapias.reduce((a, t) => a + t.sesiones.length, 0);
  const todasMedias     = data.terapias.flatMap((t) => t.sesiones.map((s) => s.mediaEstrellas)).filter(Boolean);
  const mediaGlobal     = todasMedias.length
    ? Math.round(todasMedias.reduce((a, b) => a + b, 0) / todasMedias.length * 10) / 10
    : null;

  return (
    <div className="page">
      {/* Encabezado */}
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm mb-4" onClick={() => navigate('/pacientes')}>
            ← Volver a Pacientes
          </button>
          <h1 className="page-title">Progreso · {data.nombre}</h1>
          <p className="page-sub">
            {data.especialista?.nombre} · {data.escolaridad}
          </p>
        </div>
      </div>

      {/* Perfil del paciente */}
      <div className="detalle-grid mb-6">
        <div className="detalle-card">
          <div className="detalle-card-label">Edad</div>
          <div className="detalle-card-value">{data.edad} años</div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Área de dificultad</div>
          <div className="detalle-card-value">
            <span className="badge badge-purple">{AREA_LABEL[data.areaDificultad] ?? data.areaDificultad}</span>
          </div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Nivel</div>
          <div className="detalle-card-value">
            <span className={`badge ${NIVEL_COLOR[data.nivelDificultad] ?? 'badge-blue'}`}>
              {data.nivelDificultad}
            </span>
          </div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Terapias</div>
          <div className="detalle-card-value">{data.terapias.length}</div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Sesiones totales</div>
          <div className="detalle-card-value">{totalSesiones}</div>
        </div>
        <div className="detalle-card">
          <div className="detalle-card-label">Media global ★</div>
          <div className="detalle-card-value">
            {mediaGlobal != null
              ? <span style={{ color: '#f59e0b', fontWeight: 700 }}>{mediaGlobal} / 5</span>
              : <span className="text-muted">—</span>}
          </div>
        </div>
      </div>

      {data.intereses && (
        <div className="info-intereses mb-6">
          <strong>Intereses:</strong> {data.intereses}
        </div>
      )}

      {/* Terapias con progreso */}
      {data.terapias.length === 0 ? (
        <div className="seccion">
          <p className="text-muted" style={{ fontSize: 13 }}>
            Sin terapias registradas para este paciente.
          </p>
        </div>
      ) : (
        data.terapias.map((terapia) => (
          <div key={terapia.id} className="seccion mb-6">
            <div className="seccion-header">
              <div>
                <h2 className="seccion-title">{terapia.nombre}</h2>
                <p className="seccion-sub">{terapia.objetivoTerapeutico}</p>
              </div>
              <div className="flex gap-2" style={{ alignItems: 'center' }}>
                <TendenciaFlecha sesiones={terapia.sesiones} />
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/terapias/${terapia.id}`)}
                >
                  Ver terapia
                </button>
              </div>
            </div>

            {/* Figuras de la terapia */}
            {terapia.figuras.length > 0 && (
              <div className="progreso-figuras mb-4">
                <span className="progreso-figuras-label">Figuras:</span>
                {terapia.figuras.map((tf) => (
                  <span key={tf.figura.nombre} className="badge badge-blue" style={{ marginRight: 4 }}>
                    {tf.figura.nombre}
                  </span>
                ))}
              </div>
            )}

            {/* Gráfico de progreso por sesión */}
            {terapia.sesiones.length === 0 ? (
              <p className="text-muted" style={{ fontSize: 13 }}>Sin sesiones registradas.</p>
            ) : (
              <div className="progreso-chart">
                <div className="progreso-chart-header">
                  <span>Sesión</span>
                  <span>Fecha</span>
                  <span>Resp.</span>
                  <span>Evaluación promedio</span>
                  <span></span>
                </div>
                {terapia.sesiones.map((sesion, idx) => (
                  <div key={sesion.id} className="progreso-row">
                    <span className="progreso-num">#{idx + 1}</span>
                    <span className="progreso-fecha text-muted">
                      {new Date(sesion.fecha).toLocaleDateString('es-MX', { dateStyle: 'short' })}
                    </span>
                    <span>
                      <span className="badge badge-blue">{sesion._count.respuestas}</span>
                    </span>
                    <div className="progreso-bar-col">
                      <StarBar value={sesion.mediaEstrellas} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/sesiones/${sesion.id}`)}
                      >
                        Ver
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate(`/sesiones/${sesion.id}/juego`)}
                      >
                        🎙
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
