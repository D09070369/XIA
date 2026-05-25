import { Router } from 'express';
import { uploadAudio } from '../middlewares/upload.middleware.js';
import { create, remove } from '../controllers/audios.controller.js';

const router = Router();
router.post('/', uploadAudio, create);
router.delete('/:id', remove);
export default router;
