import { useState, useEffect } from 'react';
import client from '../../api/client.js';

const emptyForm = { nombre: '', email: '', password: '' };

export default function EspecialistasList() {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null); // null | 'create' | {id, nombre, email}
  const [form, setForm]       = useState(emptyForm);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  const load = async () => {
    setLoading(true);
    try { setRows((await client.get('/especialistas')).data); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setError(''); setModal('create'); };
  const openEdit   = (row) => { setForm({ nombre: row.nombre, email: row.email, password: '' }); setError(''); setModal(row); };
  const closeModal = () => { setModal(null); setError(''); };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      if (modal === 'create') await client.post('/especialistas', form);
      else await client.put(`/especialistas/${modal.id}`, { nombre: form.nombre, email: form.email });
      closeModal(); load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar a "${nombre}"? Se eliminarán también sus pacientes.`)) return;
    try { await client.delete(`/especialistas/${id}`); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Especialistas</h1>
          <p className="page-sub">Terapeutas de lenguaje registrados en el sistema</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Especialista</button>
      </div>

      {error && !modal && <div className="alert-error mb-4">{error}</div>}

      {loading ? (
        <div className="loading-text">Cargando especialistas...</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Pacientes</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="empty-row">Sin especialistas registrados</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id}>
                  <td className="text-muted">{row.id}</td>
                  <td><strong>{row.nombre}</strong></td>
                  <td className="text-muted">{row.email}</td>
                  <td><span className="badge badge-blue">{row._count.pacientes}</span></td>
                  <td>
                    <div className="flex gap-2">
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
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">
              {modal === 'create' ? 'Nuevo Especialista' : `Editar — ${modal.nombre}`}
            </h2>
            {error && <div className="alert-error mb-4">{error}</div>}

            <div className="form-group">
              <label className="form-label">Nombre completo</label>
              <input className="form-input" value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Dra. Ana López García" />
            </div>
            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className="form-input" type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="ana@clinica.mx" />
            </div>
            {modal === 'create' && (
              <div className="form-group">
                <label className="form-label">Contraseña</label>
                <input className="form-input" type="password" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
            )}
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
