import type {
  Caso,
  Territorio,
  TipologiaConsulta,
  IdentidadGenero,
  OrientacionSexual,
  ClasificacionResult,
  EstadoCaso,
  Mensaje,
  KPICounters,
} from "@/types/caso";
import { ESTADOS_ORDEN } from "@/types/caso";
import { seededRandom } from "@/lib/utils";

const rand = seededRandom(42);

const TERRITORIOS: Territorio[] = [
  "Bogota", "Antioquia", "Valle", "Atlantico", "Santander", "Narino", "Bolivar", "Caldas",
];

const TIPOLOGIAS: TipologiaConsulta[] = [
  "VIH_PREVENCION", "VIH_PRUEBA", "PrEP", "PEP", "ITS_SINTOMAS",
  "SALUD_SEXUAL", "SALUD_REPRODUCTIVA", "VIOLENCIA_GENERO",
  "PLANIFICACION_FAMILIAR", "RUTA_IVA", "OTRO",
];

const GENEROS: IdentidadGenero[] = [
  "Mujer", "Hombre", "Mujer_Trans", "Hombre_Trans", "No_Binario", "Prefiere_no_decir",
];

const ORIENTACIONES: OrientacionSexual[] = [
  "Heterosexual", "Homosexual", "Bisexual", "Pansexual", "Asexual", "Prefiere_no_decir",
];

const CLASIFICACIONES: ClasificacionResult[] = [
  "pregunta_frecuente", "requiere_humano", "urgente_pep", "requiere_obc", "informacion_general",
];

const TELEORIENTADORES = [
  "Andrea Martinez", "Carlos Rodriguez", "Diana Gutierrez", "Felipe Torres",
  "Laura Ramirez", "Miguel Angel", "Paola Herrera", "Santiago Vargas",
];

const OBCS: Record<Territorio, string> = {
  Bogota: "OBC Somos — Bogotá",
  Antioquia: "OBC Diverso — Medellín",
  Valle: "OBC Arcoiris — Cali",
  Atlantico: "OBC Caribe — Barranquilla",
  Santander: "OBC Horizonte — Bucaramanga",
  Narino: "OBC Frontera — Pasto",
  Bolivar: "OBC Zenú — Cartagena",
  Caldas: "OBC Eje — Manizales",
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

function generateId(): string {
  return `CASO-${String(Math.floor(rand() * 90000) + 10000)}`;
}

function generatePhone(): string {
  return `3${String(Math.floor(rand() * 900000000) + 100000000)}`;
}

const USUARIOS_BASE = [
  "Maria", "Juan", "Sofia", "Daniel", "Valentina", "Andres", "Camila", "Jose",
  "Isabella", "David", "Luciana", "Samuel", "Victoria", "Mateo", "Regina",
  "Gabriel", "Antonella", "Emiliano", "Mariana", "Alejandro",
];

const MENSAJES_RECEPCION: Record<TipologiaConsulta, string[]> = {
  VIH_PREVENCION: ["Hola, quiero saber cómo prevenir el VIH", "¿Qué métodos de prevención existen?"],
  VIH_PRUEBA: ["¿Dónde puedo hacerme la prueba de VIH?", "Necesito hacerme la prueba de VIH urgente"],
  PrEP: ["Quiero información sobre la PrEP", "¿Cómo accedo a la PrEP?", "¿La PrEP tiene efectos secundarios?"],
  PEP: ["Tuve una exposición de riesgo, necesito PEP urgente", "¿Hasta cuándo puedo tomar PEP?"],
  ITS_SINTOMAS: ["Tengo síntomas que me preocupan", "¿Qué puede ser una secreción anormal?"],
  SALUD_SEXUAL: ["Necesito información sobre salud sexual", "¿Qué cuidados debo tener?"],
  SALUD_REPRODUCTIVA: ["Quiero saber sobre métodos anticonceptivos", "¿Cómo planificar un embarazo?"],
  VIOLENCIA_GENERO: ["Necesito ayuda, estoy en una situación de violencia", "¿Qué puedo hacer si sufro violencia?"],
  PLANIFICACION_FAMILIAR: ["¿Qué métodos de planificación ofrecen?", "Quiero información sobre planificación"],
  RUTA_IVA: ["¿Qué es la ruta IVA?", "Necesito orientación sobre interrupción voluntaria"],
  OTRO: ["Tengo una duda sobre un servicio", "¿Ofrecen consulta psicológica?"],
};

const MENSAJES_BOT: Record<ClasificacionResult, string[]> = {
  pregunta_frecuente: [
    "¡Gracias por contactarnos! Según tu consulta, la prueba de VIH es gratuita y confidencial. Puedes acercarte a cualquiera de nuestras sedes. ¿Necesitas la dirección más cercana?",
    "La PrEP es un medicamento que reduce el riesgo de VIH en más del 90%. Profamilia la ofrece de forma gratuita. ¿Te gustaría agendar una cita?",
    "Los métodos anticonceptivos que ofrecemos incluyen DIU, implante subdérmico, inyección, píldora y condones. Todos son gratuitos. ¿Cuál te interesa conocer más?",
  ],
  requiere_humano: [
    "Entiendo que tu consulta requiere atención personalizada. Voy a conectarte con un teleorientador especializado. ¿Puedes confirmarme tu territorio?",
    "Gracias por compartir esa información. Un teleorientador revisará tu caso en breve y te dará una respuesta personalizada.",
  ],
  urgente_pep: [
    "⚠️ Tu caso es de atención prioritaria. La PEP debe iniciarse dentro de las 72 horas. Un teleorientador te contactará en los próximos 5 minutos. Mientras, ¿puedes decirme en qué ciudad te encuentras?",
  ],
  requiere_obc: [
    "Tu caso requiere seguimiento por la OBC de tu territorio. Voy a transferir tu información a la OBC correspondiente. Ellos te contactarán en las próximas 24 horas.",
  ],
  informacion_general: [
    "Profamilia ofrece servicios de salud sexual y reproductiva en todo Colombia. Nuestros servicios incluyen: pruebas de VIH gratuitas, PrEP, anticoncepción, consulta médica y asesoría. ¿Sobre cuál deseas más información?",
  ],
};

const MENSAJES_SEGUIMIENTO = [
  "Hola, soy tu teleorientador. ¿Pudiste asistir a la cita en la OBC?",
  "Te escribo para hacer seguimiento a tu caso. ¿Cómo va tu proceso?",
  "Queremos saber cómo te fue con la derivación. ¿Recibiste atención?",
];

function generateMensajes(
  tipologia: TipologiaConsulta,
  clasificacion: ClasificacionResult,
  baseTime: Date
): Mensaje[] {
  const mensajes: Mensaje[] = [];
  let t = baseTime.getTime();

  mensajes.push({
    timestamp: new Date(t),
    remitente: "usuario",
    contenido: pickRandom(MENSAJES_RECEPCION[tipologia]),
  });
  t += 2000 + rand() * 3000;

  if (rand() > 0.3) {
    mensajes.push({
      timestamp: new Date(t),
      remitente: "bot",
      contenido: pickRandom(MENSAJES_BOT[clasificacion]),
    });
    t += 1500 + rand() * 2000;
  }

  if (clasificacion === "requiere_humano" || clasificacion === "urgente_pep") {
    mensajes.push({
      timestamp: new Date(t),
      remitente: "teleorientador",
      contenido: "Hola, soy tu teleorientador. He revisado tu caso y voy a ayudarte con tu consulta. Cuéntame un poco más sobre tu situación.",
    });
    t += 4000;
    mensajes.push({
      timestamp: new Date(t),
      remitente: "usuario",
      contenido: "Gracias, necesito más información sobre...",
    });
  }

  if (rand() > 0.6) {
    mensajes.push({
      timestamp: new Date(t),
      remitente: "teleorientador",
      contenido: pickRandom(MENSAJES_SEGUIMIENTO),
    });
  }

  return mensajes;
}

export function generateCaso(estado?: EstadoCaso): Caso {
  const now = Date.now();
  const recTime = new Date(now - rand() * 3600000 * 24);
  const territorio = pickRandom(TERRITORIOS);
  const tipologia = pickRandom(TIPOLOGIAS);
  const clasificacion = pickRandom(CLASIFICACIONES);
  const mensajes = generateMensajes(tipologia, clasificacion, recTime);

  const isUrgente = clasificacion === "urgente_pep";
  const tiempoRespuestaBot = isUrgente ? 500 + rand() * 1000 : 1500 + rand() * 3000;
  const requiereHumano = clasificacion === "requiere_humano" || clasificacion === "urgente_pep" || clasificacion === "requiere_obc";
  const resolucionAuto = clasificacion === "pregunta_frecuente" || clasificacion === "informacion_general";

  const casoEstado = estado || ESTADOS_ORDEN[Math.floor(rand() * ESTADOS_ORDEN.length)];

  let semaforo: "verde" | "amarillo" | "rojo";
  if (casoEstado === "cierre") {
    semaforo = "verde";
  } else if (casoEstado === "seguimiento" || casoEstado === "derivacion_obc") {
    semaforo = "amarillo";
  } else if (isUrgente) {
    semaforo = "rojo";
  } else {
    semaforo = "verde";
  }

  return {
    id: generateId(),
    numeroCaso: `PROF-${String(Math.floor(rand() * 90000) + 10000)}`,
    usuario: pickRandom(USUARIOS_BASE),
    telefono: generatePhone(),
    territorio,
    identidadGenero: pickRandom(GENEROS),
    orientacionSexual: pickRandom(ORIENTACIONES),
    tipologiaConsulta: tipologia,
    clasificacion,
    estado: casoEstado,
    semaforo,
    fechaRecepcion: recTime,
    fechaUltimaActualizacion: new Date(now - rand() * 1800000),
    tiempoRespuestaBot,
    tiempoRespuestaHumano: requiereHumano ? 60000 + rand() * 300000 : null,
    canal: "whatsapp",
    scoreRAG: resolucionAuto ? 0.85 + rand() * 0.15 : 0.3 + rand() * 0.4,
    teleorientadorAsignado: requiereHumano ? pickRandom(TELEORIENTADORES) : null,
    obcDerivada: clasificacion === "requiere_obc" ? OBCS[territorio] : null,
    csat: casoEstado === "cierre" ? 3.5 + rand() * 1.5 : null,
    resolucionAutomatica: resolucionAuto,
    mensajes,
  };
}

export function generateCasosIniciales(count: number): Caso[] {
  return Array.from({ length: count }, () => generateCaso());
}

export function computeKPIs(casos: Caso[]): KPICounters {
  const counters: KPICounters = {
    total: 0, recepcion: 0, caracterizacion: 0, clasificacion: 0,
    atencion_ia: 0, escalamiento_humano: 0, derivacion_obc: 0, seguimiento: 0, cierre: 0,
  };
  for (const c of casos) {
    counters.total++;
    if (c.estado in counters) {
      counters[c.estado as keyof KPICounters]++;
    }
  }
  return counters;
}

export const TERRITORIO_PESOS: Record<Territorio, number> = {
  Bogota: 0.3,
  Antioquia: 0.2,
  Valle: 0.15,
  Atlantico: 0.1,
  Santander: 0.08,
  Narino: 0.07,
  Bolivar: 0.05,
  Caldas: 0.05,
};

export const TIPOLOGIA_PESOS: Record<TipologiaConsulta, number> = {
  VIH_PREVENCION: 0.2,
  VIH_PRUEBA: 0.18,
  PrEP: 0.15,
  PEP: 0.08,
  ITS_SINTOMAS: 0.1,
  SALUD_SEXUAL: 0.08,
  SALUD_REPRODUCTIVA: 0.06,
  VIOLENCIA_GENERO: 0.04,
  PLANIFICACION_FAMILIAR: 0.05,
  RUTA_IVA: 0.03,
  OTRO: 0.03,
};
