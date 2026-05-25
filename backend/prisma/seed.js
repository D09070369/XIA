import { PrismaClient } from '@prisma/client';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const prisma = new PrismaClient();

// Asegurar que existan los directorios de uploads
function ensureDirs() {
  const dirs = ['uploads/audios', 'uploads/figuras'];
  for (const d of dirs) {
    const p = join(__dirname, '..', d);
    if (!existsSync(p)) mkdirSync(p, { recursive: true });
  }
  // Archivo placeholder de audio (para datos demo)
  const ph = join(__dirname, '../uploads/audios/demo-placeholder.webm');
  if (!existsSync(ph)) writeFileSync(ph, Buffer.from([0x1A, 0x45, 0xDF, 0xA3, 0x01]));
}

// ── Helpers ────────────────────────────────────
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const PLACEHOLDER = '/uploads/audios/demo-placeholder.webm';

async function crearSesionConEvals(terapiaId, fecha, obs, respuestasDef) {
  const sesion = await prisma.sesion.create({
    data: { terapiaId, fecha, observaciones: obs },
  });
  for (const { figuraId, duracion, estrellas, obsEval } of respuestasDef) {
    const resp = await prisma.respuestaAudio.create({
      data: { audioUrl: PLACEHOLDER, duracion, sesionId: sesion.id, figuraId },
    });
    await prisma.evaluacion.create({
      data: { estrellas, observaciones: obsEval, respuestaAudioId: resp.id },
    });
  }
  return sesion;
}

// ── Main ───────────────────────────────────────
async function main() {
  const existentes = await prisma.especialista.count();
  if (existentes > 0) {
    console.log('La base de datos ya tiene datos. Ejecuta "npm run demo:reset" para reiniciar.');
    return;
  }

  ensureDirs();

  // ── Especialista ──
  const esp = await prisma.especialista.create({
    data: { nombre: 'Dra. Ana López García', email: 'demo@tel.mx', password: 'demo123' },
  });

  // ── Categorías ──
  const catA = await prisma.categoriaFigura.create({ data: { nombre: 'Animales' } });
  const catH = await prisma.categoriaFigura.create({ data: { nombre: 'Objetos del hogar' } });
  const catF = await prisma.categoriaFigura.create({ data: { nombre: 'Alimentos' } });
  const catC = await prisma.categoriaFigura.create({ data: { nombre: 'Colores y formas' } });

  // ── Figuras (creadas individualmente para obtener IDs) ──
  const [perro, gato, pajaro, mariposa] = await Promise.all([
    prisma.figura.create({ data: { nombre: 'Perro',      categoriaId: catA.id } }),
    prisma.figura.create({ data: { nombre: 'Gato',       categoriaId: catA.id } }),
    prisma.figura.create({ data: { nombre: 'Pájaro',     categoriaId: catA.id } }),
    prisma.figura.create({ data: { nombre: 'Mariposa',   categoriaId: catA.id } }),
  ]);
  const [silla, mesa, cama, lampara] = await Promise.all([
    prisma.figura.create({ data: { nombre: 'Silla',      categoriaId: catH.id } }),
    prisma.figura.create({ data: { nombre: 'Mesa',       categoriaId: catH.id } }),
    prisma.figura.create({ data: { nombre: 'Cama',       categoriaId: catH.id } }),
    prisma.figura.create({ data: { nombre: 'Lámpara',    categoriaId: catH.id } }),
  ]);
  const [manzana, pan, leche, uva] = await Promise.all([
    prisma.figura.create({ data: { nombre: 'Manzana',    categoriaId: catF.id } }),
    prisma.figura.create({ data: { nombre: 'Pan',        categoriaId: catF.id } }),
    prisma.figura.create({ data: { nombre: 'Leche',      categoriaId: catF.id } }),
    prisma.figura.create({ data: { nombre: 'Uva',        categoriaId: catF.id } }),
  ]);
  const [circulo, cuadrado] = await Promise.all([
    prisma.figura.create({ data: { nombre: 'Círculo',    categoriaId: catC.id } }),
    prisma.figura.create({ data: { nombre: 'Cuadrado',   categoriaId: catC.id } }),
  ]);

  // ── Pacientes ──
  const carlos = await prisma.paciente.create({
    data: {
      nombre: 'Carlos Ramírez', fechaNacimiento: new Date('2015-03-15'),
      edad: 9, escolaridad: '4to Primaria',
      areaDificultad: 'fonologia', nivelDificultad: 'medio',
      intereses: 'dinosaurios, fútbol', especialistaId: esp.id,
    },
  });
  const sofia = await prisma.paciente.create({
    data: {
      nombre: 'Sofía Mendoza', fechaNacimiento: new Date('2016-07-22'),
      edad: 8, escolaridad: '3er Primaria',
      areaDificultad: 'morfosintaxis', nivelDificultad: 'alto',
      intereses: 'princesas, pintura', especialistaId: esp.id,
    },
  });
  const miguel = await prisma.paciente.create({
    data: {
      nombre: 'Miguel Torres', fechaNacimiento: new Date('2014-11-05'),
      edad: 10, escolaridad: '5to Primaria',
      areaDificultad: 'pragmatica', nivelDificultad: 'bajo',
      intereses: 'robots, videojuegos', especialistaId: esp.id,
    },
  });

  // ── Terapia 1: Carlos — Fonología ──
  const t1 = await prisma.terapia.create({
    data: {
      nombre: 'Terapia Fonológica Básica',
      objetivoTerapeutico: 'Mejorar la producción del fonema /s/ en posición inicial de sílaba mediante apoyo visual pictográfico',
      pacienteId: carlos.id,
    },
  });
  await prisma.terapiaFigura.createMany({
    data: [perro, gato, pajaro, manzana, pan].map((f) => ({ terapiaId: t1.id, figuraId: f.id })),
  });

  // Sesión 1 — hace 21 días (nivel inicial)
  await crearSesionConEvals(t1.id, daysAgo(21),
    'Primera sesión introductoria. El paciente se mostró nervioso pero cooperador.',
    [
      { figuraId: perro.id,   duracion: 4, estrellas: 2, obsEval: 'Omite la /s/ inicial' },
      { figuraId: gato.id,    duracion: 5, estrellas: 2, obsEval: 'Sustituye /g/ por /d/' },
      { figuraId: pajaro.id,  duracion: 3, estrellas: 3, obsEval: 'Mejor con palabras cortas' },
      { figuraId: manzana.id, duracion: 6, estrellas: 3, obsEval: 'Pronuncia todas las sílabas' },
    ],
  );

  // Sesión 2 — hace 14 días (mejora gradual)
  await crearSesionConEvals(t1.id, daysAgo(14),
    'Segunda sesión. Se aprecia progreso en la articulación inicial. Motivarlo con dinosaurios.',
    [
      { figuraId: perro.id,   duracion: 4, estrellas: 3, obsEval: 'Mejora la /p/ inicial' },
      { figuraId: gato.id,    duracion: 4, estrellas: 3, obsEval: 'Menos sustituciones' },
      { figuraId: pajaro.id,  duracion: 4, estrellas: 4, obsEval: 'Fluidez notablemente mejor' },
      { figuraId: manzana.id, duracion: 5, estrellas: 4, obsEval: 'Buen ritmo silábico' },
      { figuraId: pan.id,     duracion: 3, estrellas: 4, obsEval: 'Excelente en monosílabos' },
    ],
  );

  // Sesión 3 — hace 7 días (consolidación)
  await crearSesionConEvals(t1.id, daysAgo(7),
    'Tercera sesión. Consolidación evidente. Carlos llegó muy motivado con un dinosaurio de juguete.',
    [
      { figuraId: perro.id,   duracion: 3, estrellas: 4, obsEval: 'Producción correcta' },
      { figuraId: gato.id,    duracion: 3, estrellas: 4, obsEval: 'Sin sustituciones esta sesión' },
      { figuraId: pajaro.id,  duracion: 3, estrellas: 5, obsEval: 'Producción espontánea y fluida' },
      { figuraId: manzana.id, duracion: 4, estrellas: 5, obsEval: 'Generaliza correctamente' },
      { figuraId: pan.id,     duracion: 3, estrellas: 5, obsEval: 'Excelente sesión' },
    ],
  );

  // XAI y LLM para terapia1
  await prisma.explicacionXAI.create({
    data: {
      reglasActivadas: JSON.stringify([
        { regla: 'AREA_FONOLOGIA',    descripcion: 'Dificultad fonológica → estímulo auditivo-visual simultáneo',               peso: 3 },
        { regla: 'NIVEL_MEDIO',       descripcion: 'Nivel medio → sesiones estándar con retroalimentación inmediata',           peso: 2 },
        { regla: 'FIGURAS_OPTIMAS',   descripcion: '5 figuras → cantidad óptima para mantener la atención del paciente',         peso: 1 },
        { regla: 'INTERESES_PACIENTE',descripcion: 'Intereses: dinosaurios, fútbol → usar como ancla motivacional',             peso: 2 },
        { regla: 'COHERENCIA_OBJETIVO',descripcion: 'El objetivo menciona términos de fonologia → alineación correcta',         peso: 1 },
      ]),
      actividadRecomendada: 'Repetición de fonemas con apoyo visual de tarjetas (práctica guiada)',
      justificacion:
        '• [AREA_FONOLOGIA] Dificultad fonológica → estímulo auditivo-visual simultáneo\n' +
        '• [INTERESES_PACIENTE] Intereses: dinosaurios, fútbol → ancla motivacional\n' +
        '• [NIVEL_MEDIO] Nivel medio → sesiones estándar con retroalimentación\n' +
        '• [FIGURAS_OPTIMAS] 5 figuras → cantidad óptima',
      terapiaId: t1.id,
    },
  });
  await prisma.recomendacionLLM.create({
    data: {
      consigna: '¡Hola Carlos! Hoy vamos a jugar con tarjetas de animales. Cuando veas la imagen del perro, quiero que me digas su nombre muy despacio, sílaba por sílaba. ¡Imagina que eres un dinosaurio que aprende a hablar!',
      objetivoTerapeutico: t1.objetivoTerapeutico,
      nivelDificultad: 'medio',
      justificacion: 'Actividad: Repetición de fonemas con apoyo visual\nDuración: 25-35 min\n5 figuras en bloques de 3',
      aprobadaEspecialista: true,
      terapiaId: t1.id,
    },
  });

  // ── Terapia 2: Sofía — Morfosintaxis ──
  const t2 = await prisma.terapia.create({
    data: {
      nombre: 'Intervención Morfosintáctica',
      objetivoTerapeutico: 'Desarrollar la estructura gramatical de oraciones simples sujeto-verbo-objeto mediante secuencias pictográficas',
      pacienteId: sofia.id,
    },
  });
  await prisma.terapiaFigura.createMany({
    data: [silla, mesa, cama, manzana, leche].map((f) => ({ terapiaId: t2.id, figuraId: f.id })),
  });

  // Sesión 1 — hace 12 días
  await crearSesionConEvals(t2.id, daysAgo(12),
    'Primera sesión con Sofía. Alta motivación. Le mostramos tarjetas de princesas relacionadas.',
    [
      { figuraId: silla.id,   duracion: 5, estrellas: 3, obsEval: 'Usa artículo pero omite verbo' },
      { figuraId: mesa.id,    duracion: 6, estrellas: 3, obsEval: 'Estructura incompleta: "la mesa grande"' },
      { figuraId: manzana.id, duracion: 4, estrellas: 4, obsEval: 'Oración completa: "yo como manzana"' },
    ],
  );

  // Sesión 2 — hace 5 días
  await crearSesionConEvals(t2.id, daysAgo(5),
    'Segunda sesión. Avance significativo en oraciones SVO. Usar más imágenes de colores.',
    [
      { figuraId: silla.id,   duracion: 4, estrellas: 4, obsEval: 'Construye oración correctamente' },
      { figuraId: mesa.id,    duracion: 5, estrellas: 4, obsEval: 'Agrega adjetivos espontáneamente' },
      { figuraId: cama.id,    duracion: 4, estrellas: 5, obsEval: 'Oración compleja con "y"' },
      { figuraId: leche.id,   duracion: 3, estrellas: 5, obsEval: 'Excelente producción morfosintáctica' },
    ],
  );

  await prisma.explicacionXAI.create({
    data: {
      reglasActivadas: JSON.stringify([
        { regla: 'AREA_MORFOSINTAXIS', descripcion: 'Dificultad morfosintáctica → estructuración visual de oraciones', peso: 3 },
        { regla: 'NIVEL_ALTO',         descripcion: 'Nivel alto → sesiones intensivas orientadas a generalización',   peso: 2 },
        { regla: 'FIGURAS_OPTIMAS',    descripcion: '5 figuras → cantidad óptima para mantener atención',             peso: 1 },
        { regla: 'INTERESES_PACIENTE', descripcion: 'Intereses: princesas, pintura → usar como ancla motivacional',   peso: 2 },
      ]),
      actividadRecomendada: 'Construcción de oraciones con apoyo pictográfico secuencial (consolidación)',
      justificacion:
        '• [AREA_MORFOSINTAXIS] Dificultad morfosintáctica → estructuración visual\n' +
        '• [INTERESES_PACIENTE] Intereses: princesas, pintura → ancla motivacional\n' +
        '• [NIVEL_ALTO] Nivel alto → sesiones intensivas\n' +
        '• [FIGURAS_OPTIMAS] 5 figuras óptimas',
      terapiaId: t2.id,
    },
  });
  await prisma.recomendacionLLM.create({
    data: {
      consigna: '¡Hola Sofía! Vamos a construir oraciones con estas tarjetas, como si fuera una historia de princesas. Señala la silla y dime: ¿quién está sentada en ella y qué hace?',
      objetivoTerapeutico: t2.objetivoTerapeutico,
      nivelDificultad: 'alto',
      justificacion: 'Actividad: Construcción de oraciones SVO con apoyo pictográfico\nDuración: 40-50 min',
      aprobadaEspecialista: true,
      terapiaId: t2.id,
    },
  });

  // ── Terapia 3: Miguel — Pragmática ──
  const t3 = await prisma.terapia.create({
    data: {
      nombre: 'Habilidades Pragmáticas Iniciales',
      objetivoTerapeutico: 'Desarrollar habilidades de comunicación y conversación en contextos cotidianos mediante juego de roles',
      pacienteId: miguel.id,
    },
  });
  await prisma.terapiaFigura.createMany({
    data: [circulo, cuadrado, lampara, uva].map((f) => ({ terapiaId: t3.id, figuraId: f.id })),
  });

  await prisma.explicacionXAI.create({
    data: {
      reglasActivadas: JSON.stringify([
        { regla: 'AREA_PRAGMATICA',    descripcion: 'Dificultad pragmática → contextos comunicativos controlados', peso: 3 },
        { regla: 'NIVEL_BAJO',         descripcion: 'Nivel bajo → sesiones cortas de exploración',                 peso: 2 },
        { regla: 'FIGURAS_INSUFICIENTES', descripcion: '4 figuras → agregar al menos 3 más para variedad',        peso: 2 },
        { regla: 'INTERESES_PACIENTE', descripcion: 'Intereses: robots, videojuegos → ancla motivacional',        peso: 2 },
      ]),
      actividadRecomendada: 'Juego de roles estructurado con tarjetas visuales de apoyo (introductoria)',
      justificacion:
        '• [AREA_PRAGMATICA] Dificultad pragmática → contextos comunicativos\n' +
        '• [INTERESES_PACIENTE] Intereses: robots, videojuegos\n' +
        '• [NIVEL_BAJO] Nivel bajo → sesiones cortas\n' +
        '• [FIGURAS_INSUFICIENTES] Solo 4 figuras → agregar más',
      terapiaId: t3.id,
    },
  });

  console.log('');
  console.log('✓ Seed de demo completado exitosamente');
  console.log('────────────────────────────────────────');
  console.log(`  Especialista : ${esp.nombre} (${esp.email} / demo123)`);
  console.log(`  Categorías   : 4`);
  console.log(`  Figuras      : 14`);
  console.log(`  Pacientes    : Carlos Ramírez, Sofía Mendoza, Miguel Torres`);
  console.log(`  Terapias     : 3 (con figuras y XAI precargado)`);
  console.log(`  Sesiones     : 5 (con evaluaciones por estrellas)`);
  console.log(`  LLM recs     : 2 (aprobadas por especialista)`);
  console.log('');
}

main()
  .catch((e) => { console.error('✗ Error en seed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
