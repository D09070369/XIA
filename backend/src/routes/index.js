import especialistasRouter from './especialistas.routes.js';
import pacientesRouter from './pacientes.routes.js';
import categoriasRouter from './categorias.routes.js';
import figurasRouter from './figuras.routes.js';
import terapiasRouter from './terapias.routes.js';
import sesionesRouter from './sesiones.routes.js';
import audiosRouter from './audios.routes.js';
import evaluacionesRouter from './evaluaciones.routes.js';
import llmRouter from './llm.routes.js';
import { getStats } from '../controllers/dashboard.controller.js';

export function setupRoutes(app) {
  app.get('/api/dashboard', getStats);
  app.use('/api/especialistas', especialistasRouter);
  app.use('/api/pacientes', pacientesRouter);
  app.use('/api/categorias', categoriasRouter);
  app.use('/api/figuras', figurasRouter);
  app.use('/api/terapias', terapiasRouter);
  app.use('/api/sesiones', sesionesRouter);
  app.use('/api/audios', audiosRouter);
  app.use('/api/evaluaciones', evaluacionesRouter);
  app.use('/api/llm', llmRouter);
}
