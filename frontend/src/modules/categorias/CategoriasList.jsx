import { useState, useEffect } from 'react';
import client from '../../api/client.js';

const emptyForm = { nombre: '' };

export default function CategoriasList() {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(null);
  const [form, setForm]       = useState(emptyForm);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  const load = async () => {
    setLoading(true);
    try { setRows((await client.get('/categorias')).data); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setError(''); setModal('create'); };
  const openEdit   = (row) => { setForm({ nombre: row.nombre }); setError(''); setModal(row); };
  const closeModal = () => { setModal(null); setError(''); };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      if (modal === 'create') await client.post('/categorias', form);
      else await client.put(`/categorias/${modal.id}`, form);
      closeModal(); load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
    try { await client.delete(`/categorias/${id}`); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categorías de Figuras</h1>
          <p className="page-sub">Agrupaciones de figuras terapéuticas (animales, objetos, alimentos…)</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nueva Categoría</button>
      </div>

      {error && !modal && <div className="alert-error mb-4">{error}</div>}

      {loading ? (
        <div className="loading-text">Cargando categorías...</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Figuras</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={4} className="empty-row">Sin categorías registradas</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id}>
                  <td className="text-muted">{row.id}</td>
                  <td><strong>{row.nombre}</strong></td>
                  <td><span className="badge badge-blue">{row._count.figuras}</span></td>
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
              {modal === 'create' ? 'Nueva Categoría' : `Editar — ${modal.nombre}`}
            </h2>
            {error && <div className="alert-error mb-4">{error}</div>}
            <div className="form-group">
              <label className="form-label">Nombre de la categoría</label>
              <input className="form-input" value={form.nombre}
                onChange={(e) => setForm({ nombre: e.target.value })}
                placeholder="Animales, Objetos del hogar, Alimentos…"
                autoFocus />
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
