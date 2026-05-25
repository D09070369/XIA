import { OLLAMA_BASE_URL, OLLAMA_MODEL } from '../config/env.js';

export async function generarConsignaLLM({ paciente, terapia, recomendacionesXai }) {
  const figuraNames = terapia.figuras.map((tf) => tf.figura.nombre).join(', ') || 'sin figuras asignadas';

  const prompt = `Eres un asistente experto en terapia de lenguaje infantil para niños con TEL (Trastorno Específico del Lenguaje).

Genera UNA consigna terapéutica breve (máximo 3 oraciones) que el especialista leerá al niño al inicio de la sesión.

DATOS DEL PACIENTE:
- Nombre: ${paciente.nombre}
- Área de dificultad: ${paciente.areaDificultad}
- Nivel: ${paciente.nivelDificultad}
- Intereses: ${paciente.intereses || 'no especificados'}

TERAPIA:
- Nombre: ${terapia.nombre}
- Objetivo: ${terapia.objetivoTerapeutico}
- Figuras de apoyo: ${figuraNames}

ANÁLISIS DEL SISTEMA XAI:
${recomendacionesXai.join('\n')}

REQUISITOS para la consigna:
1. Hablarle directamente al niño (segunda persona, tú)
2. Mencionar al menos una de las figuras asignadas
3. Motivar considerando sus intereses si los hay
4. Lenguaje apropiado para 8-14 años
5. En español

Responde ÚNICAMENTE con la consigna, sin títulos ni explicaciones.`;

  const resp = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: { temperature: 0.7, num_predict: 250 },
    }),
  });

  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw Object.assign(new Error(`Ollama no disponible (${resp.status})`), { status: 503, detail: txt });
  }

  const data = await resp.json();
  return (data.response ?? '').trim();
}
