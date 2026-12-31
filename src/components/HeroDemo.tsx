import { useEffect, useMemo, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Shuffle } from "lucide-react";
import {
  getAStarFrames,
  getDijkstraFrames,
  type GridCell,
} from "../algorithms/pathfinding/pathfindingFrames";
import { getQuickSortFrames } from "../algorithms/sorting/frames";
import { useT } from "../i18n";

const ROWS = 9;
const COLS = 11;
const BARS = 8;
const START = 4 * COLS + 1;
const END = 4 * COLS + 9;
const TICK_MS = 40;
const WORK_TICKS = 49;
const HOLD_TICKS = 10;
const SEARCH_SHARE = 0.65;
const WEIGHTS = Array.from({ length: ROWS }, () => new Array<number>(COLS).fill(1));

const SCENES = ["Quick Sort", "Dijkstra", "A*"];

const isEnd = (i: number) => i === START || i === END;
const checkedAt = (progress: number, size: number) => Math.round(Math.min(progress / SEARCH_SHARE, 1) * size);
const position = (i: number) => [Math.floor(i / COLS), i % COLS] as const;
const hue = (part: number) => `hsl(${265 - 75 * part} 85% 64%)`;

function shuffled() {
  const list = Array.from({ length: BARS }, (_, i) => i + 1);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function search(frames: typeof getAStarFrames, walls: Set<number>) {
  const grid = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c): GridCell => (walls.has(r * COLS + c) ? "wall" : "empty")),
  );
  const steps = frames(WEIGHTS, grid, ROWS, COLS, ...position(START), ...position(END));
  const last = steps[steps.length - 1];
  const path = last.path ?? [];
  return {
    order: new Map([...last.visited].map((cell, rank) => [cell, rank])),
    path: new Map(path.map((cell, rank) => [cell, rank])),
  };
}

// Only mazes with a real detour where A* clearly checks less than Dijkstra
function clearMaze(): Set<number> {
  for (;;) {
    const walls = new Set(
      Array.from({ length: ROWS * COLS }, (_, i) => i).filter((i) => !isEnd(i) && Math.random() < 0.25),
    );
    const astar = search(getAStarFrames, walls);
    if (astar.path.size < 11) continue;
    if (astar.order.size <= search(getDijkstraFrames, walls).order.size * 0.6) return walls;
  }
}

function Bars({ list, progress }: { list: number[]; progress: number }) {
  const frames = useMemo(() => getQuickSortFrames(list), [list]);
  const { array, comparing, swapping, sorted, pivot } = frames[Math.floor(progress * (frames.length - 1))];
  return (
    <div className="relative size-full">
      {list.map((value) => {
        const at = array.indexOf(value);
        const busy = comparing.includes(at) || swapping.includes(at);
        return (
          <span
            key={value}
            className="absolute bottom-0 rounded-t-md rounded-b-sm transition-all duration-150 ease-out"
            style={{
              width: `calc(${100 / BARS}% - 8px)`,
              height: `${(value / BARS) * 100}%`,
              left: `calc(${(at / BARS) * 100}% + 4px)`,
              backgroundColor: at === pivot ? "#f43f5e" : busy ? "#fbbf24" : hue(value / BARS),
              opacity: busy || at === pivot || sorted.includes(at) ? 1 : 0.45,
            }}
          />
        );
      })}
    </div>
  );
}

function Maze({
  walls,
  run,
  progress,
  onWalls,
  onDrawing,
}: {
  walls: Set<number>;
  run: ReturnType<typeof search>;
  progress: number;
  onWalls: (walls: Set<number>) => void;
  onDrawing: (drawing: boolean) => void;
}) {
  const [brush, setBrush] = useState<"wall" | "erase" | null>(null);
  const { order, path } = run;
  const checked = checkedAt(progress, order.size);
  const walked = ((progress - SEARCH_SHARE) / (1 - SEARCH_SHARE)) * path.size;

  const paint = (e: PointerEvent, mode: "wall" | "erase" | null) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-cell]");
    if (!el) return;
    const cell = Number(el.dataset.cell);
    if (isEnd(cell)) return;
    const next = mode ?? (walls.has(cell) ? "erase" : "wall");
    if (!mode) {
      setBrush(next);
      onDrawing(true);
    }
    if ((next === "wall") === walls.has(cell)) return;
    const copy = new Set(walls);
    if (next === "wall") copy.add(cell);
    else copy.delete(cell);
    onWalls(copy);
  };
  const stop = () => {
    if (!brush) return;
    setBrush(null);
    onDrawing(false);
  };

  return (
    <div
      className="grid size-full touch-pan-y cursor-crosshair select-none gap-1"
      style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      onPointerDown={(e) => paint(e, null)}
      onPointerMove={(e) => brush && paint(e, brush)}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
    >
      {Array.from({ length: ROWS * COLS }, (_, i) => {
        const rank = order.get(i) ?? Infinity;
        const seen = rank < checked;
        const front = seen && rank >= checked - 4 && checked < order.size;
        const onPath = (path.get(i) ?? Infinity) < walked;
        const wall = walls.has(i);
        const color = isEnd(i)
          ? i === START ? "#10b981" : "#f43f5e"
          : wall ? "var(--viz-edge)"
          : onPath ? "#fbbf24"
          : front ? "#22d3ee"
          : seen ? hue(rank / order.size)
          : "var(--viz-dead)";
        return (
          <span
            key={i}
            data-cell={i}
            className={`rounded-md transition-[background-color,scale] duration-200 ${
              onPath || front || isEnd(i) ? "scale-110" : seen ? "scale-95" : wall ? "" : "scale-90"
            }`}
            style={{ backgroundColor: color }}
          />
        );
      })}
    </div>
  );
}

export function HeroDemo() {
  const t = useT();
  const [list, setList] = useState(shuffled);
  const [walls, setWalls] = useState(clearMaze);
  const [drawn, setDrawn] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [{ scene, tick }, setRun] = useState({ scene: 0, tick: 0 });

  const runs = useMemo(() => [search(getDijkstraFrames, walls), search(getAStarFrames, walls)], [walls]);
  const run = runs[Math.max(scene - 1, 0)];
  const progress = Math.min(tick / WORK_TICKS, 1);

  useEffect(() => {
    if (paused || drawing) return;
    const id = setTimeout(() => {
      if (tick < WORK_TICKS + HOLD_TICKS) return setRun({ scene, tick: tick + 1 });
      const next = (scene + 1) % SCENES.length;
      if (next === 0) {
        setList(shuffled());
        if (!drawn) setWalls(clearMaze());
      }
      setRun({ scene: next, tick: 0 });
    }, TICK_MS);
    return () => clearTimeout(id);
  }, [paused, drawing, drawn, scene, tick]);

  const refresh = () => {
    if (scene === 0) setList(shuffled());
    else {
      setWalls(clearMaze());
      setDrawn(false);
    }
    setRun({ scene, tick: 0 });
  };

  const [dijkstra, astar] = runs.map(({ order }) => order.size);
  const caption =
    scene === 0
      ? t("Splits the list around the red number.")
      : !run.path.size
        ? t("No way through. Erase a wall.")
        : scene === 1
          ? `${t("Looks in every direction.")} ${checkedAt(progress, dijkstra)} ${t("cells")}`
          : `${t("Heads for the goal.")} ${checkedAt(progress, astar)} ${t("cells")} (Dijkstra: ${dijkstra})`;

  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        className="absolute -inset-10 rounded-full bg-linear-to-br from-violet-500/30 via-blue-500/20 to-cyan-400/25 blur-3xl"
        aria-hidden
      />
      <div className="relative rounded-3xl border border-white/10 bg-gray-950 p-3 shadow-2xl shadow-violet-500/10 sm:p-4">
        <div className="mb-4 grid grid-cols-3 gap-2">
          {SCENES.map((name, i) => (
            <button
              key={name}
              onClick={() => setRun({ scene: i, tick: 0 })}
              aria-pressed={i === scene}
              className={`px-1 pt-1 text-left text-sm font-semibold transition-colors ${
                i === scene ? "" : "text-white/50 hover:text-white"
              }`}
            >
              <span className="block truncate">{t(name)}</span>
              <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/10">
                <span
                  className="block h-full origin-left rounded-full bg-linear-to-r from-violet-500 to-cyan-500"
                  style={{ transform: `scaleX(${i === scene ? tick / (WORK_TICKS + HOLD_TICKS) : 0})` }}
                />
              </span>
            </button>
          ))}
        </div>

        <div role="img" aria-label={t(SCENES[scene])} style={{ aspectRatio: `${COLS} / ${ROWS}` }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={scene}
              className="size-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {scene === 0 ? (
                <Bars list={list} progress={progress} />
              ) : (
                <Maze
                  walls={walls}
                  run={run}
                  progress={progress}
                  onDrawing={setDrawing}
                  onWalls={(next) => {
                    setWalls(next);
                    setDrawn(true);
                    setRun({ scene, tick: 0 });
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="min-w-0 text-sm font-medium tabular-nums">{caption}</p>
          <div className="flex shrink-0 gap-1">
            {[
              { label: "Shuffle", Icon: Shuffle, onClick: refresh },
              { label: paused ? "Resume" : "Pause", Icon: paused ? Play : Pause, onClick: () => setPaused(!paused) },
            ].map(({ label, Icon, onClick }) => (
              <button
                key={label}
                onClick={onClick}
                aria-label={t(label)}
                title={t(label)}
                className="flex size-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white"
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
