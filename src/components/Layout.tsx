import { useState } from "react";
import { Outlet } from "react-router";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ProcessTour from "./ProcessTour";

export default function Layout() {
  const [tourOpen, setTourOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50">
      <Navbar onPresentationMode={() => setTourOpen(true)} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ProcessTour open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}
