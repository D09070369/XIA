import prisma from '../config/prisma.js';

export async function getAll(req, res, next) {
  try {
    const data = await prisma.categoriaFigura.findMany({
      orderBy: { nombre: 'asc' },
      include: { _count: { select: { figuras: true } } },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { nombre } = req.body;
    if (!nombre?.trim()) return res.status(400).json({ error: 'nombre es requerido' });
    const data = await prisma.categoriaFigura.create({ data: { nombre: nombre.trim() } });
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const { nombre } = req.body;
    if (!nombre?.trim()) return res.status(400).json({ error: 'nombre es requerido' });
    const data = await prisma.categoriaFigura.update({
      where: { id: Number(req.params.id) },
      data: { nombre: nombre.trim() },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.categoriaFigura.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) { next(err); }
}
