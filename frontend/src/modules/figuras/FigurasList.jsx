import { useState, useEffect, useRef } from 'react';
import client from '../../api/client.js';

const emptyForm = { nombre: '', categoriaId: '', imagenFile: null, preview: null };

export default function FigurasList() {
  const [rows, setRows]         = useState([]);
  const [cats, setCats]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null);
  const [form, setForm]         = useState(emptyForm);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');
  const fileRef                 = useRef();

  const load = async () => {
    setLoading(true);
    try {
      const [figs, cats] = await Promise.all([
        client.get('/figuras'),
        client.get('/categorias'),
      ]);
      setRows(figs.data);
      setCats(cats.data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm({ ...emptyForm, categoriaId: cats[0]?.id ?? '' });
    setError(''); setModal('create');
  };

  const openEdit = (row) => {
    setForm({ nombre: row.nombre, categoriaId: String(row.categoriaId), imagenFile: null, preview: row.imagenUrl });
    setError(''); setModal(row);
  };

  const closeModal = () => {
    if (form.preview && form.imagenFile) URL.revokeObjectURL(form.preview);
    setModal(null); setError('');
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (form.preview && form.imagenFile) URL.revokeObjectURL(form.preview);
    setForm((f) => ({ ...f, imagenFile: file, preview: URL.createObjectURL(file) }));
  };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const fd = new FormData();
      fd.append('nombre', form.nombre);
      fd.append('categoriaId', form.categoriaId);
      if (form.imagenFile) fd.append('imagen', form.imagenFile);

      if (modal === 'create') await client.post('/figuras', fd);
      else await client.put(`/figuras/${modal.id}`, fd);
      closeModal(); load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar la figura "${nombre}"?`)) return;
    try { await client.delete(`/figuras/${id}`); load(); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Figuras Terapéuticas</h1>
          <p className="page-sub">Imágenes usadas en las sesiones de terapia</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Nueva Figura</button>
      </div>

      {error && !modal && <div className="alert-error mb-4">{error}</div>}

      {loading ? (
        <div className="loading-text">Cargando figuras...</div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={4} className="empty-row">Sin figuras registradas</td></tr>
              ) : rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    {row.imagenUrl
                      ? <img src={row.imagenUrl} alt={row.nombre} className="figura-thumb" />
                      : <div className="figura-thumb-placeholder">🖼️</div>}
                  </td>
                  <td><strong>{row.nombre}</strong></td>
                  <td><span className="badge badge-purple">{row.categoria.nombre}</span></td>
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
              {modal === 'create' ? 'Nueva Figura' : `Editar — ${modal.nombre}`}
            </h2>
            {error && <div className="alert-error mb-4">{error}</div>}

            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                placeholder="Perro, Gato, Manzana…" />
            </div>

            <div className="form-group">
              <label className="form-label">Categoría</label>
              <select className="form-select" value={form.categoriaId}
                onChange={(e) => setForm((f) => ({ ...f, categoriaId: e.target.value }))}>
                <option value="">— Seleccionar —</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Imagen {modal !== 'create' && '(dejar vacío para mantener la actual)'}
              </label>
              <input ref={fileRef} type="file" accept="image/*" className="form-input"
                onChange={handleFile} style={{ padding: '6px 12px' }} />
              {form.preview && (
                <div className="img-preview-wrap">
                  <img src={form.preview} alt="preview" className="img-preview" />
                </div>
              )}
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
