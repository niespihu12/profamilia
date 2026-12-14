import { useMemo } from "react";
import { useSimulation } from "@/context/SimulationContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ESTADO_LABELS, ESTADO_COLORS, ESTADOS_ORDEN, CLASIFICACION_LABELS, type EstadoCaso, type Territorio, type TipologiaConsulta } from "@/types/caso";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import {
  MessageCircle, Users, Brain, HeadphonesIcon, Building2, FileCheck,
  Search, TrendingUp, TrendingDown, Phone, MapPin, ChevronRight,
  Activity, Clock, AlertTriangle,
} from "lucide-react";
import { formatBogotaTime, formatCO, formatTime } from "@/lib/utils";

const TERITORIOS: Territorio[] = ["Bogota", "Antioquia", "Valle", "Atlantico", "Santander", "Narino", "Bolivar", "Caldas"];
const TIPOLOGIAS: TipologiaConsulta[] = ["VIH_PREVENCION", "VIH_PRUEBA", "PrEP", "PEP", "ITS_SINTOMAS", "SALUD_SEXUAL", "SALUD_REPRODUCTIVA", "VIOLENCIA_GENERO", "PLANIFICACION_FAMILIAR", "RUTA_IVA", "OTRO"];

const KPI_CARDS = [
  { key: "total", label: "Total Casos", icon: MessageCircle, color: "text-teal-600", bg: "bg-teal-50" },
  { key: "recepcion", label: "En Recepción", icon: Phone, color: "text-slate-600", bg: "bg-slate-50" },
  { key: "caracterizacion", label: "Caracterización", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
  { key: "clasificacion", label: "Clasificación", icon: Brain, color: "text-violet-600", bg: "bg-violet-50" },
  { key: "atencion_ia", label: "Atención IA", icon: BotIcon, color: "text-teal-600", bg: "bg-teal-50" },
  { key: "escalamiento_humano", label: "Escalamiento", icon: HeadphonesIcon, color: "text-amber-600", bg: "bg-amber-50" },
];

function BotIcon(props: React.ComponentProps<typeof Brain>) {
  return <Brain {...props} />;
}

function EstadoDonut({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0) || 1;
  const colors: Record<string, string> = {
    recepcion: "bg-slate-300",
    caracterizacion: "bg-blue-400",
    clasificacion: "bg-violet-400",
    atencion_ia: "bg-teal-400",
    escalamiento_humano: "bg-amber-400",
    derivacion_obc: "bg-rose-400",
    seguimiento: "bg-sky-400",
    cierre: "bg-emerald-400",
  };
  let cumulative = 0;
  const segments = Object.entries(data).filter(([, v]) => v > 0).map(([key, value]) => {
    const start = cumulative;
    cumulative += value;
    return { key, start, end: cumulative, color: colors[key] || "bg-slate-300" };
  });

  return (
    <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
      {segments.map((seg) => {
        const dash = ((seg.end - seg.start) / total) * 100;
        const offset = (seg.start / total) * 100;
        return (
          <circle
            key={seg.key}
            cx="18" cy="18" r="14"
            fill="none"
            strokeWidth="6"
            className={seg.color}
            strokeDasharray={`${dash} ${100 - dash}`}
            strokeDashoffset={-offset}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx="18" cy="18" r="10" fill="white" />
    </svg>
  );
}

function DonutLegend({ data }: { data: Record<string, number> }) {
  const colors: Record<string, string> = {
    recepcion: "bg-slate-300",
    caracterizacion: "bg-blue-400",
    clasificacion: "bg-violet-400",
    atencion_ia: "bg-teal-400",
    escalamiento_humano: "bg-amber-400",
    derivacion_obc: "bg-rose-400",
    seguimiento: "bg-sky-400",
    cierre: "bg-emerald-400",
  };
  return (
    <div className="space-y-1">
      {Object.entries(data).filter(([, v]) => v > 0).map(([key, value]) => (
        <div key={key} className="flex items-center gap-2 text-etiqueta">
          <div className={`h-2.5 w-2.5 rounded-full ${colors[key] || "bg-slate-300"}`} />
          <span className="text-slate-600 flex-1">{ESTADO_LABELS[key as EstadoCaso] || key}</span>
          <span className="text-slate-400 font-mono-jetbrains">{value}</span>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const {
    casosFiltrados, kpis, actividad, running, tick, velocidad,
    filtroEstado, filtroTerritorio, filtroTipologia, filtroUrgente, search,
    setFiltroEstado, setFiltroTerritorio, setFiltroTipologia, setFiltroUrgente, setSearch,
  } = useSimulation();
  const navigate = useNavigate();

  const estadoDist = useMemo(() => {
    const dist: Record<string, number> = {};
    for (const e of ESTADOS_ORDEN) dist[e] = kpis[e as keyof typeof kpis] || 0;
    return dist;
  }, [kpis]);

  const casosRecientes = casosFiltrados.slice(0, 12);

  const urgenteCount = casosFiltrados.filter((c) => c.clasificacion === "urgente_pep" && c.estado !== "cierre").length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-subtitulo font-bold text-slate-800">Teleorientación Comunitaria</h1>
          <p className="text-etiqueta-fuerte text-slate-500">Simulador del proceso de negocio AS-IS → TO-BE</p>
        </div>
        {urgenteCount > 0 && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-1.5">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="text-etiqueta-fuerte font-medium text-red-700">{urgenteCount} casos urgentes (PEP)</span>
          </div>
        )}
      </motion.div>

      {/* Flow Steps */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-7 gap-3"
      >
        {ESTADOS_ORDEN.map((estado, i) => {
          const count = kpis[estado as keyof typeof kpis] || 0;
          const colors: Record<string, { dot: string; line: string }> = {
            recepcion: { dot: "bg-slate-400", line: "bg-slate-200" },
            caracterizacion: { dot: "bg-blue-400", line: "bg-blue-200" },
            clasificacion: { dot: "bg-violet-400", line: "bg-violet-200" },
            atencion_ia: { dot: "bg-teal-400", line: "bg-teal-200" },
            escalamiento_humano: { dot: "bg-amber-400", line: "bg-amber-200" },
            derivacion_obc: { dot: "bg-rose-400", line: "bg-rose-200" },
            seguimiento: { dot: "bg-sky-400", line: "bg-sky-200" },
            cierre: { dot: "bg-emerald-400", line: "bg-emerald-200" },
          };
          const c = colors[estado];
          return (
            <div key={estado} className="flex flex-col items-center gap-2">
              <div className="flex items-center w-full">
                <div className={`flex-1 h-0.5 ${c.line}`} />
                <div className={`h-3 w-3 rounded-full ${c.dot} ring-2 ring-white`} />
                <div className={`flex-1 h-0.5 ${i < ESTADOS_ORDEN.length - 1 ? c.line : "bg-transparent"}`} />
              </div>
              <span className="text-etiqueta font-medium text-slate-500 text-center leading-tight">
                {ESTADO_LABELS[estado]}
              </span>
              <span className="text-etiqueta font-bold font-mono-jetbrains text-slate-700">{count}</span>
            </div>
          );
        })}
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-6 gap-3">
        {KPI_CARDS.map((card, i) => {
          const Icon = card.icon;
          const value = kpis[card.key as keyof typeof kpis] ?? 0;
          return (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.03 }}
            >
              <Card className="hover:shadow-card-hover transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-etiqueta font-medium text-slate-500">{card.label}</span>
                    <div className={`flex h-7 w-7 items-center justify-center rounded-md ${card.bg}`}>
                      <Icon className={`h-3.5 w-3.5 ${card.color}`} />
                    </div>
                  </div>
                  <p className="text-titulo font-bold font-mono-jetbrains text-slate-800">{formatCO(value)}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Filter Bar + Main Content */}
      <div className="flex gap-4">
        {/* Filters */}
        <div className="w-52 shrink-0 space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta uppercase tracking-wider text-slate-400">Filtros</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-slate-400" />
                <Input
                  placeholder="Buscar..."
                  className="pl-7 h-8 text-etiqueta"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div>
                <label className="text-etiqueta text-slate-400 font-medium uppercase">Estado</label>
                <select
                  className="w-full mt-1 rounded-md border border-input bg-transparent px-2 py-1.5 text-etiqueta"
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value as EstadoCaso | "todas")}
                >
                  <option value="todas">Todos los estados</option>
                  {ESTADOS_ORDEN.map((e) => (
                    <option key={e} value={e}>{ESTADO_LABELS[e]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-etiqueta text-slate-400 font-medium uppercase">Territorio</label>
                <select
                  className="w-full mt-1 rounded-md border border-input bg-transparent px-2 py-1.5 text-etiqueta"
                  value={filtroTerritorio}
                  onChange={(e) => setFiltroTerritorio(e.target.value as Territorio | "todos")}
                >
                  <option value="todos">Todos</option>
                  {TERITORIOS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-etiqueta text-slate-400 font-medium uppercase">Tipología</label>
                <select
                  className="w-full mt-1 rounded-md border border-input bg-transparent px-2 py-1.5 text-etiqueta"
                  value={filtroTipologia}
                  onChange={(e) => setFiltroTipologia(e.target.value as TipologiaConsulta | "todas")}
                >
                  <option value="todas">Todas</option>
                  {TIPOLOGIAS.map((t) => (
                    <option key={t} value={t}>{t.replace(/_/g, " ")}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filtroUrgente}
                  onChange={(e) => setFiltroUrgente(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span className="text-etiqueta text-slate-600">Solo urgentes (PEP)</span>
              </label>
            </CardContent>
          </Card>

          {/* Estado Distribution */}
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta uppercase tracking-wider text-slate-400">Distribución</CardTitle></CardHeader>
            <CardContent className="flex items-center gap-4">
              <EstadoDonut data={estadoDist} />
              <DonutLegend data={estadoDist} />
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <div className="flex-1 min-w-0">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-etiqueta uppercase tracking-wider text-slate-400">
                Casos Recientes ({casosFiltrados.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Caso</TableHead>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Tipología</TableHead>
                    <TableHead>Clasificación</TableHead>
                    <TableHead>Territorio</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">CSAT</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {casosRecientes.map((caso) => (
                    <TableRow
                      key={caso.id}
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => navigate(`/caso/${caso.id}`)}
                    >
                      <TableCell className="font-mono-jetbrains text-etiqueta font-medium text-teal-700">
                        {caso.numeroCaso}
                      </TableCell>
                      <TableCell className="text-etiqueta">{caso.usuario}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-etiqueta">
                          {caso.tipologiaConsulta.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-etiqueta">{CLASIFICACION_LABELS[caso.clasificacion]}</span>
                      </TableCell>
                      <TableCell className="text-etiqueta text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {caso.territorio}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`badge-compact ${ESTADO_COLORS[caso.estado]}`}>
                          {ESTADO_LABELS[caso.estado]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {caso.csat !== null ? (
                          <span className={`text-etiqueta font-mono-jetbrains font-medium ${caso.csat >= 4.2 ? "text-emerald-600" : caso.csat >= 3 ? "text-amber-600" : "text-red-600"}`}>
                            {caso.csat.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-etiqueta text-slate-300">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <div className="w-60 shrink-0">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-etiqueta uppercase tracking-wider text-slate-400">Actividad Reciente</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 max-h-[calc(100vh-380px)] overflow-y-auto">
                {actividad.slice(0, 30).map((a, i) => (
                  <div key={i} className="px-4 py-2">
                    <p className="text-etiqueta text-slate-700 leading-tight">{a.mensaje}</p>
                    <p className="text-etiqueta text-slate-400 mt-0.5 font-mono-jetbrains">
                      {formatBogotaTime(a.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="flex items-center gap-6 rounded-lg border border-slate-200 bg-white px-4 py-2 text-etiqueta text-slate-500">
        <span className="flex items-center gap-1">
          <Activity className="h-3 w-3" />
          Tick: <span className="font-mono-jetbrains font-medium text-slate-700">{formatCO(tick)}</span>
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Velocidad: <span className="font-mono-jetbrains font-medium text-slate-700">{velocidad}x</span>
        </span>
        <span className="flex items-center gap-1">
          <TrendingUp className="h-3 w-3" />
          Casos activos: <span className="font-mono-jetbrains font-medium text-slate-700">{formatCO(kpis.total - kpis.cierre)}</span>
        </span>
        <span className="flex items-center gap-1">
          <FileCheck className="h-3 w-3" />
          Cerrados: <span className="font-mono-jetbrains font-medium text-emerald-600">{formatCO(kpis.cierre)}</span>
        </span>
        <span className={`flex items-center gap-1 ml-auto ${running ? "text-teal-600" : "text-slate-400"}`}>
          <span className={`h-2 w-2 rounded-full ${running ? "bg-teal-500 animate-pulse-soft" : "bg-slate-300"}`} />
          {running ? "Simulación activa" : "Simulación detenida"}
        </span>
      </div>
    </div>
  );
}
