import { useSimulation } from "@/context/SimulationContext";
import type { Velocidad } from "@/context/SimulationContext";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, Clock, Heart } from "lucide-react";
import { formatBogotaTime } from "@/lib/utils";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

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
  const { running, velocidad, toggleRunning, detener, setVelocidad, kpis } = useSimulation();
  const [hora, setHora] = useState(new Date());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setHora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-border">
      <div className="mx-auto max-w-[1440px] px-4">
        <div className="flex h-12 items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Heart className="h-4 w-4 fill-white" />
            </div>
            <div>
              <span className="text-etiqueta-fuerte font-semibold text-teal-700">Profamilia</span>
              <span className="ml-1 text-etiqueta text-teal-500">Teleconecta</span>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            {ROUTES.map((r) => {
              const isActive = location.pathname === r.path;
              return (
                <button
                  key={r.path}
                  onClick={() => navigate(r.path)}
                  className={`rounded-md px-3 py-1.5 text-etiqueta font-medium transition-colors ${
                    isActive
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
              {SPEEDS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setVelocidad(s.value)}
                  className={`rounded px-2 py-0.5 text-etiqueta font-mono-jetbrains font-medium transition-colors ${
                    velocidad === s.value
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={toggleRunning}
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-error"
                onClick={detener}
              >
                <Square className="h-3.5 w-3.5" />
              </Button>
            </div>

            <span className="flex items-center gap-1 text-etiqueta text-slate-500 font-mono-jetbrains">
              <Clock className="h-3 w-3" />
              {formatBogotaTime(hora)}
            </span>

            <button
              onClick={onPresentationMode}
              className="rounded-md border border-teal-300 bg-teal-50 px-2.5 py-1 text-etiqueta font-medium text-teal-700 hover:bg-teal-100 transition-colors"
            >
              Tour
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
