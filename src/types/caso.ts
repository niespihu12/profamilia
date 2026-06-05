export type EstadoCaso =
  | "recepcion"
  | "caracterizacion"
  | "clasificacion"
  | "atencion_ia"
  | "escalamiento_humano"
  | "derivacion_obc"
  | "seguimiento"
  | "cierre";

export type Territorio =
  | "Bogota"
  | "Antioquia"
  | "Valle"
  | "Atlantico"
  | "Santander"
  | "Narino"
  | "Bolivar"
  | "Caldas";

export type TipologiaConsulta =
  | "VIH_PREVENCION"
  | "VIH_PRUEBA"
  | "PrEP"
  | "PEP"
  | "ITS_SINTOMAS"
  | "SALUD_SEXUAL"
  | "SALUD_REPRODUCTIVA"
  | "VIOLENCIA_GENERO"
  | "PLANIFICACION_FAMILIAR"
  | "RUTA_IVA"
  | "OTRO";

export type IdentidadGenero =
  | "Mujer"
  | "Hombre"
  | "Mujer_Trans"
  | "Hombre_Trans"
  | "No_Binario"
  | "Prefiere_no_decir";

export type OrientacionSexual =
  | "Heterosexual"
  | "Homosexual"
  | "Bisexual"
  | "Pansexual"
  | "Asexual"
  | "Prefiere_no_decir";

export type Semaphore = "verde" | "amarillo" | "rojo";

export type ClasificacionResult =
  | "pregunta_frecuente"
  | "requiere_humano"
  | "urgente_pep"
  | "requiere_obc"
  | "informacion_general";

export type NivelObservabilidad =
  | "descriptivo"
  | "diagnostico"
  | "predictivo"
  | "prescriptivo"
  | "estrategico";

export interface Caso {
  id: string;
  numeroCaso: string;
  usuario: string;
  telefono: string;
  territorio: Territorio;
  identidadGenero: IdentidadGenero;
  orientacionSexual: OrientacionSexual;
  tipologiaConsulta: TipologiaConsulta;
  clasificacion: ClasificacionResult;
  estado: EstadoCaso;
  semaforo: Semaphore;
  fechaRecepcion: Date;
  fechaUltimaActualizacion: Date;
  tiempoRespuestaBot: number;
  tiempoRespuestaHumano: number | null;
  canal: "whatsapp";
  scoreRAG: number;
  teleorientadorAsignado: string | null;
  obcDerivada: string | null;
  csat: number | null;
  resolucionAutomatica: boolean;
  mensajes: Mensaje[];
}

export interface Mensaje {
  timestamp: Date;
  remitente: "usuario" | "bot" | "teleorientador";
  contenido: string;
}

export interface KPICounters {
  total: number;
  recepcion: number;
  caracterizacion: number;
  clasificacion: number;
  atencion_ia: number;
  escalamiento_humano: number;
  derivacion_obc: number;
  seguimiento: number;
  cierre: number;
}

export interface MetricasOperativas {
  conversacionesActivas: number;
  casosEnCola: number;
  tiempoRespuestaBot_ms: number;
  tiempoRespuestaHumano_ms: number;
  tasaResolucionAutomatica: number;
  tasaEscalamiento: number;
  csatPromedio: number;
  casosVencidos: number;
}

export interface MetricasTerritorio {
  territorio: Territorio;
  casosActivos: number;
  casosCerrados: number;
  tipologiaPrincipal: TipologiaConsulta;
  csatPromedio: number;
}

export interface ActividadReciente {
  timestamp: Date;
  caso: string;
  mensaje: string;
  tipo: "recepcion" | "clasificacion" | "escalamiento" | "derivacion" | "cierre";
}

export const ESTADOS_ORDEN: EstadoCaso[] = [
  "recepcion",
  "caracterizacion",
  "clasificacion",
  "atencion_ia",
  "escalamiento_humano",
  "derivacion_obc",
  "seguimiento",
  "cierre",
];

export const ESTADO_LABELS: Record<EstadoCaso, string> = {
  recepcion: "Recepción",
  caracterizacion: "Caracterización",
  clasificacion: "Clasificación",
  atencion_ia: "Atención IA",
  escalamiento_humano: "Escalamiento a Humano",
  derivacion_obc: "Derivación a OBC",
  seguimiento: "Seguimiento",
  cierre: "Cierre",
};

export const ESTADO_COLORS: Record<EstadoCaso, string> = {
  recepcion: "bg-slate-200 text-slate-700",
  caracterizacion: "bg-blue-100 text-blue-700",
  clasificacion: "bg-violet-100 text-violet-700",
  atencion_ia: "bg-teal-100 text-teal-700",
  escalamiento_humano: "bg-amber-100 text-amber-700",
  derivacion_obc: "bg-rose-100 text-rose-700",
  seguimiento: "bg-sky-100 text-sky-700",
  cierre: "bg-emerald-100 text-emerald-700",
};

export const CLASIFICACION_LABELS: Record<ClasificacionResult, string> = {
  pregunta_frecuente: "Pregunta Frecuente",
  requiere_humano: "Requiere Humano",
  urgente_pep: "Urgente (PEP <72h)",
  requiere_obc: "Requiere OBC",
  informacion_general: "Información General",
};
