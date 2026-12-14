import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, ChevronRight, MessageCircle, Bot, HeadphonesIcon, Building2, BarChart3, FileCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  paso: string;
}

const STEPS: TourStep[] = [
  {
    title: "Recepción 24/7",
    description:
      "El usuario escribe a WhatsApp. El Agente IA responde de inmediato, cualquier día, a cualquier hora. Captura datos básicos y elimina las barreras de acceso por horarios laborales limitados.",
    icon: <MessageCircle className="h-8 w-8 text-teal-600" />,
    paso: "Paso 1 del proceso AS-IS → TO-BE",
  },
  {
    title: "Caracterización Automática",
    description:
      "El bot captura datos estructurados: territorio, identidad de género, orientación sexual, tipología de consulta. Datos centralizados y consistentes, no en Excels dispersos.",
    icon: <Bot className="h-8 w-8 text-violet-600" />,
    paso: "Paso 2: Caracterización",
  },
  {
    title: "Clasificación IA",
    description:
      "El motor de clasificación analiza la consulta y categoriza: ¿Pregunta frecuente? ¿Requiere humano? ¿Urgente (PEP <72h)? ¿Requiere derivación a OBC? Criterios consistentes y validados.",
    icon: <BarChart3 className="h-8 w-8 text-amber-600" />,
    paso: "Paso 3: Clasificación Automática",
  },
  {
    title: "Atención Dual IA + Humano",
    description:
      "El 80% de consultas frecuentes se resuelven con RAG. Para casos complejos, el teleorientador recibe el caso con contexto completo, sin empezar de cero. Takeover transparente.",
    icon: <HeadphonesIcon className="h-8 w-8 text-rose-600" />,
    paso: "Paso 4-5: Atención y Escalamiento",
  },
  {
    title: "Derivación y Seguimiento",
    description:
      "Derivación automática a la OBC del territorio correspondiente. Trazabilidad end-to-end con semaforización (verde/amarillo/rojo). Casos no se pierden entre teleorientador y OBC.",
    icon: <Building2 className="h-8 w-8 text-sky-600" />,
    paso: "Paso 6-7: Derivación OBC + Seguimiento",
  },
  {
    title: "Reportes Automáticos",
    description:
      "Dashboards en tiempo real y exportación automática para Fondo Mundial. Lo que antes tomaba semanas de consolidación manual, ahora se genera en minutos con trazabilidad completa.",
    icon: <FileCheck className="h-8 w-8 text-emerald-600" />,
    paso: "Paso 8: Reportes y Analítica",
  },
];

export default function ProcessTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  const current = STEPS[step];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-lg" aria-modal="true" data-ux-pantalla-completa>
        <DialogHeader>
          <DialogTitle className="text-center text-lg">
            El Viaje de la Teleorientación Comunitaria
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center gap-4 py-4"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 shadow-sm">
              {current.icon}
            </div>
            <div className="text-center space-y-2">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                {current.paso}
              </p>
              <h3 className="text-xl font-semibold text-slate-800">
                {current.title}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                {current.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Anterior
          </Button>

          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`h-2 rounded-full transition-all ${
                  i === step ? "w-5 bg-teal-600" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          {step < STEPS.length - 1 ? (
            <Button variant="ghost" size="sm" onClick={() => setStep((s) => s + 1)}>
              Siguiente
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button variant="default" size="sm" onClick={handleClose}>
              Entendido
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
