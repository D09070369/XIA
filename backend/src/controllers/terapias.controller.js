import prisma from '../config/prisma.js';

const includeDetalle = {
  paciente: { select: { id: true, nombre: true, areaDificultad: true, nivelDificultad: true } },
  figuras: { include: { figura: { include: { categoria: { select: { nombre: true } } } } } },
  _count: { select: { sesiones: true } },
};

export async function getAll(req, res, next) {
  try {
    const where = req.query.pacienteId ? { pacienteId: Number(req.query.pacienteId) } : undefined;
    const data = await prisma.terapia.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: includeDetalle,
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getOne(req, res, next) {
  try {
    const data = await prisma.terapia.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: {
        ...includeDetalle,
        sesiones: {
          orderBy: { fecha: 'desc' },
          include: { _count: { select: { respuestas: true } } },
        },
      },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { nombre, objetivoTerapeutico, pacienteId, figuraIds } = req.body;
    if (!nombre?.trim() || !objetivoTerapeutico?.trim() || !pacienteId)
      return res.status(400).json({ error: 'nombre, objetivoTerapeutico y pacienteId son requeridos' });

    const ids = Array.isArray(figuraIds) ? figuraIds.map(Number) : [];

    const data = await prisma.$transaction(async (tx) => {
      const t = await tx.terapia.create({
        data: { nombre: nombre.trim(), objetivoTerapeutico: objetivoTerapeutico.trim(), pacienteId: Number(pacienteId) },
      });
      if (ids.length) {
        await tx.terapiaFigura.createMany({
          data: ids.map((fid) => ({ terapiaId: t.id, figuraId: fid })),
        });
      }
      return tx.terapia.findUnique({ where: { id: t.id }, include: includeDetalle });
    });

    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { nombre, objetivoTerapeutico, figuraIds } = req.body;
    const ids = Array.isArray(figuraIds) ? figuraIds.map(Number) : [];

    const data = await prisma.$transaction(async (tx) => {
      await tx.terapia.update({
        where: { id },
        data: {
          ...(nombre && { nombre: nombre.trim() }),
          ...(objetivoTerapeutico && { objetivoTerapeutico: objetivoTerapeutico.trim() }),
        },
      });
      await tx.terapiaFigura.deleteMany({ where: { terapiaId: id } });
      if (ids.length) {
        await tx.terapiaFigura.createMany({
          data: ids.map((fid) => ({ terapiaId: id, figuraId: fid })),
        });
      }
      return tx.terapia.findUnique({ where: { id }, include: includeDetalle });
    });

    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.terapia.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) { next(err); }
}
