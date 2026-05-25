// Motor XAI rule-based: genera explicaciones auditables sin ML externo
const REGLAS_AREA = {
  fonologia: {
    actividad: 'Repetición de fonemas con apoyo visual de tarjetas',
    descripcion: 'Dificultad fonológica → se requiere estímulo auditivo-visual simultáneo',
  },
  morfosintaxis: {
    actividad: 'Construcción de oraciones con apoyo pictográfico secuencial',
    descripcion: 'Dificultad morfosintáctica → se requiere estructuración visual de oraciones',
  },
  pragmatica: {
    actividad: 'Juego de roles estructurado con tarjetas visuales de apoyo',
    descripcion: 'Dificultad pragmática → se requieren contextos comunicativos controlados',
  },
};

const REGLAS_NIVEL = {
  bajo: {
    duracion: '15-20 min',
    intensidad: 'introductoria',
    descripcion: 'Nivel bajo → sesiones cortas de exploración y familiarización',
  },
  medio: {
    duracion: '25-35 min',
    intensidad: 'práctica guiada',
    descripcion: 'Nivel medio → sesiones estándar con retroalimentación inmediata',
  },
  alto: {
    duracion: '40-50 min',
    intensidad: 'consolidación',
    descripcion: 'Nivel alto → sesiones intensivas orientadas a generalización',
  },
};

const KEYWORDS_AREA = {
  fonologia:    ['fonema', 'sonido', 'pronunciación', 'articulación', 'fonológic'],
  morfosintaxis: ['oración', 'verbo', 'gramática', 'estructura', 'morfosintáct'],
  pragmatica:   ['comunicación', 'diálogo', 'conversación', 'social', 'pragmátic'],
};

export function generarExplicacionXAI(terapia) {
  const { paciente, figuras = [], objetivoTerapeutico = '' } = terapia;
  const { areaDificultad, nivelDificultad, intereses } = paciente;

  const reglasActivadas = [];
  const recomendaciones = [];

  // Regla 1 — área de dificultad
  const rArea = REGLAS_AREA[areaDificultad];
  if (rArea) {
    reglasActivadas.push({ regla: `AREA_${areaDificultad.toUpperCase()}`, descripcion: rArea.descripcion, peso: 3 });
    recomendaciones.push(`Actividad principal: ${rArea.actividad}`);
  }

  // Regla 2 — nivel de dificultad
  const rNivel = REGLAS_NIVEL[nivelDificultad];
  if (rNivel) {
    reglasActivadas.push({ regla: `NIVEL_${nivelDificultad.toUpperCase()}`, descripcion: rNivel.descripcion, peso: 2 });
    recomendaciones.push(`Duración sugerida: ${rNivel.duracion} — intensidad ${rNivel.intensidad}`);
  }

  // Regla 3 — cantidad de figuras
  const n = figuras.length;
  if (n < 3) {
    reglasActivadas.push({ regla: 'FIGURAS_INSUFICIENTES', descripcion: `Solo ${n} figura(s) → se recomiendan mínimo 3 para variedad de estímulos`, peso: 2 });
    recomendaciones.push('Agregar más figuras para ampliar el estímulo visual en sesión');
  } else if (n <= 8) {
    reglasActivadas.push({ regla: 'FIGURAS_OPTIMAS', descripcion: `${n} figuras → cantidad óptima para mantener atención del paciente`, peso: 1 });
    recomendaciones.push(`Presentar las ${n} figuras en bloques de 3-4 para favorecer retención`);
  } else {
    reglasActivadas.push({ regla: 'FIGURAS_EXCESO', descripcion: `${n} figuras → puede saturar al paciente en una sola sesión`, peso: 2 });
    recomendaciones.push(`Dividir las ${n} figuras en grupos temáticos, uno por sesión`);
  }

  // Regla 4 — intereses del paciente
  if (intereses?.trim()) {
    reglasActivadas.push({ regla: 'INTERESES_PACIENTE', descripcion: `Intereses registrados: "${intereses}" → usar como ancla motivacional`, peso: 2 });
    recomendaciones.push(`Vincular figuras a los intereses del paciente: ${intereses}`);
  }

  // Regla 5 — coherencia objetivo ↔ área
  const objLower = objetivoTerapeutico.toLowerCase();
  const keywords = KEYWORDS_AREA[areaDificultad] ?? [];
  if (keywords.some((k) => objLower.includes(k))) {
    reglasActivadas.push({ regla: 'COHERENCIA_OBJETIVO', descripcion: `El objetivo menciona términos de ${areaDificultad} → alineación correcta`, peso: 1 });
    recomendaciones.push('El objetivo terapéutico está bien alineado con el área de intervención');
  } else {
    reglasActivadas.push({ regla: 'OBJETIVO_GENERICO', descripcion: `El objetivo no menciona aspectos específicos de ${areaDificultad}`, peso: 1 });
    recomendaciones.push(`Considerar incluir términos propios de ${areaDificultad} en el objetivo`);
  }

  const actividadRecomendada = rArea
    ? `${rArea.actividad}${rNivel ? ` (${rNivel.intensidad})` : ''}`
    : 'Actividad adaptada al perfil del paciente';

  const justificacion = reglasActivadas
    .sort((a, b) => b.peso - a.peso)
    .map((r) => `• [${r.regla}] ${r.descripcion}`)
    .join('\n');

  return { reglasActivadas, actividadRecomendada, justificacion, recomendaciones };
}
