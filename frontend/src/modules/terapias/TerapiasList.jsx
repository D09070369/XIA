import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client.js';

const emptyForm = { nombre: '', objetivoTerapeutico: '', pacienteId: '', figuraIds: [] };

export default function TerapiasList() {
  const navigate = useNavigate();
  const [rows, setRows]       = useState([]);
  const [pacientes, setPacs]  = useState([]);
  const [figuras, setFigs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null);
  const [form, setForm]       = useState(emptyForm);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [ts, ps, fs] = await Promise.all([
        client.get('/terapias'),
        client.get('/pacientes'),
        client.get('/figuras'),
      ]);
      setRows(ts.data); setPacs(ps.data); setFigs(fs.data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ ...emptyForm, pacienteId: pacientes[0]?.id ?? '' });
    setError(''); setModal('create');
  };

  const openEdit = (row) => {
    setForm({
      nombre: row.nombre,
      objetivoTerapeutico: row.objetivoTerapeutico,
      pacienteId: String(row.paciente.id),
      figuraIds: row.figuras.map((tf) => tf.figura.id),
    });
    setError(''); setModal(row);
  };

  const closeModal = () => { setModal(null); setError(''); };

  const toggleFigura = (id) => {
    setForm((f) => ({
      ...f,
      figuraIds: f.figuraIds.includes(id)
        ? f.figuraIds.filter((x) => x !== id)
        : [...f.figuraIds, id],
    }));
  };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const payload = { ...form, pacienteId: Number(form.pacienteId) };
      if (modal === 'create') await client.post('/terapias', payload);
      else await client.put(`/terapias/${modal.id}`, payload);
      closeModal(); load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar la terapia "${nombre}"?`)) return;
    try { await client.delete(`/terapias/${id}`); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Terapias</h1>
          <p className="page-sub">Planes terapéuticos personalizados por paciente</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nueva Terapia</button>
      </div>

      {error && !modal && <div className="alert-error mb-4">{error}</div>}

      {loading ? (
        <div className="loading-text">Cargando terapias...</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Objetivo terapéutico</th>
                <th>Paciente</th>
                <th>Figuras</th>
                <th>Sesiones</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="empty-row">Sin terapias · Crea la primera terapia con el botón "+ Nueva Terapia"</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.nombre}</strong></td>
                  <td className="text-muted objetivo-cell">{row.objetivoTerapeutico}</td>
                  <td>{row.paciente.nombre}</td>
                  <td>
                    <div className="figuras-mini">
                      {row.figuras.slice(0, 4).map((tf) => (
                        tf.figura.imagenUrl
                          ? <img key={tf.figura.id} src={tf.figura.imagenUrl}
                              alt={tf.figura.nombre} className="figura-mini-thumb"
                              title={tf.figura.nombre} />
                          : <span key={tf.figura.id} className="figura-mini-dot" title={tf.figura.nombre}>
                              {tf.figura.nombre.charAt(0)}
                            </span>
                      ))}
                      {row.figuras.length > 4 && (
                        <span className="figura-mini-more">+{row.figuras.length - 4}</span>
                      )}
                    </div>
                  </td>
                  <td><span className="badge badge-green">{row._count.sesiones}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-primary btn-sm" onClick={() => navigate(`/terapias/${row.id}`)}>Ver IA</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(row)}>Editar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(row.id, row.nombre)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal modal-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {modal === 'create' ? 'Nueva Terapia' : `Editar — ${modal.nombre}`}
            </h2>
            {error && <div className="alert-error mb-4">{error}</div>}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nombre de la terapia</label>
                <input className="form-input" value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                  placeholder="Terapia Fonológica Nivel 1" />
              </div>
              <div className="form-group">
                <label className="form-label">Paciente</label>
                <select className="form-select" value={form.pacienteId}
                  onChange={(e) => setForm((f) => ({ ...f, pacienteId: e.target.value }))}>
                  <option value="">— Seleccionar —</option>
                  {pacientes.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre} ({p.areaDificultad})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Objetivo terapéutico</label>
              <textarea className="form-textarea" value={form.objetivoTerapeutico}
                onChange={(e) => setForm((f) => ({ ...f, objetivoTerapeutico: e.target.value }))}
                placeholder="Mejorar la producción del fonema /s/ en posición inicial de sílaba…" />
            </div>

            <div className="form-group">
              <label className="form-label">
                Figuras asignadas{' '}
                <span className="badge badge-blue">{form.figuraIds.length} seleccionadas</span>
              </label>
              {figuras.length === 0 ? (
                <p className="text-muted" style={{fontSize:'13px'}}>
                  No hay figuras. Crea figuras primero desde el módulo "Figuras".
                </p>
              ) : (
                <div className="figuras-selector">
                  {figuras.map((fig) => {
                    const sel = form.figuraIds.includes(fig.id);
                    return (
                      <button
                        key={fig.id}
                        type="button"
                        className={`figura-card${sel ? ' selected' : ''}`}
                        onClick={() => toggleFigura(fig.id)}
                      >
                        {fig.imagenUrl
                          ? <img src={fig.imagenUrl} alt={fig.nombre} className="figura-card-img" />
                          : <div className="figura-card-placeholder">🖼️</div>}
                        <span className="figura-card-name">{fig.nombre}</span>
                        <span className="figura-card-cat">{fig.categoria.nombre}</span>
                        {sel && <span className="figura-card-check">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar Terapia'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
