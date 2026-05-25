import { Router } from 'express';
import { getAll, getOne, create, update, remove, getProgreso } from '../controllers/pacientes.controller.js';

const router = Router();
router.get('/', getAll);
router.get('/:id/progreso', getProgreso);
router.get('/:id', getOne);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);
export default router;
