import { Outlet, NavLink } from 'react-router-dom';

const navItems = [
  { to: '/',             label: 'Dashboard',    icon: '🏠', end: true },
  { to: '/especialistas',label: 'Especialistas', icon: '👩‍⚕️' },
  { to: '/pacientes',    label: 'Pacientes',     icon: '👤' },
  { to: '/terapias',     label: 'Terapias',      icon: '🧩' },
  { to: '/figuras',      label: 'Figuras',       icon: '🖼️' },
  { to: '/categorias',   label: 'Categorías',    icon: '🗂️' },
];

export default function Layout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">🧠</div>
          <div>
            <div className="brand-name">Sistema TEL</div>
            <div className="brand-sub">Terapias de Lenguaje</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="badge-xai">XAI + LLM</div>
          <div className="footer-sub">UAT · FIT 2026</div>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
