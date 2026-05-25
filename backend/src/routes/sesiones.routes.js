import { Router } from 'express';
import { getOne, create, update, remove } from '../controllers/sesiones.controller.js';

const router = Router();
router.post('/', create);
router.get('/:id', getOne);
router.patch('/:id', update);
router.delete('/:id', remove);
export default router;
