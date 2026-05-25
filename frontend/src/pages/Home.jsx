import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client.js';

export default function Home() {
  const navigate = useNavigate();
  const [server, setServer]   = useState({ loading: true, ok: false });
  const [stats, setStats]     = useState(null);
  const [loadStats, setLoadS] = useState(true);

  useEffect(() => {
    client.get('/health')
      .then(() => setServer({ loading: false, ok: true }))
      .catch(() => setServer({ loading: false, ok: false }));

    client.get('/dashboard')
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoadS(false));
  }, []);

  const statCards = [
    { icon: '👤', label: 'Pacientes',     value: stats?.pacientes     ?? '—', to: '/pacientes' },
    { icon: '🧩', label: 'Terapias',      value: stats?.terapias      ?? '—', to: '/terapias' },
    { icon: '🎙',  label: 'Sesiones',      value: stats?.sesiones      ?? '—', to: null },
    { icon: '⭐',  label: 'Media estrellas',
      value: stats?.mediaEstrellas != null ? `${stats.mediaEstrellas} / 5` : '—',
      to: null },
  ];

  return (
    <div className="page">
      {/* Encabezado */}
      <h1 className="page-title">Dashboard</h1>
      <p className="page-sub">
        Sistema de IA Explicable + LLM para Terapias de Lenguaje · UAT FIT 2026
      </p>

      {/* Estado del servidor */}
      <div className={`server-banner ${server.loading ? 'loading' : server.ok ? 'ok' : 'error'} mb-6`}>
        <span>{server.loading ? '⏳' : server.ok ? '✅' : '❌'}</span>
        <span>
          {server.loading
            ? 'Conectando con el servidor…'
            : server.ok
            ? 'Servidor activo · API en línea'
            : 'Sin conexión al servidor — verifica que el backend esté corriendo'}
        </span>
      </div>

      {/* Estadísticas reales */}
      <div className="section-title">Estadísticas del sistema</div>
      <div className="stat-grid mb-6">
        {statCards.map((c) => (
          <button
            key={c.label}
            className={`stat-card${c.to ? ' clickable' : ''}`}
            onClick={() => c.to && navigate(c.to)}
            disabled={!c.to}
          >
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-value">
              {loadStats ? <span className="stat-skeleton" /> : c.value}
            </div>
            <div className="stat-label">{c.label}</div>
          </button>
        ))}
      </div>

      {/* Módulos activos */}
      <div className="section-title">Módulos activos</div>
      <div className="modulos-grid mb-6">
        <div className="modulo-card xai">
          <div className="modulo-icon">🔍</div>
          <div>
            <div className="modulo-nombre">Motor XAI</div>
            <div className="modulo-desc">5 reglas interpretables · Justificación transparente por terapia</div>
          </div>
        </div>
        <div className="modulo-card llm">
          <div className="modulo-icon">🤖</div>
          <div>
            <div className="modulo-nombre">LLM Local</div>
            <div className="modulo-desc">Ollama · LLaMA 3.2 (3B) · 100 % en red local · Sin envío de datos</div>
          </div>
        </div>
        <div className="modulo-card audio">
          <div className="modulo-icon">🎙</div>
          <div>
            <div className="modulo-nombre">Registro de audio</div>
            <div className="modulo-desc">MediaRecorder API · Evaluación manual por estrellas del especialista</div>
          </div>
        </div>
      </div>

      {/* Últimas sesiones */}
      {stats?.ultimasSesiones?.length > 0 && (
        <>
          <div className="section-title">Últimas sesiones</div>
          <div className="table-container mb-6">
            <table>
              <thead>
                <tr>
                  <th>Terapia</th>
                  <th>Paciente</th>
                  <th>Fecha</th>
                  <th>Respuestas</th>
                </tr>
              </thead>
              <tbody>
                {stats.ultimasSesiones.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.terapia.nombre}</strong></td>
                    <td className="text-muted">{s.terapia.paciente.nombre}</td>
                    <td className="text-muted">
                      {new Date(s.fecha).toLocaleDateString('es-MX', { dateStyle: 'medium' })}
                    </td>
                    <td><span className="badge badge-blue">{s._count.respuestas}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Acerca del sistema */}
      <div className="section-title">Sobre el sistema</div>
      <div className="about-grid">
        <div className="about-card">
          <h3>¿Qué hace?</h3>
          <p>
            Apoya a especialistas en terapia del lenguaje en la planificación de intervenciones
            personalizadas para niños con Trastorno Específico del Lenguaje (TEL).
          </p>
        </div>
        <div className="about-card">
          <h3>¿Cómo funciona?</h3>
          <p>
            El motor XAI recomienda actividades con reglas auditables. El módulo LLM genera
            consignas terapéuticas adaptadas al perfil del niño, sujetas a aprobación del especialista.
          </p>
        </div>
        <div className="about-card">
          <h3>¿Qué NO hace?</h3>
          <p>
            No diagnostica TEL. No reemplaza al especialista. No realiza reconocimiento
            automático de voz. La calificación siempre es manual y humana.
          </p>
        </div>
      </div>
    </div>
  );
}
