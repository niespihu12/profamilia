import { useParams, useNavigate } from "react-router";
import { useSimulation } from "@/context/SimulationContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ESTADO_LABELS, ESTADO_COLORS, CLASIFICACION_LABELS } from "@/types/caso";
import { formatBogotaTime, formatTime } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  ArrowLeft, MessageCircle, Bot, HeadphonesIcon,
  Building2, Clock, MapPin, User, Phone,
  CheckCircle2, XCircle, AlertTriangle, BarChart3,
} from "lucide-react";

export default function CasoDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCasoById, advanceCaso, rejectCaso, flashTokens } = useSimulation();

  const caso = id ? getCasoById(id) : undefined;

  if (!caso) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-20 text-center">
        <AlertTriangle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-subtitulo font-semibold text-slate-600">Caso no encontrado</h2>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/")}>
          Volver al Dashboard
        </Button>
      </div>
    );
  }

  const semaforoColor = {
    verde: "bg-emerald-100 text-emerald-700 border-emerald-200",
    amarillo: "bg-amber-100 text-amber-700 border-amber-200",
    rojo: "bg-red-100 text-red-700 border-red-200",
  }[caso.semaforo];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-subtitulo font-bold font-mono-jetbrains text-slate-800">{caso.numeroCaso}</h1>
              <span className={`badge-compact ${semaforoColor}`}>
                {caso.semaforo === "verde" ? "Al día" : caso.semaforo === "amarillo" ? "Pendiente" : "Vencido"}
              </span>
            </div>
            <p className="text-etiqueta text-slate-500">Recibido: {formatBogotaTime(caso.fechaRecepcion)}</p>
          </div>
        </div>
        {caso.estado !== "cierre" && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => advanceCaso(caso.id)}>
              Avanzar estado
            </Button>
            <Button variant="destructive" size="sm" onClick={() => rejectCaso(caso.id)}>
              <XCircle className="h-4 w-4 mr-1" />
              Cerrar caso
            </Button>
          </div>
        )}
        {caso.estado === "cierre" && (
          <Badge className="bg-emerald-100 text-emerald-700 text-etiqueta-fuerte px-3 py-1">
            <CheckCircle2 className="h-4 w-4 mr-1" />
            Caso cerrado
          </Badge>
        )}
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        {/* Timeline + Messages — 2 cols */}
        <div className="col-span-2 space-y-4">
          {/* Metadata Cards */}
          <div className="grid grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-3 flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-etiqueta text-slate-400">Usuario</p>
                  <p className="text-etiqueta-fuerte font-medium text-slate-700">{caso.usuario}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-etiqueta text-slate-400">Teléfono</p>
                  <p className="text-etiqueta-fuerte font-medium font-mono-jetbrains text-slate-700">{caso.telefono}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-etiqueta text-slate-400">Territorio</p>
                  <p className="text-etiqueta-fuerte font-medium text-slate-700">{caso.territorio}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-etiqueta text-slate-400">T. Respuesta Bot</p>
                  <p className="text-etiqueta-fuerte font-medium font-mono-jetbrains text-slate-700">{formatTime(caso.tiempoRespuestaBot)}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Conversation */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-etiqueta-fuerte flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-teal-600" />
                Conversación
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {caso.mensajes.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.remitente === "usuario" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-xl px-4 py-2.5 ${
                        msg.remitente === "usuario"
                          ? "bg-teal-600 text-white rounded-br-sm"
                          : msg.remitente === "bot"
                          ? "bg-slate-100 text-slate-700 rounded-bl-sm"
                          : "bg-amber-50 text-amber-900 rounded-bl-sm border border-amber-200"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {msg.remitente === "usuario" ? (
                          <User className="h-3 w-3" />
                        ) : msg.remitente === "bot" ? (
                          <Bot className="h-3 w-3" />
                        ) : (
                          <HeadphonesIcon className="h-3 w-3" />
                        )}
                        <span className="text-etiqueta font-medium opacity-70">
                          {msg.remitente === "usuario" ? caso.usuario : msg.remitente === "bot" ? "Teleconecta IA" : caso.teleorientadorAsignado}
                        </span>
                      </div>
                      <p className="text-etiqueta leading-relaxed">{msg.contenido}</p>
                      <p className="text-etiqueta opacity-50 mt-1 text-right">
                        {formatBogotaTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar — 1 col */}
        <div className="space-y-3">
          {/* Classification */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Clasificación</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-etiqueta text-slate-400 uppercase">Tipo de consulta</p>
                <Badge variant="outline" className="mt-1">{caso.tipologiaConsulta.replace(/_/g, " ")}</Badge>
              </div>
              <div>
                <p className="text-etiqueta text-slate-400 uppercase">Clasificación IA</p>
                <span className="text-etiqueta-fuerte font-medium text-slate-700">{CLASIFICACION_LABELS[caso.clasificacion]}</span>
              </div>
              <div>
                <p className="text-etiqueta text-slate-400 uppercase">Score RAG</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        caso.scoreRAG > 0.8 ? "bg-emerald-500" : caso.scoreRAG > 0.5 ? "bg-amber-400" : "bg-red-400"
                      }`}
                      style={{ width: `${caso.scoreRAG * 100}%` }}
                    />
                  </div>
                  <span className="text-etiqueta font-mono-jetbrains font-medium text-slate-600">
                    {(caso.scoreRAG * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Perfil del Usuario</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-etiqueta text-slate-400">Género</span>
                <span className="text-etiqueta text-slate-700">{caso.identidadGenero.replace(/_/g, " ")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-etiqueta text-slate-400">Orientación</span>
                <span className="text-etiqueta text-slate-700">{caso.orientacionSexual}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-etiqueta text-slate-400">Resolución Auto</span>
                <span className="text-etiqueta text-slate-700">{caso.resolucionAutomatica ? "Sí" : "No"}</span>
              </div>
            </CardContent>
          </Card>

          {/* Derivation / Assignment */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Atención</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {caso.teleorientadorAsignado && (
                <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-2 border border-amber-100">
                  <HeadphonesIcon className="h-4 w-4 text-amber-600" />
                  <div>
                    <p className="text-etiqueta text-amber-500">Teleorientador</p>
                    <p className="text-etiqueta font-medium text-amber-700">{caso.teleorientadorAsignado}</p>
                  </div>
                </div>
              )}
              {caso.obcDerivada && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-2 border border-rose-100">
                  <Building2 className="h-4 w-4 text-rose-600" />
                  <div>
                    <p className="text-etiqueta text-rose-500">OBC Derivada</p>
                    <p className="text-etiqueta font-medium text-rose-700">{caso.obcDerivada}</p>
                  </div>
                </div>
              )}
              {caso.tiempoRespuestaHumano !== null && (
                <div>
                  <p className="text-etiqueta text-slate-400 uppercase">Tiempo resp. humano</p>
                  <p className="text-etiqueta-fuerte font-mono-jetbrains font-medium text-slate-700">{formatTime(caso.tiempoRespuestaHumano)}</p>
                </div>
              )}
              {caso.csat !== null && (
                <div className="rounded-lg bg-emerald-50 p-2 border border-emerald-100">
                  <p className="text-etiqueta text-emerald-500">CSAT</p>
                  <p className="text-subtitulo font-bold font-mono-jetbrains text-emerald-700">{caso.csat.toFixed(1)} / 5.0</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Línea de Tiempo</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { label: "Recepción", time: caso.fechaRecepcion, active: true },
                  { label: "Caracterización", time: new Date(caso.fechaRecepcion.getTime() + caso.tiempoRespuestaBot), active: caso.estado !== "recepcion" },
                  { label: "Clasificación", time: new Date(caso.fechaRecepcion.getTime() + caso.tiempoRespuestaBot + 3000), active: ESTADO_LABELS[caso.estado] !== "Recepción" && ESTADO_LABELS[caso.estado] !== "Caracterización" ? true : false },
                  { label: "Atención", time: caso.fechaUltimaActualizacion, active: ["atencion_ia", "escalamiento_humano"].includes(caso.estado) },
                  { label: "Derivación", time: caso.fechaUltimaActualizacion, active: caso.estado === "derivacion_obc" },
                  { label: "Cierre", time: caso.fechaUltimaActualizacion, active: caso.estado === "cierre" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${
                      item.active ? "bg-teal-500" : "bg-slate-200"
                    }`} />
                    <span className={`text-etiqueta ${item.active ? "text-slate-700 font-medium" : "text-slate-400"}`}>
                      {item.label}
                    </span>
                    <span className="text-etiqueta text-slate-400 ml-auto font-mono-jetbrains">
                      {formatBogotaTime(item.time)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
