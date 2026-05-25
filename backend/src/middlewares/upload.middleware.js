import multer from 'multer';
import { join, dirname, extname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Figuras (imágenes) ────────────────────────
const figuraStorage = multer.diskStorage({
  destination: join(__dirname, '../../uploads/figuras'),
  filename: (_req, file, cb) => {
    cb(null, `figura-${Date.now()}${extname(file.originalname).toLowerCase()}`);
  },
});

export const uploadFigura = multer({
  storage: figuraStorage,
  fileFilter: (_req, file, cb) => {
    ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error('Solo se permiten imágenes (jpg, png, gif, webp)'));
  },
  limits: { fileSize: 5 * 1024 * 1024 },
}).single('imagen');

// ── Audios de sesión ──────────────────────────
const audioStorage = multer.diskStorage({
  destination: join(__dirname, '../../uploads/audios'),
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase() || '.webm';
    cb(null, `audio-${Date.now()}${ext}`);
  },
});

export const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: (_req, file, cb) => {
    file.mimetype.startsWith('audio/')
      ? cb(null, true)
      : cb(new Error('Solo se permiten archivos de audio'));
  },
  limits: { fileSize: 20 * 1024 * 1024 },
}).single('audio');
