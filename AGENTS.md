# AGENTS.md — Profamilia Demo

## Stack

- **Vite 7** + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 3** + shadcn/ui (new-york style)
- **Framer Motion 12** (animations)
- **Recharts 2** (charts)
- **React Router 7** (hash-based routing)
- **Lucide React** (icons)
- **Radix UI** (primitives: tabs, dialog, tooltip, accordion, etc.)

## Commands

```bash
cd profamilia
npm run dev        # localhost:3000
npm run build      # production build
npm run lint       # ESLint
npx tsc --noEmit   # type-check
```

## Architecture

```
profamilia/
├── src/
│   ├── main.tsx               # Entry: HashRouter > App
│   ├── App.tsx                # Routes: SimulationProvider > Layout > pages
│   ├── index.css              # Tailwind + shadcn CSS vars + custom classes
│   ├── components/
│   │   ├── Layout.tsx         # App shell: Navbar + Outlet + Footer + ProcessTour
│   │   ├── Navbar.tsx         # Top bar: logo, route pills, speed, play/pause, clock
│   │   ├── Footer.tsx         # Minimal footer
│   │   ├── ProcessTour.tsx    # 6-step guided tour (Teleorientación journey)
│   │   └── ui/                # shadcn/ui primitives
│   ├── context/
│   │   └── SimulationContext.tsx  # Central simulation engine
│   ├── data/
│   │   └── mockData.ts        # Seed data, caso generators, KPI computation
│   ├── hooks/
│   │   └── useSimulation.ts   # Typed context accessor
│   ├── lib/
│   │   └── utils.ts           # cn(), formatCO(), formatTime(), formatBogotaTime(), seededRandom()
│   ├── pages/
│   │   ├── Home.tsx           # Dashboard: flow steps, KPI cards, table, filters, activity
│   │   ├── Pipeline.tsx       # Swimlane/card view by process phase
│   │   ├── Sistemas.tsx       # System monitoring: 7 systems with tabs
│   │   ├── Metricas.tsx       # Analytics: charts, CSAT, territory distribution
│   │   ├── Ontologia.tsx      # Domain model: entities, relations, states, AS-IS/TO-BE
│   │   └── CasoDetail.tsx     # Individual case detail with conversation view
│   └── types/
│       └── caso.ts            # Domain types: Caso, EstadoCaso, Territorio, etc.
```

## Hash Routing

6 routes via React Router HashRouter:

| Path | Component | Description |
|---|---|---|
| `/#/` | `Home` | Dashboard with KPIs, case table, filters, activity feed |
| `/#/pipeline` | `Pipeline` | Cards grouped by 8 process phases |
| `/#/sistemas` | `Sistemas` | 7 system monitoring tabs |
| `/#/metricas` | `Metricas` | Analytics with Recharts, CSAT bars, territory distribution |
| `/#/ontologia` | `Ontologia` | Domain model: entities, relations, states, AS-IS/TO-BE tabs |
| `/#/caso/:id` | `CasoDetail` | Individual case: conversation, metadata, timeline |

## Domain Model

### Estados del Caso (8 phases)

```
recepcion → caracterizacion → clasificacion → atencion_ia → escalamiento_humano → derivacion_obc → seguimiento → cierre
```

### Semaforización

- **Verde**: Caso al día (incluye cierre)
- **Amarillo**: Pendiente (seguimiento, derivacion_obc)
- **Rojo**: Vencido (casos urgentes PEP no cerrados)

### Clasificación IA

- `pregunta_frecuente` → RAG responde automáticamente
- `requiere_humano` → Escalamiento a teleorientador
- `urgente_pep` → Alerta roja, respuesta <5min
- `requiere_obc` → Derivación territorial automática
- `informacion_general` → RAG responde info institucional

## Simulation Context

The simulation engine (`SimulationContext.tsx`) manages:

- **Tick interval**: Configurable speed (1x=3s, 2x=1.5s, 5x=600ms, 10x=300ms)
- **Caso generation**: Probability per tick by speed (20% at 1x → 70% at 10x)
- **Progression**: ~15% of non-closed casos advance one state per tick
- **Cap**: 60 casos max, 50 activity log entries
- **Flash tokens**: Visual highlight when a caso changes state (600ms)
- **Filters**: By estado, territorio, tipologia, urgente, search text
- **Computed**: KPIs, casosPorEstado, metricasSemaforo, casosFiltrados

## Design System

- **Primary**: Teal (`--primary: 174 72% 32%`) — Profamilia brand
- **Fonts**: Inter (body), JetBrains Mono (numbers/code)
- **Custom classes**: `glass-panel`, `hover-glow`, `badge-compact`, `font-mono-jetbrains`, `animate-flash-teal`
- **Motion constraints**: `opacity+y` entrance (0.3s max), `staggerChildren: 0.05`, hover `scale: 1.01` max

## Key Constraints

- Single source of truth: `SimulationContext` (never duplicate state)
- One `setInterval` only — use `ticks` to drive animations
- Always use `useSimulation()` hook to access context
- Use `cn()` for conditional class merging
- Use `navigate()` from react-router for navigation, never `window.location`
