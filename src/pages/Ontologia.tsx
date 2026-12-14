import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ESTADOS_ORDEN, ESTADO_LABELS, ESTADO_COLORS, CLASIFICACION_LABELS, type ClasificacionResult, type EstadoCaso } from "@/types/caso";
import {
  Users, MessageCircle, HeadphonesIcon, Building2, Heart,
  ArrowRight, MapPin, GitBranch, Activity, Shield, Database,
} from "lucide-react";

const ENTIDADES = [
  {
    nombre: "Usuario",
    icon: Users,
    color: "bg-blue-50 border-blue-200",
    descripcion: "Población clave que busca servicios de salud sexual y reproductiva",
    atributos: [
      "Identidad de género",
      "Orientación sexual",
      "Territorio",
      "Teléfono (WhatsApp)",
      "Tipología de consulta",
    ],
  },
  {
    nombre: "Caso",
    icon: MessageCircle,
    color: "bg-teal-50 border-teal-200",
    descripcion: "Unidad de gestión del proceso de teleorientación",
    atributos: [
      "Número de caso",
      "Estado (8 fases)",
      "Clasificación IA",
      "Semáforo (verde/amarillo/rojo)",
      "CSAT (satisfacción)",
      "Score RAG",
      "Historial de mensajes",
    ],
  },
  {
    nombre: "Teleorientador",
    icon: HeadphonesIcon,
    color: "bg-amber-50 border-amber-200",
    descripcion: "Profesional de Profamilia que atiende casos escalados por la IA",
    atributos: [
      "Nombre",
      "Especialización",
      "Territorio asignado",
      "Carga de casos activos",
      "Tiempo promedio de respuesta",
    ],
  },
  {
    nombre: "OBC",
    icon: Building2,
    color: "bg-rose-50 border-rose-200",
    descripcion: "Organización de Base Comunitaria que recibe derivaciones territoriales",
    atributos: [
      "Nombre",
      "Territorio",
      "Casos derivados",
      "Tasa de cierre",
      "Tiempo de gestión",
    ],
  },
  {
    nombre: "Territorio",
    icon: MapPin,
    color: "bg-violet-50 border-violet-200",
    descripcion: "Región geográfica de operación de Profamilia",
    atributos: [
      "Nombre",
      "OBC asignada",
      "Teleorientadores",
      "Volumen de demanda",
      "Tipologías predominantes",
    ],
  },
];

const RELACIONES = [
  { from: "Usuario", to: "Caso", label: "genera", type: "1:N" },
  { from: "Caso", to: "Teleorientador", label: "escalado a", type: "N:1" },
  { from: "Caso", to: "OBC", label: "derivado a", type: "N:1" },
  { from: "Usuario", to: "Territorio", label: "pertenece a", type: "N:1" },
  { from: "OBC", to: "Territorio", label: "opera en", type: "1:1" },
  { from: "Teleorientador", to: "Territorio", label: "asignado a", type: "N:1" },
  { from: "Caso", to: "Caso", label: "transiciona", type: "auto" },
];

const ESTADOS_DETALLE: Record<EstadoCaso, { descripcion: string; accion: string; responsable: string }> = {
  recepcion: {
    descripcion: "El usuario envía un mensaje por WhatsApp y el bot responde 24/7",
    accion: "Capturar datos básicos",
    responsable: "WhatsApp API + Agente IA",
  },
  caracterizacion: {
    descripcion: "El bot recolecta datos estructurados del usuario de forma automática",
    accion: "Registrar perfil del usuario",
    responsable: "Agente IA",
  },
  clasificacion: {
    descripcion: "La IA analiza la consulta y la categoriza según reglas validadas",
    accion: "Clasificar: FAQ / Humano / PEP / OBC",
    responsable: "Motor de Clasificación IA",
  },
  atencion_ia: {
    descripcion: "Si es FAQ, el RAG responde con base de conocimiento; si no, escala",
    accion: "Responder con RAG o escalar",
    responsable: "RAG + Base de Conocimiento",
  },
  escalamiento_humano: {
    descripcion: "Teleorientador recibe caso con contexto completo, sin empezar de cero",
    accion: "Tomar control (takeover)",
    responsable: "Teleorientador + CRM",
  },
  derivacion_obc: {
    descripcion: "Asignación automática a OBC del territorio según ubicación del usuario",
    accion: "Transferir a OBC territorial",
    responsable: "Motor de Derivación + CRM",
  },
  seguimiento: {
    descripcion: "CRM hace seguimiento del estado: Recepción → Trámite → Gestión → Cierre",
    accion: "Monitorear progreso del caso",
    responsable: "CRM + Teleorientador",
  },
  cierre: {
    descripcion: "Caso documentado con historial completo, encuesta CSAT y evidencia para Fondo Mundial",
    accion: "Cerrar caso y encuestar",
    responsable: "CRM (automático)",
  },
};

export default function Ontologia() {
  const [selectedTab, setSelectedTab] = useState("entidades");

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-subtitulo font-bold text-slate-800">Ontología del Dominio</h1>
        <p className="text-etiqueta-fuerte text-slate-500">Modelo conceptual del proceso de Teleorientación Comunitaria</p>
      </motion.div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="entidades" className="text-etiqueta">Entidades</TabsTrigger>
          <TabsTrigger value="relaciones" className="text-etiqueta">Relaciones</TabsTrigger>
          <TabsTrigger value="estados" className="text-etiqueta">Estados del Caso</TabsTrigger>
          <TabsTrigger value="clasificacion" className="text-etiqueta">Taxonomía Clasificación</TabsTrigger>
          <TabsTrigger value="proceso" className="text-etiqueta">Flujo AS-IS → TO-BE</TabsTrigger>
        </TabsList>

        {/* Entidades */}
        <TabsContent value="entidades">
          <div className="grid grid-cols-3 gap-4">
            {ENTIDADES.map((ent) => {
              const Icon = ent.icon;
              return (
                <Card key={ent.nombre} className={ent.color}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80">
                        <Icon className="h-5 w-5 text-slate-700" />
                      </div>
                      <CardTitle className="text-texto">{ent.nombre}</CardTitle>
                    </div>
                    <p className="text-etiqueta text-slate-500">{ent.descripcion}</p>
                  </CardHeader>
                  <CardContent>
                    <h4 className="text-etiqueta font-semibold uppercase text-slate-400 mb-2">Atributos</h4>
                    <div className="space-y-1">
                      {ent.atributos.map((attr) => (
                        <div key={attr} className="flex items-center gap-2 text-etiqueta">
                          <Database className="h-3 w-3 text-slate-400" />
                          <span className="text-slate-600">{attr}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Relaciones */}
        <TabsContent value="relaciones">
          <Card>
            <CardHeader>
              <CardTitle className="text-etiqueta-fuerte">Grafo de Relaciones del Dominio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {RELACIONES.map((rel, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-blue-100 px-2 py-1 text-etiqueta font-medium text-blue-700">{rel.from}</span>
                      <GitBranch className="h-4 w-4 text-slate-400" />
                      <span className="rounded-md bg-teal-100 px-2 py-1 text-etiqueta font-medium text-teal-700">{rel.to}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-300 mx-auto" />
                    <div className="flex items-center gap-2">
                      <span className="text-etiqueta italic text-slate-500">{rel.label}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-etiqueta font-mono-jetbrains text-slate-500">{rel.type}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Visual graph representation */}
              <div className="mt-6 p-4 rounded-lg border border-slate-200 bg-slate-50">
                <p className="text-etiqueta font-medium text-slate-600 mb-4">Diagrama de Relaciones</p>
                <div className="flex items-center justify-center gap-4 flex-wrap">
                  {["Usuario", "Caso", "Teleorientador", "OBC"].map((name, i) => (
                    <div key={name} className="flex items-center gap-4">
                      <div className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-etiqueta font-semibold text-slate-700 shadow-sm">
                        {name}
                      </div>
                      {i < 3 && (
                        <span className="text-etiqueta text-slate-400">
                          ─── {RELACIONES.filter((r) => r.from === name).map((r) => r.label).join(" / ")} ──→
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center mt-3">
                  <div className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-etiqueta font-semibold text-slate-700 shadow-sm">
                    Territorio
                  </div>
                </div>
                <p className="text-center text-etiqueta text-slate-400 mt-2">
                  Todas las entidades se relacionan con Territorio como dimensión transversal
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Estados del Caso */}
        <TabsContent value="estados">
          <Card>
            <CardHeader>
              <CardTitle className="text-etiqueta-fuerte">Máquina de Estados del Caso</CardTitle>
              <p className="text-etiqueta text-slate-500">8 fases del proceso de teleorientación end-to-end</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {ESTADOS_ORDEN.map((estado, i) => {
                  const det = ESTADOS_DETALLE[estado];
                  return (
                    <div key={estado} className="flex gap-3 rounded-lg border border-slate-200 p-3">
                      <div className="flex flex-col items-center">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-full text-etiqueta font-bold text-white ${
                          i === 0 ? "bg-slate-500" :
                          i === 1 ? "bg-blue-500" :
                          i === 2 ? "bg-violet-500" :
                          i === 3 ? "bg-teal-500" :
                          i === 4 ? "bg-amber-500" :
                          i === 5 ? "bg-rose-500" :
                          i === 6 ? "bg-sky-500" :
                          "bg-emerald-500"
                        }`}>
                          {i + 1}
                        </div>
                        {i < ESTADOS_ORDEN.length - 1 && (
                          <div className="w-0.5 h-4 bg-slate-200 mt-1" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-etiqueta-fuerte font-semibold text-slate-700">{ESTADO_LABELS[estado]}</h4>
                          <span className={`badge-compact ${ESTADO_COLORS[estado]}`}>{i + 1}/8</span>
                        </div>
                        <p className="text-etiqueta text-slate-500 mt-1">{det.descripcion}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-etiqueta text-slate-400">
                            <Activity className="h-3 w-3 inline mr-0.5" />
                            {det.accion}
                          </span>
                          <span className="text-etiqueta text-slate-400">
                            <Shield className="h-3 w-3 inline mr-0.5" />
                            {det.responsable}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Taxonomía Clasificación */}
        <TabsContent value="clasificacion">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader><CardTitle className="text-etiqueta-fuerte">Taxonomía de Clasificación</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {([
                  { key: "pregunta_frecuente", desc: "Consultas recurrentes resueltas con base de conocimiento", color: "bg-teal-50 border-teal-200", route: "→ RAG responde automáticamente" },
                  { key: "requiere_humano", desc: "Caso complejo que requiere intervención de teleorientador", color: "bg-amber-50 border-amber-200", route: "→ Escalamiento con contexto completo" },
                  { key: "urgente_pep", desc: "PEP <72h, máxima prioridad, atención inmediata", color: "bg-red-50 border-red-200", route: "→ Alerta roja, respuesta <5min" },
                  { key: "requiere_obc", desc: "Caso que necesita seguimiento comunitario presencial", color: "bg-rose-50 border-rose-200", route: "→ Derivación automática territorial" },
                  { key: "informacion_general", desc: "Consulta sobre servicios, horarios, sedes", color: "bg-blue-50 border-blue-200", route: "→ RAG responde con info institucional" },
                ] as { key: ClasificacionResult; desc: string; color: string; route: string }[]).map((item) => (
                  <div key={item.key} className={`rounded-lg border p-3 ${item.color}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-etiqueta-fuerte font-semibold text-slate-700">
                        {CLASIFICACION_LABELS[item.key]}
                      </span>
                      <span className="text-etiqueta text-slate-500 font-mono-jetbrains">{item.route}</span>
                    </div>
                    <p className="text-etiqueta text-slate-500 mt-1">{item.desc}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-etiqueta-fuerte">Taxonomía de Tipologías</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { key: "VIH_PREVENCION", cat: "VIH" },
                    { key: "VIH_PRUEBA", cat: "VIH" },
                    { key: "PrEP", cat: "VIH" },
                    { key: "PEP", cat: "VIH" },
                    { key: "ITS_SINTOMAS", cat: "ITS" },
                    { key: "SALUD_SEXUAL", cat: "Salud Sexual" },
                    { key: "SALUD_REPRODUCTIVA", cat: "Salud Reproductiva" },
                    { key: "VIOLENCIA_GENERO", cat: "VG" },
                    { key: "PLANIFICACION_FAMILIAR", cat: "Planificación" },
                    { key: "RUTA_IVA", cat: "IVE" },
                    { key: "OTRO", cat: "General" },
                  ].map((t) => (
                    <div key={t.key} className="flex items-center justify-between rounded border border-slate-100 px-3 py-2">
                      <span className="text-etiqueta text-slate-700">{t.key.replace(/_/g, " ")}</span>
                      <span className="badge-compact bg-slate-100 text-slate-500">{t.cat}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Flujo AS-IS → TO-BE */}
        <TabsContent value="proceso">
          <Card>
            <CardHeader>
              <CardTitle className="text-etiqueta-fuerte">Proceso de Negocio: AS-IS vs TO-BE</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                {/* AS-IS */}
                <div>
                  <h3 className="text-etiqueta-fuerte font-semibold text-red-600 mb-3 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    AS-IS (Problemas)
                  </h3>
                  <div className="space-y-2">
                    {[
                      "Atención solo en horarios laborales",
                      "Caracterización manual en Excel inconsistente",
                      "Clasificación subjetiva por teleorientador",
                      "Teleorientador repite FAQs 100+ veces/día",
                      "Derivación manual — casos se pierden",
                      "Seguimiento en Excel sin trazabilidad",
                      "Reportes manuales para Fondo Mundial (semanas)",
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 rounded border border-red-100 bg-red-50 px-3 py-2">
                        <span className="text-etiqueta font-bold text-red-400 font-mono-jetbrains">0{i + 1}</span>
                        <span className="text-etiqueta text-red-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TO-BE */}
                <div>
                  <h3 className="text-etiqueta-fuerte font-semibold text-emerald-600 mb-3 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    TO-BE (Solución)
                  </h3>
                  <div className="space-y-2">
                    {[
                      "Agente IA en WhatsApp 24/7",
                      "Captura automatizada con flujos conversacionales",
                      "Motor de clasificación IA con reglas validadas",
                      "RAG + Base de conocimiento (80% resuelto)",
                      "Derivación automática territorial con trazabilidad",
                      "CRM con semaforización y seguimiento",
                      "Dashboards + exportación automática (minutos)",
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 rounded border border-emerald-100 bg-emerald-50 px-3 py-2">
                        <span className="text-etiqueta font-bold text-emerald-400 font-mono-jetbrains">0{i + 1}</span>
                        <span className="text-etiqueta text-emerald-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Outcome */}
              <div className="mt-6 rounded-lg border border-teal-200 bg-teal-50 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="h-4 w-4 text-teal-600" />
                  <span className="text-etiqueta-fuerte font-semibold text-teal-700">Resultado de Negocio</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Escalabilidad", value: "5-10x más casos por teleorientador" },
                    { label: "Trazabilidad", value: "End-to-end, 0% pérdida de casos" },
                    { label: "Sostenibilidad", value: "Costo no crece lineal con demanda" },
                  ].map((r) => (
                    <div key={r.label} className="text-center">
                      <p className="text-subtitulo font-bold font-mono-jetbrains text-teal-600">{r.value}</p>
                      <p className="text-etiqueta text-teal-500">{r.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
