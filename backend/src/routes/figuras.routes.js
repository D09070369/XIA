import { Router } from 'express';
import { getAll, getOne, create, update, remove } from '../controllers/figuras.controller.js';
import { uploadFigura } from '../middlewares/upload.middleware.js';

const router = Router();
router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', uploadFigura, create);
router.put('/:id', uploadFigura, update);
router.delete('/:id', remove);
export default router;
