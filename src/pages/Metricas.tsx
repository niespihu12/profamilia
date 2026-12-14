import { useMemo } from "react";
import { useSimulation } from "@/context/SimulationContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, LineChart, Line, Legend,
} from "recharts";
import { ESTADO_LABELS, ESTADOS_ORDEN, CLASIFICACION_LABELS, type ClasificacionResult, type Territorio } from "@/types/caso";
import { formatTime, formatCO } from "@/lib/utils";
import { TrendingUp, Clock, AlertTriangle, FileCheck, Download } from "lucide-react";
import { MontajeEscena } from "@/ux-base/vista";
import { Button } from "@/components/ui/button";

const COLORS = ["#0d9488", "#7c3aed", "#f59e0b", "#e11d48", "#2563eb", "#0891b2", "#059669", "#d97706"];

export default function Metricas() {
  const { casos, kpis } = useSimulation();

  const clasificacionData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of casos) {
      counts[c.clasificacion] = (counts[c.clasificacion] || 0) + 1;
    }
    return Object.entries(counts).map(([key, value]) => ({
      name: CLASIFICACION_LABELS[key as ClasificacionResult] || key,
      value,
    }));
  }, [casos]);

  const territorioData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of casos) {
      counts[c.territorio] = (counts[c.territorio] || 0) + 1;
    }
    return Object.entries(counts).map(([key, value]) => ({ name: key, value }));
  }, [casos]);

  const tipologiaData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of casos) {
      const label = c.tipologiaConsulta.replace(/_/g, " ");
      counts[label] = (counts[label] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [casos]);

  const csatPromedio = useMemo(() => {
    const cerrados = casos.filter((c) => c.csat !== null);
    return cerrados.length > 0
      ? cerrados.reduce((sum, c) => sum + (c.csat ?? 0), 0) / cerrados.length
      : 0;
  }, [casos]);

  const tiempoPromedio = useMemo(() => {
    const conTiempo = casos.filter((c) => c.tiempoRespuestaHumano !== null);
    return conTiempo.length > 0
      ? conTiempo.reduce((sum, c) => sum + (c.tiempoRespuestaHumano ?? 0), 0) / conTiempo.length
      : 0;
  }, [casos]);

  const resolucionAuto = kpis.total > 0 ? ((kpis.cierre) / kpis.total) * 100 : 0;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-subtitulo font-bold text-slate-800">Métricas y Analítica</h1>
          <p className="text-etiqueta-fuerte text-slate-500">Observabilidad del proceso de teleorientación</p>
        </div>
        <Button variant="outline" size="sm" className="text-etiqueta">
          <Download className="h-3.5 w-3.5 mr-1" />
          Exportar CSV
        </Button>
      </motion.div>

      {/* C11 · punto de montaje de la escena (oculto salvo ?escena=1) */}
      <MontajeEscena />

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Tasa de Resolución", value: `${resolucionAuto.toFixed(1)}%`, icon: FileCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "CSAT Promedio", value: csatPromedio.toFixed(1), icon: TrendingUp, color: "text-teal-600", bg: "bg-teal-50" },
          { label: "Tiempo Resp. Humano", value: formatTime(tiempoPromedio), icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Total Casos", value: formatCO(kpis.total), icon: AlertTriangle, color: "text-violet-600", bg: "bg-violet-50" },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-etiqueta text-slate-500">{card.label}</span>
                  <div className={`flex h-7 w-7 items-center justify-center rounded-md ${card.bg}`}>
                    <Icon className={`h-3.5 w-3.5 ${card.color}`} />
                  </div>
                </div>
                <p className="text-titulo font-bold cifra text-slate-800">{card.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Clasificación Distribution */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Distribución por Clasificación</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={clasificacionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {clasificacionData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend formatter={(v) => <span className="text-etiqueta">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Territorio Distribution */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Casos por Territorio</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={territorioData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 13 }} />
                <YAxis dataKey="name" type="category" interval={0} tick={{ fontSize: 13 }} width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="#0d9488" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tipología Distribution */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Top Tipologías de Consulta</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={tipologiaData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 13 }} />
                <YAxis dataKey="name" type="category" interval={0} tick={{ fontSize: 13 }} width={160} />
                <Tooltip />
                <Bar dataKey="value" fill="#7c3aed" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* CSAT by Territorio */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">CSAT Promedio por Territorio</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {territorioData.map((t) => {
                const casosTerr = casos.filter((c) => c.territorio === t.name && c.csat !== null);
                const avg = casosTerr.length > 0
                  ? casosTerr.reduce((s, c) => s + (c.csat ?? 0), 0) / casosTerr.length
                  : 0;
                return (
                  <div key={t.name} className="flex items-center gap-3">
                    <span className="text-etiqueta text-slate-600 w-24">{t.name}</span>
                    <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          avg >= 4.2 ? "bg-emerald-500" : avg >= 3.5 ? "bg-amber-400" : "bg-red-400"
                        }`}
                        style={{ width: `${(avg / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-etiqueta cifra font-medium text-slate-600 w-8 text-right">
                      {avg > 0 ? avg.toFixed(1) : "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Observability levels summary */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-etiqueta-fuerte">Niveles de Observabilidad</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-3">
            {[
              { level: "Descriptivo", desc: "¿Qué pasa?", value: "Tiempo real", color: "bg-slate-100 text-slate-700" },
              { level: "Diagnóstico", desc: "¿Por qué?", value: "Causa raíz", color: "bg-blue-100 text-blue-700" },
              { level: "Predictivo", desc: "¿Qué pasará?", value: "Forecasting", color: "bg-violet-100 text-violet-700" },
              { level: "Prescriptivo", desc: "¿Qué hacer?", value: "Recomendaciones", color: "bg-amber-100 text-amber-700" },
              { level: "Estratégico", desc: "¿Qué impacto?", value: "Fondo Mundial", color: "bg-emerald-100 text-emerald-700" },
            ].map((n) => (
              <div key={n.level} className="rounded-lg border border-slate-200 p-3 text-center">
                <span className={`badge-compact ${n.color} mb-2`}>{n.level}</span>
                <p className="text-etiqueta text-slate-500 mt-1">{n.desc}</p>
                <p className="text-etiqueta-fuerte font-semibold text-slate-700 mt-0.5">{n.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
