import prisma from '../config/prisma.js';

export async function getAll(req, res, next) {
  try {
    const data = await prisma.especialista.findMany({
      orderBy: { nombre: 'asc' },
      include: { _count: { select: { pacientes: true } } },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getOne(req, res, next) {
  try {
    const data = await prisma.especialista.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: { pacientes: { orderBy: { nombre: 'asc' } } },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre?.trim() || !email?.trim() || !password?.trim())
      return res.status(400).json({ error: 'nombre, email y password son requeridos' });

    const data = await prisma.especialista.create({ data: { nombre, email, password } });
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const { nombre, email } = req.body;
    const data = await prisma.especialista.update({
      where: { id: Number(req.params.id) },
      data: { nombre, email },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.especialista.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) { next(err); }
}
