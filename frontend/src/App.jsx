import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import EspecialistasList from './modules/especialistas/EspecialistasList.jsx';
import PacientesList from './modules/pacientes/PacientesList.jsx';
import PacienteProgreso from './modules/pacientes/PacienteProgreso.jsx';
import CategoriasList from './modules/categorias/CategoriasList.jsx';
import FigurasList from './modules/figuras/FigurasList.jsx';
import TerapiasList from './modules/terapias/TerapiasList.jsx';
import TerapiaDetalle from './modules/terapias/TerapiaDetalle.jsx';
import JuegoTerapia from './modules/sesiones/JuegoTerapia.jsx';
import SesionDetalle from './modules/sesiones/SesionDetalle.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="especialistas" element={<EspecialistasList />} />
          <Route path="pacientes" element={<PacientesList />} />
          <Route path="pacientes/:id/progreso" element={<PacienteProgreso />} />
          <Route path="categorias" element={<CategoriasList />} />
          <Route path="figuras" element={<FigurasList />} />
          <Route path="terapias" element={<TerapiasList />} />
          <Route path="terapias/:id" element={<TerapiaDetalle />} />
          <Route path="sesiones/:id" element={<SesionDetalle />} />
          <Route path="sesiones/:id/juego" element={<JuegoTerapia />} />
          {/* Etapa 4: XAI y LLM */}
          {/* Etapa 5: Juego y Audio */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
