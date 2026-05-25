import prisma from '../config/prisma.js';
import { generarExplicacionXAI } from '../services/xai.service.js';
import { generarConsignaLLM } from '../services/ollama.service.js';

const includeTerapiaCompleta = {
  paciente: true,
  figuras: { include: { figura: { include: { categoria: true } } } },
};

// GET /api/llm/terapia/:id/xai
export async function getXai(req, res, next) {
  try {
    const terapiaId = Number(req.params.id);
    const existing = await prisma.explicacionXAI.findFirst({
      where: { terapiaId },
      orderBy: { createdAt: 'desc' },
    });
    if (existing) return res.json(existing);

    // Primera vez: generar y persistir
    const terapia = await prisma.terapia.findUniqueOrThrow({ where: { id: terapiaId }, include: includeTerapiaCompleta });
    const result = generarExplicacionXAI(terapia);
    const saved = await prisma.explicacionXAI.create({
      data: {
        reglasActivadas: JSON.stringify(result.reglasActivadas),
        actividadRecomendada: result.actividadRecomendada,
        justificacion: result.justificacion,
        terapiaId,
      },
    });
    res.json(saved);
  } catch (err) { next(err); }
}

// POST /api/llm/terapia/:id/xai  — regenerar forzado
export async function regenerarXai(req, res, next) {
  try {
    const terapiaId = Number(req.params.id);
    const terapia = await prisma.terapia.findUniqueOrThrow({ where: { id: terapiaId }, include: includeTerapiaCompleta });
    const result = generarExplicacionXAI(terapia);
    const saved = await prisma.explicacionXAI.create({
      data: {
        reglasActivadas: JSON.stringify(result.reglasActivadas),
        actividadRecomendada: result.actividadRecomendada,
        justificacion: result.justificacion,
        terapiaId,
      },
    });
    res.status(201).json(saved);
  } catch (err) { next(err); }
}

// GET /api/llm/terapia/:id/recomendaciones
export async function getRecomendaciones(req, res, next) {
  try {
    const data = await prisma.recomendacionLLM.findMany({
      where: { terapiaId: Number(req.params.id) },
      orderBy: { createdAt: 'desc' },
    });
    res.json(data);
  } catch (err) { next(err); }
}

// POST /api/llm/terapia/:id/recomendar  — llamada a Ollama
export async function generarRecomendacion(req, res, next) {
  try {
    const terapiaId = Number(req.params.id);
    const terapia = await prisma.terapia.findUniqueOrThrow({ where: { id: terapiaId }, include: includeTerapiaCompleta });
    const xaiResult = generarExplicacionXAI(terapia);

    const consigna = await generarConsignaLLM({
      paciente: terapia.paciente,
      terapia,
      recomendacionesXai: xaiResult.recomendaciones,
    });

    const saved = await prisma.recomendacionLLM.create({
      data: {
        consigna,
        objetivoTerapeutico: terapia.objetivoTerapeutico,
        nivelDificultad: terapia.paciente.nivelDificultad,
        justificacion: xaiResult.recomendaciones.join('\n'),
        terapiaId,
      },
    });
    res.status(201).json(saved);
  } catch (err) { next(err); }
}

// PATCH /api/llm/recomendaciones/:id/aprobar
export async function aprobarRecomendacion(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { aprobadaEspecialista } = req.body;
    const data = await prisma.recomendacionLLM.update({
      where: { id },
      data: { aprobadaEspecialista: Boolean(aprobadaEspecialista) },
    });
    res.json(data);
  } catch (err) { next(err); }
}
