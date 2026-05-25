import { Router } from 'express';
import {
  getXai,
  regenerarXai,
  getRecomendaciones,
  generarRecomendacion,
  aprobarRecomendacion,
} from '../controllers/llm.controller.js';

const router = Router();

router.get('/terapia/:id/xai', getXai);
router.post('/terapia/:id/xai', regenerarXai);
router.get('/terapia/:id/recomendaciones', getRecomendaciones);
router.post('/terapia/:id/recomendar', generarRecomendacion);
router.patch('/recomendaciones/:id/aprobar', aprobarRecomendacion);

export default router;
