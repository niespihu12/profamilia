import { useSimulation } from "@/context/SimulationContext";
import type { Velocidad } from "@/context/SimulationContext";
import { Play, Pause, Square, Clock, Heart, Clapperboard } from "lucide-react";
import { cn, formatBogotaTime } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { SeccionPanel } from "@/ux-base/PanelDemo";
import { usePanelDemo } from "@/ux-base/contextos";

const SPEEDS: { value: Velocidad; label: string }[] = [
  { value: "1", label: "1x" },
  { value: "2", label: "2x" },
  { value: "5", label: "5x" },
  { value: "10", label: "10x" },
];

const ROUTES = [
  { path: "/", label: "Dashboard" },
  { path: "/pipeline", label: "Pipeline" },
  { path: "/sistemas", label: "Sistemas" },
  { path: "/metricas", label: "Métricas" },
  { path: "/ontologia", label: "Ontología" },
];

export default function Navbar({ onPresentationMode }: { onPresentationMode: () => void }) {
  const { running, velocidad } = useSimulation();
  const { abierto, alternar, abrir } = usePanelDemo();
  const location = useLocation();
  const navigate = useNavigate();
  const estado = `${running ? `en marcha ${velocidad}x` : "en pausa"}`;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-border">
      <div className="mx-auto max-w-[1440px] px-4">
        <div className="flex h-12 items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Profamilia Teleconecta · ir al dashboard"
            className="flex items-center gap-2 mr-2 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Heart className="h-4 w-4 fill-white" aria-hidden />
            </div>
            <div>
              <span className="text-etiqueta-fuerte font-semibold text-teal-700">Profamilia</span>
              <span className="ml-1 text-etiqueta text-teal-700">Teleconecta</span>
            </div>
          </button>

          <nav aria-label="Vistas de la simulación" className="flex items-center gap-1">
            {ROUTES.map((r) => {
              const isActive = location.pathname === r.path;
              return (
                <button
                  key={r.path}
                  type="button"
                  onClick={() => navigate(r.path)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-etiqueta font-medium transition-colors",
                    isActive
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  )}
                >
                  {r.label}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {/* C3 · estado de la simulación (solo lectura): abre el panel de controles de demo */}
            <button
              type="button"
              onClick={abrir}
              title={`Simulación ${estado} · abre los controles de demo`}
              aria-label={`Simulación ${estado}. Abrir los controles de demo`}
              className="hidden md:inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1.5 text-etiqueta text-slate-700 hover:bg-slate-200"
            >
              <span className={cn("h-2 w-2 rounded-full", running ? "bg-teal-600 animate-pulse" : "bg-slate-400")} aria-hidden />
              <span className="font-semibold">{running ? "En marcha" : "En pausa"}</span>
              <span className="cifra">{velocidad}x</span>
            </button>
            <button
              type="button"
              onClick={alternar}
              aria-expanded={abierto}
              aria-controls="panel-demo"
              title="Controles de demo · tecla D"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-etiqueta font-semibold transition-colors",
                abierto
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-teal-300 bg-teal-50 text-teal-700 hover:bg-teal-100",
              )}
            >
              <Clapperboard className="h-4 w-4 shrink-0" aria-hidden />
              Controles de demo
              <kbd className="hidden min-[1600px]:inline rounded border border-current/30 px-1 font-mono text-etiqueta leading-none opacity-80">D</kbd>
            </button>
            <button
              type="button"
              onClick={onPresentationMode}
              className="rounded-md border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-etiqueta font-medium text-teal-700 hover:bg-teal-100 transition-colors"
            >
              Tour
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

/** C3 · Controles de la simulación dentro del panel «Controles de demo»: velocidad, iniciar, pausar, reiniciar y reloj. */
export function ControlesSimulacion() {
  const { running, velocidad, toggleRunning, detener, setVelocidad } = useSimulation();
  const [hora, setHora] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setHora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <SeccionPanel titulo="Simulación">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleRunning}
          aria-label={running ? "Pausar la simulación" : "Iniciar la simulación"}
          className="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3 py-2 text-etiqueta-fuerte font-semibold text-white hover:bg-teal-700"
        >
          {running ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          {running ? "Pausar" : "Iniciar"}
        </button>
        <button
          type="button"
          onClick={detener}
          aria-label="Reiniciar la simulación"
          title="Reiniciar"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-2 text-etiqueta-fuerte font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Square className="h-3.5 w-3.5" aria-hidden />
          Reiniciar
        </button>
        <span className="ml-auto flex items-center gap-1 text-etiqueta-fuerte text-slate-600 cifra">
          <Clock className="h-3.5 w-3.5" aria-hidden />
          {formatBogotaTime(hora)}
        </span>
      </div>
      <div>
        <p className="mb-1 text-etiqueta text-slate-500">Velocidad</p>
        <div role="radiogroup" aria-label="Velocidad" className="inline-flex gap-1 rounded-md bg-slate-100 p-1">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={velocidad === s.value}
              onClick={() => setVelocidad(s.value)}
              title={`${s.label} la velocidad normal`}
              className={cn(
                "rounded px-2.5 py-1 text-etiqueta font-semibold cifra transition-colors",
                velocidad === s.value ? "bg-white text-teal-700 shadow-sm" : "text-slate-600 hover:text-slate-900",
              )}
             aria-label={`${s.label} la velocidad normal`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </SeccionPanel>
  );
}
