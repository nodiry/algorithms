import { Github } from "lucide-react";
import { useLang } from "../i18n";
import { COOKED, LANG_NAMES } from "../kitchen";
import { LANGS, type Lang } from "../lang";

const REPO = "https://github.com/nodiry/algorithms";

export function TopBar() {
  const { lang, setLang } = useLang();
  return (
    <header className="sticky top-0 z-20 h-14 border-b border-white/5 bg-gray-950/90 backdrop-blur">
      <div className="mx-auto flex h-full max-w-screen-xl items-center justify-between gap-3 px-4">
        <a href="https://glasscube.uz" className="flex min-w-0 items-center gap-2">
          <img src="/favicon.png" alt="" className="size-7 shrink-0" />
          <span className="truncate text-sm font-bold tracking-tight">
            glasscube <span className="font-medium text-white/60">Algorithms</span>
          </span>
        </a>
        <nav className="flex shrink-0 items-center gap-1 text-sm text-white/60">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            aria-label="Language"
            className="rounded-lg bg-transparent px-2 py-1.5 hover:bg-white/5 hover:text-white"
          >
            {LANGS.map((l) => (
              <option key={l} value={l} className="bg-gray-900 text-white">
                {LANG_NAMES[l]}
              </option>
            ))}
          </select>
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-white/5 hover:text-white"
          >
            <Github size={15} />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href="https://glasscube.uz"
            className="rounded-lg px-2 py-1.5 hover:bg-white/5 hover:text-white"
          >
            glasscube.uz
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Cooked() {
  const { lang } = useLang();
  const [before, after] = COOKED[lang];
  return (
    <p>
      {before}
      <a
        href="https://github.com/nodiry"
        target="_blank"
        rel="noreferrer"
        className="text-white/70 underline underline-offset-4 hover:text-white"
      >
        Nodiry
      </a>
      {after}
    </p>
  );
}
