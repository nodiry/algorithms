import { motion } from "framer-motion";
import {
  ArrowDown,
  Code,
  Dices,
  Gauge,
  MousePointerClick,
  Hexagon,
  Grid2x2,
  ArrowUpDown,
  GitMerge,
  Zap,
  Layers,
  Network,
  GitBranch,
  MapPin,
  Crosshair,
  Spline,
  TreePine,
  Hash,
  Package,
  Crown,
  Type,
  Binary,
  BarChart2,
} from "lucide-react";
import { ALGORITHMS, CATEGORIES, AlgoId, AlgoMeta } from "../lib/algos";
import { Cooked } from "../components/Brand";
import { HeroDemo } from "../components/HeroDemo";
import { useT } from "../i18n";

interface Props {
  onSelect: (id: AlgoId) => void;
}

const FEATURES = [
  { text: "Step by step", Icon: MousePointerClick },
  { text: "Code for every step", Icon: Code },
  { text: "Your own speed", Icon: Gauge },
  { text: "Nothing to install", Icon: Zap },
];

const iconMap: Record<AlgoId, React.ReactNode> = {
  "conway-hex": <Hexagon size={16} />,
  "conway-square": <Grid2x2 size={16} />,
  "bubble-sort": <ArrowUpDown size={16} />,
  "selection-sort": <Zap size={16} />,
  "insertion-sort": <Layers size={16} />,
  "merge-sort": <GitMerge size={16} />,
  "quick-sort": <ArrowUpDown size={16} />,
  bfs: <Network size={16} />,
  dfs: <GitBranch size={16} />,
  dijkstra: <MapPin size={16} />,
  astar: <Crosshair size={16} />,
  kruskal: <Spline size={16} />,
  prim: <TreePine size={16} />,
  "fibonacci-dp": <Hash size={16} />,
  "knapsack-dp": <Package size={16} />,
  "n-queens": <Crown size={16} />,
  kmp: <Type size={16} />,
  bst: <Binary size={16} />,
  heap: <BarChart2 size={16} />,
};

function AlgoCard({
  algo,
  onSelect,
  index,
}: {
  algo: AlgoMeta;
  onSelect: (id: AlgoId) => void;
  index: number;
}) {
  const t = useT();
  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.04, ease: "easeOut" }}
      onClick={() => onSelect(algo.id)}
      className="group w-full text-left bg-gray-900 border border-white/5 rounded-xl px-3.5 py-3
        hover:border-white/15 hover:bg-gray-800/80 transition-all duration-150
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20
        flex items-center gap-3"
    >
      {/* Icon */}
      <div
        className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center transition-transform duration-150 group-hover:scale-110"
        style={{
          backgroundColor: `${algo.accentColor}20`,
          color: algo.accentColor,
        }}
      >
        {iconMap[algo.id]}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span className="font-medium text-white text-sm truncate leading-tight">
            {t(algo.name)}
          </span>
          {algo.subtitle && (
            <span
              className="text-xs shrink-0"
              style={{ color: algo.accentColor }}
            >
              · {t(algo.subtitle)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs font-mono whitespace-nowrap text-white/30">
            {algo.timeComplexity}
          </span>
          <span className="text-white/15 text-xs">·</span>
          <span className="text-xs text-white/25 truncate">{t(algo.note)}</span>
        </div>
      </div>

      {/* Arrow */}
      <span
        className="text-xs shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pr-0.5"
        style={{ color: algo.accentColor }}
      >
        →
      </span>
    </motion.button>
  );
}

export default function Landing({ onSelect }: Props) {
  const t = useT();
  return (
    <div className="min-h-[calc(100dvh-3.5rem)] bg-gray-950 text-white">
      <section className="relative overflow-hidden border-b border-white/5">
        <div
          className="absolute inset-0 bg-[radial-gradient(var(--viz-edge)_1px,transparent_1px)] bg-size-[24px_24px] opacity-30 mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]"
          aria-hidden
        />
        <div className="relative mx-auto grid min-h-[calc(100dvh-3.5rem)] max-w-6xl items-center gap-14 px-6 py-14 lg:grid-cols-[1fr_1.05fr]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
              {t("Real algorithms, running now")}
            </div>
            <h1 className="mb-5 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              {t("See how")}
              <br />
              <span className="bg-linear-to-r from-violet-500 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
                {t("algorithms think.")}
              </span>
            </h1>
            <p className="mb-8 max-w-md text-base leading-relaxed text-white/60">
              {t("19 algorithms you can watch, pause and change, with the code lighting up at every step.")}
            </p>
            <div className="mb-10 flex flex-wrap gap-3">
              <a
                href="#algorithms"
                className="group flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-[#fff] shadow-lg shadow-violet-500/25 transition-shadow hover:shadow-xl hover:shadow-violet-500/40"
              >
                {t("Pick an algorithm")}
                <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
              </a>
              <button
                onClick={() => onSelect(ALGORITHMS[Math.floor(Math.random() * ALGORITHMS.length)].id)}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/5"
              >
                <Dices size={16} />
                {t("Surprise me")}
              </button>
            </div>
            <ul className="grid max-w-md grid-cols-2 gap-x-6 gap-y-3 text-sm text-white/60">
              {FEATURES.map(({ text, Icon }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon size={16} className="shrink-0 text-violet-400" />
                  {t(text)}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <HeroDemo />
          </motion.div>
        </div>
      </section>

      {/* Algorithm grid by category */}
      <div id="algorithms" className="max-w-5xl mx-auto scroll-mt-14 px-6 py-16 space-y-8">
        {CATEGORIES.map((category) => {
          const algos = ALGORITHMS.filter((a) => a.category === category);
          return (
            <section key={category}>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3 mb-3"
              >
                <h2 className="text-xs font-semibold text-white/35 uppercase tracking-widest">
                  {t(category)}
                </h2>
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-xs text-white/20">{algos.length}</span>
              </motion.div>

              <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                {algos.map((algo, i) => (
                  <AlgoCard
                    key={algo.id}
                    algo={algo}
                    onSelect={onSelect}
                    index={i}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center text-xs text-white/40">
        <Cooked />
      </footer>
    </div>
  );
}
