import prisma from '../config/prisma.js';

const includeDetalle = {
  terapia: {
    include: {
      paciente: { select: { id: true, nombre: true, areaDificultad: true } },
      figuras: { include: { figura: { include: { categoria: { select: { nombre: true } } } } } },
    },
  },
  respuestas: {
    include: {
      figura: { select: { id: true, nombre: true, imagenUrl: true } },
      evaluacion: true,
    },
    orderBy: { createdAt: 'asc' },
  },
  _count: { select: { respuestas: true } },
};

export async function getOne(req, res, next) {
  try {
    const data = await prisma.sesion.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: includeDetalle,
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { terapiaId, observaciones } = req.body;
    if (!terapiaId) return res.status(400).json({ error: 'terapiaId es requerido' });
    const data = await prisma.sesion.create({
      data: { terapiaId: Number(terapiaId), observaciones: observaciones?.trim() || null },
      include: includeDetalle,
    });
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const { observaciones } = req.body;
    const data = await prisma.sesion.update({
      where: { id: Number(req.params.id) },
      data: { observaciones: observaciones?.trim() || null },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.sesion.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) { next(err); }
}
