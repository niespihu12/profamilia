import { useSimulation } from "@/context/SimulationContext";
import { ESTADOS_ORDEN, ESTADO_LABELS, ESTADO_COLORS, CLASIFICACION_LABELS, type EstadoCaso } from "@/types/caso";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, XCircle, MapPin, Clock, User, ChevronRight } from "lucide-react";
import { formatBogotaTime, formatTime } from "@/lib/utils";
import { useState } from "react";

export default function Pipeline() {
  const { casosPorEstado, advanceCaso, rejectCaso, flashTokens } = useSimulation();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [filterExpand, setFilterExpand] = useState<EstadoCaso | null>(null);

  const filtered = filterExpand ? [filterExpand] : ESTADOS_ORDEN;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-subtitulo font-bold text-slate-800">Pipeline de Casos</h1>
          <p className="text-etiqueta-fuerte text-slate-500">Vista por fases del proceso de teleorientación</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("cards")}
            className={`px-3 py-1 text-etiqueta rounded-md ${viewMode === "cards" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            Cards
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`px-3 py-1 text-etiqueta rounded-md ${viewMode === "list" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            Lista
          </button>
        </div>
      </motion.div>

      {/* Stage legend filters */}
      <div className="flex gap-2 flex-wrap">
        {ESTADOS_ORDEN.map((estado) => {
          const count = casosPorEstado[estado]?.length || 0;
          const isActive = filterExpand === estado;
          return (
            <button
              key={estado}
              onClick={() => setFilterExpand(isActive ? null : estado)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-etiqueta font-medium transition-colors ${
                isActive
                  ? "border-teal-300 bg-teal-50 text-teal-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              <span className={`badge-compact ${ESTADO_COLORS[estado]}`}>
                {ESTADO_LABELS[estado]}
              </span>
              <span className="cifra text-slate-500">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Pipeline Columns */}
      <div className={`grid gap-3 ${filterExpand ? "grid-cols-1" : "grid-cols-4"}`}>
        {filtered.map((estado) => {
          const casos = casosPorEstado[estado] || [];
          return (
            <motion.div
              key={estado}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-etiqueta font-semibold uppercase tracking-wider text-slate-400">
                  {ESTADO_LABELS[estado]}
                </span>
                <span className="text-etiqueta cifra text-slate-400">{casos.length}</span>
              </div>

              <div className={`space-y-2 ${filterExpand ? "grid grid-cols-4 gap-2" : ""}`}>
                {casos.map((caso) => (
                  <Card
                    key={caso.id}
                    className={`cursor-pointer transition-all hover:shadow-card-hover ${
                      flashTokens.has(caso.id) ? "animate-flash-teal" : ""
                    }`}
                    onClick={() => navigate(`/caso/${caso.id}`)}
                  >
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="cifra text-etiqueta font-semibold text-teal-700">
                          {caso.numeroCaso}
                        </span>
                        <Badge variant="outline" className="text-etiqueta">
                          {CLASIFICACION_LABELS[caso.clasificacion].split(" ")[0]}
                        </Badge>
                      </div>

                      <p className="text-etiqueta font-medium text-slate-700">{caso.usuario}</p>
                      <p className="text-etiqueta text-slate-500">{caso.tipologiaConsulta.replace(/_/g, " ")}</p>

                      <div className="flex items-center gap-1 text-etiqueta text-slate-400">
                        <MapPin className="h-2.5 w-2.5" />
                        {caso.territorio}
                      </div>

                      {caso.teleorientadorAsignado && (
                        <div className="flex items-center gap-1 text-etiqueta text-slate-400">
                          <User className="h-2.5 w-2.5" />
                          {caso.teleorientadorAsignado}
                        </div>
                      )}

                      {caso.tiempoRespuestaHumano !== null && (
                        <div className="flex items-center gap-1 text-etiqueta text-slate-400">
                          <Clock className="h-2.5 w-2.5" />
                          {formatTime(caso.tiempoRespuestaHumano)}
                        </div>
                      )}

                      {caso.estado !== "cierre" && (
                        <div className="flex gap-1 pt-1 border-t border-slate-100">
                          {ESTADOS_ORDEN.indexOf(caso.estado) > 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 text-etiqueta text-slate-500 hover:text-slate-700"
                              onClick={(e) => { e.stopPropagation(); }}
                              aria-label="Retroceder el caso"
                              title="Retroceder el caso"
                            >
                              <ArrowLeft className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 text-etiqueta text-teal-600 hover:text-teal-800 ml-auto"
                            onClick={(e) => {
                              e.stopPropagation();
                              advanceCaso(caso.id);
                            }}
                          >
                            Avanzar <ArrowRight className="h-3 w-3 ml-1" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 text-etiqueta text-red-500 hover:text-red-700"
                            onClick={(e) => {
                              e.stopPropagation();
                              rejectCaso(caso.id);
                            }}
                            aria-label="Rechazar el caso"
                            title="Rechazar el caso"
                          >
                            <XCircle className="h-3 w-3" />
                          </Button>
                        </div>
                      )}

                      {caso.estado === "cierre" && caso.csat !== null && (
                        <div className="pt-1 border-t border-slate-100">
                          <span className={`text-etiqueta cifra ${caso.csat >= 4.2 ? "text-emerald-600" : "text-amber-600"}`}>
                            CSAT: {caso.csat.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
