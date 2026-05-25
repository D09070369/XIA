import prisma from '../config/prisma.js';

export async function getAll(req, res, next) {
  try {
    const data = await prisma.paciente.findMany({
      orderBy: { nombre: 'asc' },
      include: {
        especialista: { select: { id: true, nombre: true } },
        _count: { select: { terapias: true } },
      },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function getOne(req, res, next) {
  try {
    const data = await prisma.paciente.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: {
        especialista: { select: { id: true, nombre: true } },
        terapias: { orderBy: { createdAt: 'desc' } },
      },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { nombre, fechaNacimiento, edad, escolaridad, areaDificultad, nivelDificultad, intereses, especialistaId } = req.body;

    if (!nombre?.trim() || !fechaNacimiento || !edad || !escolaridad?.trim() || !areaDificultad || !nivelDificultad || !especialistaId)
      return res.status(400).json({ error: 'Faltan campos requeridos' });

    const data = await prisma.paciente.create({
      data: {
        nombre,
        fechaNacimiento: new Date(fechaNacimiento),
        edad: Number(edad),
        escolaridad,
        areaDificultad,
        nivelDificultad,
        intereses: intereses?.trim() || null,
        especialistaId: Number(especialistaId),
      },
    });
    res.status(201).json(data);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const { nombre, fechaNacimiento, edad, escolaridad, areaDificultad, nivelDificultad, intereses, especialistaId } = req.body;

    const data = await prisma.paciente.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(nombre && { nombre }),
        ...(fechaNacimiento && { fechaNacimiento: new Date(fechaNacimiento) }),
        ...(edad && { edad: Number(edad) }),
        ...(escolaridad && { escolaridad }),
        ...(areaDificultad && { areaDificultad }),
        ...(nivelDificultad && { nivelDificultad }),
        intereses: intereses?.trim() || null,
        ...(especialistaId && { especialistaId: Number(especialistaId) }),
      },
    });
    res.json(data);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    await prisma.paciente.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function getProgreso(req, res, next) {
  try {
    const data = await prisma.paciente.findUniqueOrThrow({
      where: { id: Number(req.params.id) },
      include: {
        especialista: { select: { nombre: true } },
        terapias: {
          orderBy: { createdAt: 'asc' },
          include: {
            figuras: { include: { figura: { select: { nombre: true } } } },
            sesiones: {
              orderBy: { fecha: 'asc' },
              include: {
                respuestas: {
                  include: { evaluacion: true },
                },
                _count: { select: { respuestas: true } },
              },
            },
            _count: { select: { sesiones: true } },
          },
        },
      },
    });

    // Calcular media de estrellas por sesión en el servidor
    const terapiasConMedia = data.terapias.map((t) => ({
      ...t,
      sesiones: t.sesiones.map((s) => {
        const evals = s.respuestas.map((r) => r.evaluacion?.estrellas).filter(Boolean);
        const media = evals.length
          ? Math.round((evals.reduce((a, b) => a + b, 0) / evals.length) * 10) / 10
          : null;
        return { ...s, mediaEstrellas: media };
      }),
    }));

    res.json({ ...data, terapias: terapiasConMedia });
  } catch (err) { next(err); }
}
