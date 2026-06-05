import { useSimulation } from "@/context/SimulationContext";
import type { SimulationContextType } from "@/context/SimulationContext";

export function useSim(): SimulationContextType {
  const ctx = useSimulation();
  if (!ctx) throw new Error("useSim debe usarse dentro de SimulationProvider");
  return ctx;
}
