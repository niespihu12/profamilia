import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";
import type { Caso, EstadoCaso, KPICounters, ActividadReciente, Semaphore, Territorio, TipologiaConsulta } from "@/types/caso";
import { ESTADOS_ORDEN } from "@/types/caso";
import { generateCaso, generateCasosIniciales, computeKPIs } from "@/data/mockData";

export type Velocidad = "1" | "2" | "5" | "10";

export interface SimulationState {
  casos: Caso[];
  running: boolean;
  velocidad: Velocidad;
  tick: number;
  filtroEstado: EstadoCaso | "todas";
  filtroTerritorio: Territorio | "todos";
  filtroTipologia: TipologiaConsulta | "todas";
  filtroUrgente: boolean;
  search: string;
}

export interface SimulationContextType extends SimulationState {
  kpis: KPICounters;
  actividad: ActividadReciente[];
  flashTokens: Set<string>;
  setVelocidad: (v: Velocidad) => void;
  toggleRunning: () => void;
  detener: () => void;
  setFiltroEstado: (e: EstadoCaso | "todas") => void;
  setFiltroTerritorio: (t: Territorio | "todos") => void;
  setFiltroTipologia: (t: TipologiaConsulta | "todas") => void;
  setFiltroUrgente: (u: boolean) => void;
  setSearch: (s: string) => void;
  getCasoById: (id: string) => Caso | undefined;
  advanceCaso: (id: string) => void;
  rejectCaso: (id: string) => void;
  casosFiltrados: Caso[];
  casosPorEstado: Record<EstadoCaso, Caso[]>;
  metricasSemaforo: Record<Semaphore, number>;
}

const SimulationContext = createContext<SimulationContextType | null>(null);

const TICK_INTERVAL_MS: Record<Velocidad, number> = { "1": 3000, "2": 1500, "5": 600, "10": 300 };
const PROB_NUEVO_CASO: Record<Velocidad, number> = { "1": 0.2, "2": 0.35, "5": 0.55, "10": 0.7 };

function getNextEstado(current: EstadoCaso): EstadoCaso {
  const idx = ESTADOS_ORDEN.indexOf(current);
  if (idx === -1 || idx >= ESTADOS_ORDEN.length - 1) return current;
  return ESTADOS_ORDEN[idx + 1];
}

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [casos, setCasos] = useState<Caso[]>(() => generateCasosIniciales(35));
  const [running, setRunning] = useState(true);
  const [velocidad, setVelocidad] = useState<Velocidad>("1");
  const [tick, setTick] = useState(0);
  const [filtroEstado, setFiltroEstado] = useState<EstadoCaso | "todas">("todas");
  const [filtroTerritorio, setFiltroTerritorio] = useState<Territorio | "todos">("todos");
  const [filtroTipologia, setFiltroTipologia] = useState<TipologiaConsulta | "todas">("todas");
  const [filtroUrgente, setFiltroUrgente] = useState(false);
  const [search, setSearch] = useState("");
  const [actividad, setActividad] = useState<ActividadReciente[]>([]);
  const [flashTokens, setFlashTokens] = useState<Set<string>>(new Set());
  const casosRef = useRef(casos);
  const actividadRef = useRef(actividad);
  const MAX_CASOS = 60;
  const MAX_ACTIVIDAD = 50;

  casosRef.current = casos;
  actividadRef.current = actividad;

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setTick((t) => t + 1);

      setCasos((prev) => {
        let updated = [...prev];

        if (updated.length < MAX_CASOS && Math.random() < PROB_NUEVO_CASO[velocidad]) {
          const nuevo = generateCaso("recepcion");
          updated = [nuevo, ...updated];
          setActividad((a) => {
            const entry: ActividadReciente = {
              timestamp: new Date(),
              caso: nuevo.numeroCaso,
              mensaje: `Nuevo caso recibido: ${nuevo.tipologiaConsulta} — ${nuevo.territorio}`,
              tipo: "recepcion",
            };
            return [entry, ...a].slice(0, MAX_ACTIVIDAD);
          });
        }

        const potenciales = updated.filter((c) => c.estado !== "cierre");
        const toAdvance = Math.min(potenciales.length, Math.ceil(potenciales.length * 0.15));
        if (toAdvance > 0) {
          const advanceIds = new Set<string>();
          const shuffled = [...potenciales].sort(() => Math.random() - 0.5);
          for (let i = 0; i < toAdvance; i++) {
            advanceIds.add(shuffled[i].id);
          }

          updated = updated.map((c) => {
            if (!advanceIds.has(c.id)) return c;
            const next = getNextEstado(c.estado);
            if (next === c.estado) return c;

            const tipoActividad =
              next === "clasificacion" ? "clasificacion" as const :
              next === "escalamiento_humano" ? "escalamiento" as const :
              next === "derivacion_obc" ? "derivacion" as const :
              next === "cierre" ? "cierre" as const :
              "recepcion" as const;

            setActividad((a) => {
              const entry: ActividadReciente = {
                timestamp: new Date(),
                caso: c.numeroCaso,
                mensaje: `Caso ${c.numeroCaso} pasó a ${next}`,
                tipo: tipoActividad,
              };
              return [entry, ...a].slice(0, MAX_ACTIVIDAD);
            });

            setFlashTokens((prev) => {
              const next2 = new Set(prev);
              next2.add(c.id);
              setTimeout(() => {
                setFlashTokens((p) => {
                  const n = new Set(p);
                  n.delete(c.id);
                  return n;
                });
              }, 600);
              return next2;
            });

            return {
              ...c,
              estado: next,
              fechaUltimaActualizacion: new Date(),
              semaforo: next === "cierre" ? "verde" : next === "seguimiento" ? "amarillo" : c.semaforo,
              csat: next === "cierre" ? 3.5 + Math.random() * 1.5 : c.csat,
            };
          });
        }

        return updated;
      });
    }, TICK_INTERVAL_MS[velocidad]);

    return () => clearInterval(interval);
  }, [running, velocidad]);

  const kpis = computeKPIs(casos);

  const casosFiltrados = casos.filter((c) => {
    if (filtroEstado !== "todas" && c.estado !== filtroEstado) return false;
    if (filtroTerritorio !== "todos" && c.territorio !== filtroTerritorio) return false;
    if (filtroTipologia !== "todas" && c.tipologiaConsulta !== filtroTipologia) return false;
    if (filtroUrgente && c.clasificacion !== "urgente_pep") return false;
    if (search) {
      const q = search.toLowerCase();
      if (!c.numeroCaso.toLowerCase().includes(q) && !c.usuario.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const casosPorEstado = ESTADOS_ORDEN.reduce((acc, estado) => {
    acc[estado] = casos.filter((c) => c.estado === estado);
    return acc;
  }, {} as Record<EstadoCaso, Caso[]>);

  const metricasSemaforo = casos.reduce((acc, c) => {
    acc[c.semaforo] = (acc[c.semaforo] || 0) + 1;
    return acc;
  }, { verde: 0, amarillo: 0, rojo: 0 } as Record<Semaphore, number>);

  const toggleRunning = useCallback(() => setRunning((r) => !r), []);
  const detener = useCallback(() => setRunning(false), []);

  const getCasoById = useCallback((id: string) => casos.find((c) => c.id === id), [casos]);

  const advanceCaso = useCallback((id: string) => {
    setCasos((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = getNextEstado(c.estado);
        return { ...c, estado: next, fechaUltimaActualizacion: new Date() };
      })
    );
  }, []);

  const rejectCaso = useCallback((id: string) => {
    setCasos((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        return { ...c, estado: "cierre" as EstadoCaso, fechaUltimaActualizacion: new Date(), csat: 1 + Math.random() * 2 };
      })
    );
  }, []);

  const value: SimulationContextType = {
    casos,
    running,
    velocidad,
    tick,
    filtroEstado,
    filtroTerritorio,
    filtroTipologia,
    filtroUrgente,
    search,
    kpis,
    actividad,
    flashTokens,
    setVelocidad,
    toggleRunning,
    detener,
    setFiltroEstado,
    setFiltroTerritorio,
    setFiltroTipologia,
    setFiltroUrgente,
    setSearch,
    getCasoById,
    advanceCaso,
    rejectCaso,
    casosFiltrados,
    casosPorEstado,
    metricasSemaforo,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation(): SimulationContextType {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation debe usarse dentro de SimulationProvider");
  return ctx;
}
