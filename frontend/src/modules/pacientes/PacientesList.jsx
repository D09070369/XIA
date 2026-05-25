import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client.js';

const AREAS = [
  { value: 'fonologia',      label: 'Fonología' },
  { value: 'morfosintaxis',  label: 'Morfosintaxis' },
  { value: 'pragmatica',     label: 'Pragmática' },
];
const NIVELES = [
  { value: 'bajo',   label: 'Bajo' },
  { value: 'medio',  label: 'Medio' },
  { value: 'alto',   label: 'Alto' },
];

const areaLabel  = (v) => AREAS.find((a) => a.value === v)?.label  || v;
const nivelLabel = (v) => NIVELES.find((n) => n.value === v)?.label || v;

const areaBadge  = { fonologia: 'badge-blue', morfosintaxis: 'badge-purple', pragmatica: 'badge-green' };
const nivelBadge = { bajo: 'badge-green', medio: 'badge-blue', alto: 'badge-red' };

const toDateInput = (d) => (d ? new Date(d).toISOString().split('T')[0] : '');

const emptyForm = {
  nombre: '', fechaNacimiento: '', edad: '', escolaridad: '',
  areaDificultad: 'fonologia', nivelDificultad: 'medio',
  intereses: '', especialistaId: '',
};

export default function PacientesList() {
  const navigate = useNavigate();
  const [rows, setRows]             = useState([]);
  const [especialistas, setEsp]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(null);
  const [form, setForm]             = useState(emptyForm);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [pacs, esps] = await Promise.all([
        client.get('/pacientes'),
        client.get('/especialistas'),
      ]);
      setRows(pacs.data);
      setEsp(esps.data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ ...emptyForm, especialistaId: especialistas[0]?.id ?? '' });
    setError(''); setModal('create');
  };

  const openEdit = (row) => {
    setForm({
      nombre:          row.nombre,
      fechaNacimiento: toDateInput(row.fechaNacimiento),
      edad:            String(row.edad),
      escolaridad:     row.escolaridad,
      areaDificultad:  row.areaDificultad,
      nivelDificultad: row.nivelDificultad,
      intereses:       row.intereses ?? '',
      especialistaId:  String(row.especialista.id),
    });
    setError(''); setModal(row);
  };

  const closeModal = () => { setModal(null); setError(''); };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const payload = { ...form, edad: Number(form.edad), especialistaId: Number(form.especialistaId) };
      if (modal === 'create') await client.post('/pacientes', payload);
      else await client.put(`/pacientes/${modal.id}`, payload);
      closeModal(); load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar a "${nombre}"? Se eliminarán también sus terapias y sesiones.`)) return;
    try { await client.delete(`/pacientes/${id}`); load(); }
    catch (e) { setError(e.message); }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pacientes</h1>
          <p className="page-sub">Niños registrados con Trastorno Específico del Lenguaje</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Paciente</button>
      </div>

      {error && !modal && <div className="alert-error mb-4">{error}</div>}

      {loading ? (
        <div className="loading-text">Cargando pacientes...</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Edad</th>
                <th>Área de dificultad</th>
                <th>Nivel</th>
                <th>Especialista</th>
                <th>Terapias</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={7} className="empty-row">Sin pacientes registrados</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.nombre}</strong>
                    {row.intereses && <div className="text-muted text-xs">{row.intereses}</div>}
                  </td>
                  <td>{row.edad} años</td>
                  <td>
                    <span className={`badge ${areaBadge[row.areaDificultad] || 'badge-blue'}`}>
                      {areaLabel(row.areaDificultad)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${nivelBadge[row.nivelDificultad] || 'badge-blue'}`}>
                      {nivelLabel(row.nivelDificultad)}
                    </span>
                  </td>
                  <td className="text-muted">{row.especialista.nombre}</td>
                  <td><span className="badge badge-blue">{row._count.terapias}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-primary btn-sm" onClick={() => navigate(`/pacientes/${row.id}/progreso`)}>Progreso</button>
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
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {modal === 'create' ? 'Nuevo Paciente' : `Editar — ${modal.nombre}`}
            </h2>
            {error && <div className="alert-error mb-4">{error}</div>}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nombre completo</label>
                <input className="form-input" value={form.nombre}
                  onChange={(e) => set('nombre', e.target.value)} placeholder="Carlos Ramírez" />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de nacimiento</label>
                <input className="form-input" type="date" value={form.fechaNacimiento}
                  onChange={(e) => set('fechaNacimiento', e.target.value)} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Edad</label>
                <input className="form-input" type="number" min="1" max="18" value={form.edad}
                  onChange={(e) => set('edad', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Escolaridad</label>
                <input className="form-input" value={form.escolaridad}
                  onChange={(e) => set('escolaridad', e.target.value)} placeholder="4to Primaria" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Área de dificultad</label>
                <select className="form-select" value={form.areaDificultad}
                  onChange={(e) => set('areaDificultad', e.target.value)}>
                  {AREAS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Nivel de dificultad</label>
                <select className="form-select" value={form.nivelDificultad}
                  onChange={(e) => set('nivelDificultad', e.target.value)}>
                  {NIVELES.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Intereses (opcional)</label>
                <input className="form-input" value={form.intereses}
                  onChange={(e) => set('intereses', e.target.value)} placeholder="dinosaurios, fútbol" />
              </div>
              <div className="form-group">
                <label className="form-label">Especialista asignado</label>
                <select className="form-select" value={form.especialistaId}
                  onChange={(e) => set('especialistaId', e.target.value)}>
                  <option value="">— Seleccionar —</option>
                  {especialistas.map((e) => (
                    <option key={e.id} value={e.id}>{e.nombre}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
