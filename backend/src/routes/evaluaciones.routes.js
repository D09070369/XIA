import { Router } from 'express';
import { upsert, remove } from '../controllers/evaluaciones.controller.js';

const router = Router();
router.post('/', upsert);
router.delete('/:id', remove);
export default router;
