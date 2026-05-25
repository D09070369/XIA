import prisma from '../config/prisma.js';

export async function getStats(req, res, next) {
  try {
    const [nPacientes, nTerapias, nSesiones, evalStats, ultimasSesiones] = await Promise.all([
      prisma.paciente.count(),
      prisma.terapia.count(),
      prisma.sesion.count(),
      prisma.evaluacion.aggregate({ _avg: { estrellas: true }, _count: true }),
      prisma.sesion.findMany({
        take: 5,
        orderBy: { fecha: 'desc' },
        include: {
          terapia: {
            select: {
              nombre: true,
              paciente: { select: { nombre: true } },
            },
          },
          _count: { select: { respuestas: true } },
        },
      }),
    ]);

    res.json({
      pacientes:     nPacientes,
      terapias:      nTerapias,
      sesiones:      nSesiones,
      evaluaciones:  evalStats._count,
      mediaEstrellas: evalStats._avg.estrellas
        ? Math.round(evalStats._avg.estrellas * 10) / 10
        : null,
      ultimasSesiones,
    });
  } catch (err) { next(err); }
}
