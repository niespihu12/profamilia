import { Routes, Route } from "react-router";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Pipeline from "@/pages/Pipeline";
import Sistemas from "@/pages/Sistemas";
import Metricas from "@/pages/Metricas";
import Ontologia from "@/pages/Ontologia";
import CasoDetail from "@/pages/CasoDetail";
import { SimulationProvider } from "@/context/SimulationContext";

export default function App() {
  return (
    <SimulationProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/sistemas" element={<Sistemas />} />
          <Route path="/metricas" element={<Metricas />} />
          <Route path="/ontologia" element={<Ontologia />} />
          <Route path="/caso/:id" element={<CasoDetail />} />
        </Route>
      </Routes>
    </SimulationProvider>
  );
}
