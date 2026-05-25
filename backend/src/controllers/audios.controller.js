import { unlink } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import prisma from '../config/prisma.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function deleteAudioFile(audioUrl) {
  if (!audioUrl) return;
  try {
    await unlink(join(__dirname, '../../', audioUrl.replace(/^\//, '')));
  } catch { /* archivo ya eliminado */ }
}

export async function create(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'Se requiere archivo de audio' });
    const { sesionId, figuraId, duracion } = req.body;
    if (!sesionId || !figuraId)
      return res.status(400).json({ error: 'sesionId y figuraId son requeridos' });

    const data = await prisma.respuestaAudio.create({
      data: {
        audioUrl: `/uploads/audios/${req.file.filename}`,
        duracion: duracion ? Number(duracion) : null,
        sesionId: Number(sesionId),
        figuraId: Number(figuraId),
      },
      include: {
        figura: { select: { id: true, nombre: true, imagenUrl: true } },
        evaluacion: true,
      },
    });
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    const existing = await prisma.respuestaAudio.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
    });
    await prisma.respuestaAudio.delete({ where: { id: existing.id } });
    await deleteAudioFile(existing.audioUrl);
    res.status(204).send();
  } catch (err) { next(err); }
}
