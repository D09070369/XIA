import prisma from '../config/prisma.js';

export async function upsert(req, res, next) {
  try {
    const { respuestaAudioId, estrellas, observaciones } = req.body;
    if (!respuestaAudioId || !estrellas)
      return res.status(400).json({ error: 'respuestaAudioId y estrellas son requeridos' });

    const stars = Number(estrellas);
    if (stars < 1 || stars > 5)
      return res.status(400).json({ error: 'estrellas debe ser un valor entre 1 y 5' });

    // upsert: crear o actualizar según si ya existe evaluación para esta respuesta
    const data = await prisma.evaluacion.upsert({
      where: { respuestaAudioId: Number(respuestaAudioId) },
      update: { estrellas: stars, observaciones: observaciones?.trim() || null },
      create: {
        estrellas: stars,
        observaciones: observaciones?.trim() || null,
        respuestaAudioId: Number(respuestaAudioId),
      },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.evaluacion.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) { next(err); }
}
