import multer from 'multer';
import { Prisma } from '@prisma/client';

export function errorMiddleware(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Imagen demasiado grande (máx 5 MB)' : err.message;
    return res.status(400).json({ error: msg });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Registro no encontrado' });
    if (err.code === 'P2002') return res.status(409).json({ error: 'Ya existe un registro con esos datos' });
    if (err.code === 'P2003') return res.status(400).json({ error: 'Referencia inválida (clave foránea)' });
  }
  const status = err.status || 500;
  const message = err.message || 'Error interno del servidor';
  if (status >= 500) console.error(`[ERROR ${status}]`, err);
  res.status(status).json({ error: message });
}
