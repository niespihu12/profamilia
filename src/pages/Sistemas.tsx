import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useSimulation } from "@/context/SimulationContext";
import { ESTADO_LABELS, type EstadoCaso } from "@/types/caso";
import {
  MessageCircle, Bot, HeadphonesIcon, Building2,
  BarChart3, Database, Shield, Activity, Wifi, WifiOff,
} from "lucide-react";

interface SystemStatus {
  id: string;
  name: string;
  status: "online" | "offline" | "degraded";
  latencia: number;
  uptime: string;
  icon: React.ReactNode;
  descripcion: string;
  metrica: string;
}

const SYSTEMS: SystemStatus[] = [
  {
    id: "whatsapp",
    name: "WhatsApp Business API",
    status: "online",
    latencia: 120,
    uptime: "99.97%",
    icon: <MessageCircle className="h-5 w-5" />,
    descripcion: "API de Meta para recepción y envío de mensajes 24/7 en WhatsApp",
    metrica: "1,247 msg/hora",
  },
  {
    id: "agente-ia",
    name: "Agente IA (RAG)",
    status: "online",
    latencia: 450,
    uptime: "99.89%",
    icon: <Bot className="h-5 w-5" />,
    descripcion: "Modelo de lenguaje con RAG sobre base de conocimiento validada de Profamilia",
    metrica: "87.3% score promedio",
  },
  {
    id: "motor-clasificacion",
    name: "Motor de Clasificación",
    status: "online",
    latencia: 180,
    uptime: "99.95%",
    icon: <BarChart3 className="h-5 w-5" />,
    descripcion: "Clasifica automáticamente: FAQ, requiere humano, urgente (PEP), requiere OBC",
    metrica: "94.2% precisión",
  },
  {
    id: "crm",
    name: "CRM Teleconecta",
    status: "online",
    latencia: 200,
    uptime: "99.93%",
    icon: <Database className="h-5 w-5" />,
    descripcion: "Gestión de casos, trazabilidad, semaforización y panel de teleorientadores",
    metrica: "3,842 casos activos",
  },
  {
    id: "motor-derivacion",
    name: "Motor de Derivación OBC",
    status: "online",
    latencia: 310,
    uptime: "99.85%",
    icon: <Building2 className="h-5 w-5" />,
    descripcion: "Asignación territorial automática a OBC según ubicación del usuario",
    metrica: "8 territorios cubiertos",
  },
  {
    id: "dashboards",
    name: "Dashboards y Reportes",
    status: "online",
    latencia: 550,
    uptime: "99.91%",
    icon: <Activity className="h-5 w-5" />,
    descripcion: "Tableros en tiempo real y exportación automática para Fondo Mundial",
    metrica: "Actualización cada 5min",
  },
  {
    id: "guardian",
    name: "Guardian de Seguridad",
    status: "online",
    latencia: 80,
    uptime: "99.99%",
    icon: <Shield className="h-5 w-5" />,
    descripcion: "Protección de datos sensibles, anonimización y cumplimiento Habeas Data",
    metrica: "AES-256 activo",
  },
];

export default function Sistemas() {
  const { kpis, casosPorEstado } = useSimulation();
  const [selectedTab, setSelectedTab] = useState("whatsapp");

  const statusColor = (s: SystemStatus["status"]) => {
    switch (s) {
      case "online": return "bg-emerald-100 text-emerald-700";
      case "degraded": return "bg-amber-100 text-amber-700";
      case "offline": return "bg-red-100 text-red-700";
    }
  };

  const statusIcon = (s: SystemStatus["status"]) => {
    switch (s) {
      case "online": return <Wifi className="h-3 w-3 text-emerald-600" />;
      case "degraded": return <Wifi className="h-3 w-3 text-amber-600" />;
      case "offline": return <WifiOff className="h-3 w-3 text-red-600" />;
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-subtitulo font-bold text-slate-800">Sistemas</h1>
          <p className="text-etiqueta-fuerte text-slate-500">Monitoreo de la infraestructura tecnológica de Teleconecta</p>
        </div>
        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
          7/7 sistemas operativos
        </Badge>
      </motion.div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {SYSTEMS.map((sys) => (
            <TabsTrigger key={sys.id} value={sys.id} className="text-etiqueta">
              {sys.name.split(" ")[0]}
            </TabsTrigger>
          ))}
        </TabsList>

        {SYSTEMS.map((sys) => (
          <TabsContent key={sys.id} value={sys.id}>
            <div className="grid grid-cols-3 gap-4">
              <Card className="col-span-2">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                      {sys.icon}
                    </div>
                    <div>
                      <CardTitle className="text-texto">{sys.name}</CardTitle>
                      <p className="text-etiqueta text-slate-500">{sys.descripcion}</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <span className={`badge-compact ${statusColor(sys.status)}`}>
                        {sys.status === "online" ? "Operativo" : sys.status === "degraded" ? "Degradado" : "Caído"}
                      </span>
                      {statusIcon(sys.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-etiqueta text-slate-400 uppercase">Latencia</p>
                      <p className="text-subtitulo font-bold font-mono-jetbrains text-slate-700">{sys.latencia}ms</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-etiqueta text-slate-400 uppercase">Uptime</p>
                      <p className="text-subtitulo font-bold font-mono-jetbrains text-emerald-600">{sys.uptime}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-etiqueta text-slate-400 uppercase">Métrica</p>
                      <p className="text-etiqueta-fuerte font-bold font-mono-jetbrains text-teal-600">{sys.metrica}</p>
                    </div>
                  </div>

                  {/* Simulated metrics */}
                  <div className="border-t border-slate-100 pt-4">
                    <h4 className="text-etiqueta font-medium text-slate-500 mb-2">Métricas de operación</h4>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="text-center">
                        <p className="text-subtitulo font-bold font-mono-jetbrains text-slate-700">{kpis.total}</p>
                        <p className="text-etiqueta text-slate-400">Casos totales</p>
                      </div>
                      <div className="text-center">
                        <p className="text-subtitulo font-bold font-mono-jetbrains text-teal-600">{kpis.atencion_ia}</p>
                        <p className="text-etiqueta text-slate-400">Atención IA</p>
                      </div>
                      <div className="text-center">
                        <p className="text-subtitulo font-bold font-mono-jetbrains text-amber-600">{kpis.escalamiento_humano}</p>
                        <p className="text-etiqueta text-slate-400">Escalados</p>
                      </div>
                      <div className="text-center">
                        <p className="text-subtitulo font-bold font-mono-jetbrains text-emerald-600">{kpis.cierre}</p>
                        <p className="text-etiqueta text-slate-400">Cerrados</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-etiqueta-fuerte">Conexiones</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {SYSTEMS.filter((s) => s.name !== sys.name).map((s) => (
                    <div key={s.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${s.status === "online" ? "bg-emerald-500" : s.status === "degraded" ? "bg-amber-500" : "bg-red-500"}`} />
                        <span className="text-etiqueta text-slate-600">{s.name}</span>
                      </div>
                      <span className="text-etiqueta font-mono-jetbrains text-slate-400">{s.latencia}ms</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
