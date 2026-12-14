import { useState } from "react";
import { Outlet } from "react-router";
import { MotionConfig } from "framer-motion";
import Navbar, { ControlesSimulacion } from "./Navbar";
import Footer from "./Footer";
import ProcessTour from "./ProcessTour";
import { PanelDemo, PanelDemoProvider } from "@/ux-base/PanelDemo";
import { ScrollArriba, TransicionVista } from "@/ux-base/vista";

/**
 * Marco de la simulación.
 * C1 · cada cambio de vista vuelve arriba y enfoca el título · C3 · controles de demo en un panel lateral (D)
 * C8 · fundido entre vistas y «movimiento reducido» respetado.
 */
function Marco() {
  const [tourOpen, setTourOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] flex flex-col bg-slate-50">
        <ScrollArriba />
        <Navbar onPresentationMode={() => setTourOpen(true)} />
        <main id="contenido" className="flex-1">
          <TransicionVista>
            <Outlet />
          </TransicionVista>
        </main>
        <Footer />
        <PanelDemo arriba={48}>
          <ControlesSimulacion />
        </PanelDemo>
        <ProcessTour open={tourOpen} onClose={() => setTourOpen(false)} />
      </div>
    </MotionConfig>
  );
}

export default function Layout() {
  return (
    <PanelDemoProvider>
      <Marco />
    </PanelDemoProvider>
  );
}
