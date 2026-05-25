import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../../api/client.js';

function StarRating({ value, onChange, disabled }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="estrellas">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          className={`estrella${(hover || value) >= s ? ' activa' : ''}`}
          onMouseEnter={() => !disabled && setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => !disabled && onChange(s)}
          disabled={disabled}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function RespuestaCard({ respuesta }) {
  const [estrellas, setEstrellas] = useState(respuesta.evaluacion?.estrellas ?? 0);
  const [observaciones, setObs]   = useState(respuesta.evaluacion?.observaciones ?? '');
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(!!respuesta.evaluacion);
  const [cardError, setCardError] = useState('');

  const handleStarChange = (v) => {
    setEstrellas(v);
    setSaved(false);
  };

  const guardar = async () => {
    if (!estrellas) return;
    setSaving(true); setCardError('');
    try {
      await client.post('/evaluaciones', {
        respuestaAudioId: respuesta.id,
        estrellas,
        observaciones,
      });
      setSaved(true);
    } catch (e) {
      setCardError(e.message);
    } finally { setSaving(false); }
  };

  return (
    <div className={`respuesta-card${saved ? ' evaluada' : ''}`}>
      <div className="respuesta-figura">
        {respuesta.figura.imagenUrl
          ? <img src={respuesta.figura.imagenUrl} alt={respuesta.figura.nombre} className="figura-thumb" />
          : <div className="figura-thumb-placeholder">🖼️</div>}
        <span className="respuesta-figura-nombre">{respuesta.figura.nombre}</span>
      </div>

      <div className="respuesta-audio-wrap">
        <audio controls src={respuesta.audioUrl} className="audio-player" preload="none" />
        {respuesta.duracion && (
          <span className="text-muted" style={{ fontSize: '12px' }}>{respuesta.duracion}s</span>
        )}
      </div>

      <div className="respuesta-eval">
        {cardError && (
          <div className="alert-error mb-4" style={{ fontSize: 12 }}>{cardError}</div>
        )}
        <div className="form-group" style={{ marginBottom: 8 }}>
          <label className="form-label">Evaluación</label>
          <StarRating value={estrellas} onChange={handleStarChange} disabled={saving} />
          {!estrellas && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Selecciona al menos una estrella para guardar
            </span>
          )}
        </div>
        <div className="form-group" style={{ marginBottom: 8 }}>
          <textarea
            className="form-textarea"
            style={{ minHeight: 60, fontSize: 13 }}
            placeholder="Observaciones (opcional)…"
            value={observaciones}
            onChange={(e) => { setObs(e.target.value); setSaved(false); }}
          />
        </div>
        <button
          className={`btn btn-sm ${saved ? 'btn-secondary' : 'btn-primary'}`}
          onClick={guardar}
          disabled={saving || !estrellas}
          title={!estrellas ? 'Selecciona una calificación de estrellas primero' : ''}
        >
          {saving ? 'Guardando…' : saved ? '✓ Guardado' : 'Guardar evaluación'}
        </button>
      </div>
    </div>
  );
}

export default function SesionDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sesion, setSesion]       = useState(null);
  const [obs, setObs]             = useState('');
  const [savingObs, setSavingObs] = useState(false);
  const [savedObs, setSavedObs]   = useState(false);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await client.get(`/sesiones/${id}`);
      setSesion(res.data);
      setObs(res.data.observaciones ?? '');
    } catch (e) { setError(e.message); }
    finally { if (!silent) setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const guardarObs = async () => {
    setSavingObs(true); setSavedObs(false); setError('');
    try {
      await client.patch(`/sesiones/${id}`, { observaciones: obs });
      setSavedObs(true);
      setTimeout(() => setSavedObs(false), 2500);
    } catch (e) { setError(e.message); }
    finally { setSavingObs(false); }
  };

  if (loading) return <div className="loading-text">Cargando sesión…</div>;
  if (!sesion)  return <div className="alert-error">{error}</div>;

  const terapia  = sesion.terapia;
  const paciente = terapia?.paciente;
  const fecha    = new Date(sesion.fecha).toLocaleDateString('es-MX', { dateStyle: 'long' });

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <button
            className="btn btn-secondary btn-sm mb-4"
            onClick={() => navigate(`/terapias/${terapia?.id}`)}
          >
            ← Volver a la terapia
          </button>
          <h1 className="page-title">Resumen de sesión</h1>
          <p className="page-sub">{terapia?.nombre} · {paciente?.nombre} · {fecha}</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate(`/sesiones/${id}/juego`)}
        >
          🎙 Continuar grabando
        </button>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {/* Observaciones de la sesión */}
      <div className="seccion mb-6">
        <h2 className="seccion-title" style={{ marginBottom: 12 }}>Observaciones generales</h2>
        <textarea
          className="form-textarea"
          value={obs}
          onChange={(e) => setObs(e.target.value)}
          placeholder="Notas del especialista sobre el desempeño general de la sesión…"
        />
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            className={`btn btn-sm ${savedObs ? 'btn-secondary' : 'btn-primary'}`}
            onClick={guardarObs}
            disabled={savingObs}
          >
            {savingObs ? 'Guardando…' : savedObs ? '✓ Notas guardadas' : 'Guardar notas'}
          </button>
        </div>
      </div>

      {/* Respuestas */}
      <div className="seccion">
        <div className="seccion-header">
          <div>
            <h2 className="seccion-title">📋 Respuestas y evaluaciones</h2>
            <p className="seccion-sub">
              {sesion.respuestas.length} de {terapia?.figuras?.length ?? 0} figuras grabadas
            </p>
          </div>
        </div>

        {sesion.respuestas.length === 0 ? (
          <p className="text-muted" style={{ fontSize: 13 }}>
            Sin respuestas grabadas. Inicia la sesión para comenzar a registrar.
          </p>
        ) : (
          <div className="respuestas-grid">
            {sesion.respuestas.map((r) => (
              <RespuestaCard key={r.id} respuesta={r} onSaved={load} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
