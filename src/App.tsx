import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  Search,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Heart,
  X,
  Terminal,
  FastForward,
  Compass,
  Check,
  Copy,
} from "lucide-react";
import {
  ANNIVERSARY_DATE_LABEL,
  ANNIVERSARY_ISO,
  EMBLEM_PHOTO_URL,
  LANGUAGES,
  LOVE_NOTES,
  SIGNATURE_URL,
  STAGE_DEFS,
  TOTAL_PHRASES,
  type LanguagePhrase,
  type StageId,
} from "./data/languages";
import { CarSceneController, type SceneSnapshot } from "./scene/CarScene";

interface LogLine {
  id: number;
  tag: "ok" | "gold" | "dim" | "native";
  prefix: string;
  text: string;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function useTogetherDuration() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const startMs = useMemo(() => new Date(ANNIVERSARY_ISO).getTime(), []);
  const diff = Math.max(0, now - startMs);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<CarSceneController | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [snap, setSnap] = useState<SceneSnapshot>({
    elapsed: 0,
    stage: "chassis",
    phrasesShown: 0,
    langsShown: 0,
    progress: 0,
    exploring: false,
  });

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedLangIdx, setSelectedLangIdx] = useState<number | null>(null);
  const [autoReadIdx, setAutoReadIdx] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeNoteIdx, setActiveNoteIdx] = useState(0);
  const [resultCursor, setResultCursor] = useState(0);

  const together = useTogetherDuration();

  // Mount Three.js 190E Evo II scene once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const ctrl = new CarSceneController(el, (next) => {
      setSnap(next);
    });
    controllerRef.current = ctrl;
    return () => {
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Rotate featured language during `read` stage
  useEffect(() => {
    if (snap.stage !== "read" || selectedLangIdx !== null) return;
    const featured = [1, 2, 14, 8, 19, 15, 9, 21, 10, 22, 0];
    let pointer = 0;
    setAutoReadIdx(featured[0]);
    const id = window.setInterval(() => {
      pointer = (pointer + 1) % featured.length;
      setAutoReadIdx(featured[pointer]);
    }, 2400);
    return () => window.clearInterval(id);
  }, [snap.stage, selectedLangIdx]);

  // Rotate Grace's 5 personal love notes gently during read/forever
  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveNoteIdx((prev) => (prev + 1) % LOVE_NOTES.length);
    }, 4800);
    return () => window.clearInterval(id);
  }, []);

  // Fullscreen sync
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // Keyboard shortcuts: Space = replay, Esc = overview/close, H = hide/show dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      if (e.key === "Escape") {
        if (notesOpen) {
          setNotesOpen(false);
        } else if (searchFocused) {
          setSearchFocused(false);
          searchInputRef.current?.blur();
        } else {
          setSelectedLangIdx(null);
          controllerRef.current?.focusLanguage(null);
          controllerRef.current?.goToOverview();
        }
        return;
      }
      if (inInput) return;
      if (e.key === " ") {
        e.preventDefault();
        setSelectedLangIdx(null);
        controllerRef.current?.replay();
      } else if (e.key.toLowerCase() === "h") {
        setDockCollapsed((v) => !v);
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show curated starting favorites including Kenya / global classics
      return [1, 2, 3, 4, 8, 9, 14, 15, 19, 0].map((idx) => ({
        item: LANGUAGES[idx],
        index: idx,
      }));
    }
    const matches: Array<{ item: LanguagePhrase; index: number }> = [];
    for (let i = 0; i < LANGUAGES.length; i++) {
      const l = LANGUAGES[i];
      if (
        l.lang.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q) ||
        l.forever.toLowerCase().includes(q) ||
        l.love.toLowerCase().includes(q) ||
        (l.roman && l.roman.toLowerCase().includes(q))
      ) {
        matches.push({ item: l, index: i });
      }
      if (matches.length >= 10) break;
    }
    return matches;
  }, [query]);

  const handleSelectLanguage = useCallback((index: number) => {
    setSelectedLangIdx(index);
    setSearchFocused(false);
    setQuery(LANGUAGES[index].lang);
    controllerRef.current?.focusLanguage(index);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedLangIdx(null);
    setQuery("");
    controllerRef.current?.focusLanguage(null);
    controllerRef.current?.goToOverview();
  }, []);

  const handleNextSpotlight = useCallback(() => {
    const next = selectedLangIdx === null ? 0 : (selectedLangIdx + 1) % LANGUAGES.length;
    setSelectedLangIdx(next);
    controllerRef.current?.focusLanguage(next);
  }, [selectedLangIdx]);

  const handleCopySignature = useCallback(() => {
    navigator.clipboard?.writeText(SIGNATURE_URL).then(() => {
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    }).catch(() => {});
  }, []);

  // Build poetic live terminal log driven by timeline progress
  const logLines = useMemo<LogLine[]>(() => {
    const t = snap.elapsed;
    const lines: LogLine[] = [
      { id: 1, tag: "dim", prefix: ">", text: "init mercedes-benz 190E 2.5-16 evo-ii · split white/obsidian" },
    ];
    if (t >= 0.8) {
      lines.push({ id: 2, tag: "ok", prefix: "✓", text: "mounted bold gold grille + x-taped headlamps + emerald underglow" });
    }
    if (t >= 2.2) {
      lines.push({ id: 3, tag: "gold", prefix: "·", text: `anniversary lock: ${ANNIVERSARY_DATE_LABEL} (${together.days} days and counting)` });
    }
    if (t >= 4.0) {
      lines.push({ id: 4, tag: "ok", prefix: "✓", text: "livery etched: ALWAYS & FOREVER // DGO · 12 · 12 · 2025" });
    }
    if (t >= 6.5) {
      const sampleIdx = Math.min(
        LANGUAGES.length - 1,
        Math.floor(((t - 6.5) / 1.4) % LANGUAGES.length)
      );
      const l = LANGUAGES[sampleIdx];
      lines.push({
        id: 5,
        tag: "native",
        prefix: "~",
        text: `weaving [${l.lang}] “${l.forever}” · “${l.love}”`,
      });
    }
    if (t >= 11.0) {
      lines.push({
        id: 6,
        tag: "dim",
        prefix: "+",
        text: `${snap.phrasesShown.toLocaleString()} / ${TOTAL_PHRASES.toLocaleString()} phrases · ${snap.langsShown} / 122 languages`,
      });
    }
    if (selectedLangIdx !== null) {
      const sl = LANGUAGES[selectedLangIdx];
      lines.push({
        id: 7,
        tag: "gold",
        prefix: "→",
        text: `spotlight [${sl.lang}]: “${sl.forever}”  =  “${sl.love}”`,
      });
    } else if (t >= 17.5) {
      lines.push({
        id: 8,
        tag: "ok",
        prefix: "♡",
        text: LOVE_NOTES[activeNoteIdx].line,
      });
    }
    if (t >= 28.5) {
      lines.push({
        id: 9,
        tag: "dim",
        prefix: "↗",
        text: `signed by Grace Faith · ${SIGNATURE_URL}`,
      });
    }
    return lines.slice(-6);
  }, [snap.elapsed, snap.phrasesShown, snap.langsShown, together.days, selectedLangIdx, activeNoteIdx]);

  const activeSpotlight: LanguagePhrase | null =
    selectedLangIdx !== null
      ? LANGUAGES[selectedLangIdx]
      : snap.stage === "read"
      ? LANGUAGES[autoReadIdx]
      : null;

  const activeNote = LOVE_NOTES[activeNoteIdx];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#06070a] text-[#f3f2ed] select-none">
      {/* Isolated Full-Viewport WebGL Stage */}
      <div
        ref={mountRef}
        className="absolute inset-0 z-0 h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Mercedes-Benz 190E Evolution II woven from 22,186 phrases"
      />

      {/* Subtle top & bottom contrast scrims for razor-sharp text legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-[#06070a]/85 via-[#06070a]/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-64 bg-gradient-to-t from-[#06070a]/92 via-[#06070a]/55 to-transparent" />

      {/* Minimal Top Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-5 py-4 sm:px-7">
        <div className="pointer-events-auto flex min-w-0 flex-col">
          <h1 className="font-editorial whitespace-nowrap text-xl font-medium tracking-tight text-[#f4f3ee] sm:text-2xl">
            A 190E for my David
          </h1>
          <p className="font-mono-tech flex items-center gap-2 text-[11px] tracking-wide text-[#9a9fa9]">
            <span>{ANNIVERSARY_DATE_LABEL}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#e5b95b]">DGO</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden text-[#4be88c] sm:inline">
              {together.days}d together
            </span>
          </p>
        </div>

        <nav className="pointer-events-auto flex shrink-0 items-center gap-2">
          {!snap.exploring ? (
            <button
              onClick={() => controllerRef.current?.skipToExplore()}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-[#0b0d12]/88 px-3 py-2 text-xs font-medium text-[#e9e8e3] transition-colors hover:border-[#e5b95b]/60 hover:text-white cursor-pointer"
            >
              <FastForward className="h-3.5 w-3.5 text-[#e5b95b]" />
              <span className="hidden sm:inline">Skip intro</span>
            </button>
          ) : (
            <button
              onClick={handleClearSelection}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-[#0b0d12]/88 px-3 py-2 text-xs font-medium text-[#e9e8e3] transition-colors hover:border-[#4be88c]/60 hover:text-white cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 text-[#4be88c]" />
              <span className="hidden sm:inline">Overview</span>
            </button>
          )}

          <button
            onClick={() => setNotesOpen(true)}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#e5b95b]/40 bg-[#0b0d12]/88 px-3 py-2 text-xs font-medium text-[#f6df9d] transition-colors hover:border-[#e5b95b] hover:bg-[#19160f] cursor-pointer"
          >
            <Heart className="h-3.5 w-3.5 text-[#d94a64]" />
            <span>Why I love you</span>
          </button>

          <button
            onClick={() => {
              setSelectedLangIdx(null);
              controllerRef.current?.replay();
            }}
            title="Replay intro (Space)"
            className="flex items-center justify-center whitespace-nowrap rounded-lg border border-white/12 bg-[#0b0d12]/88 p-2 text-[#d6d8dd] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={toggleFullscreen}
            title="Fullscreen (F)"
            className="hidden items-center justify-center whitespace-nowrap rounded-lg border border-white/12 bg-[#0b0d12]/88 p-2 text-[#d6d8dd] transition-colors hover:border-white/30 hover:text-white sm:flex cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </nav>
      </header>

      {/* Top-Left Search Bar with Cute 190E + Rose Photo */}
      <div className="fixed left-5 top-[78px] z-20 w-[min(360px,calc(100vw-40px))] sm:left-7 sm:top-[84px]">
        <div className="relative flex items-center rounded-xl border border-[#e5b95b]/35 bg-[#0b0d13]/92 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-colors focus-within:border-[#e5b95b]/80">
          {/* Cute miniature square photo right at the search bar */}
          <button
            type="button"
            onClick={() => setNotesOpen(true)}
            title="DGO · Grace Faith & David"
            className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#12141a] cursor-pointer"
          >
            {!photoFailed ? (
              <img
                src={EMBLEM_PHOTO_URL}
                alt="Split-tone Mercedes-Benz 190E hood with a tiny red rose"
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2a2a2f] to-[#0a0c10] text-xs font-semibold text-[#e5b95b]">
                DGO
              </div>
            )}
          </button>

          <Search className="ml-2.5 h-3.5 w-3.5 shrink-0 text-[#e5b95b]" />

          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onFocus={() => {
              setSearchFocused(true);
              setResultCursor(0);
            }}
            onBlur={() => {
              window.setTimeout(() => setSearchFocused(false), 160);
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setResultCursor(0);
              setSearchFocused(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setResultCursor((c) => Math.min(c + 1, searchResults.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setResultCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === "Enter" && searchResults[resultCursor]) {
                e.preventDefault();
                handleSelectLanguage(searchResults[resultCursor].index);
              }
            }}
            placeholder="search uone kama nilikumbuka kuongeza..."
            autoComplete="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent px-2.5 py-1.5 text-[12.5px] text-[#f4f3ee] placeholder-[#8b909a] outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={handleClearSelection}
              aria-label="Clear search"
              className="mr-1 rounded-md p-1 text-[#8b909a] transition-colors hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Instant Dropdown Results across 122 Languages */}
        {searchFocused && (
          <div className="thin-scroll mt-2 max-h-72 overflow-y-auto rounded-xl border border-white/12 bg-[#0a0c12]/96 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
            {searchResults.length === 0 ? (
              <div className="px-3 py-3 text-xs text-[#8b909a]">
                No match yet — try Swahili, Kikuyu, Luo, Japanese, French, Arabic...
              </div>
            ) : (
              searchResults.map(({ item, index }, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectLanguage(index);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                    idx === resultCursor || selectedLangIdx === index
                      ? "bg-[#e5b95b]/16 text-white"
                      : "text-[#dcdfe6] hover:bg-white/6"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#f4f3ee]">
                      {item.lang}
                    </div>
                    <div className="truncate text-[11px] text-[#9398a3]">
                      {item.love}
                    </div>
                  </div>
                  <span className="font-multilingual max-w-[52%] truncate text-right text-xs text-[#e5b95b]">
                    {item.forever}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        <p className="mt-1.5 pl-1 text-[10.5px] tracking-wide text-[#8c929e]">
          drag to orbit · scroll to zoom · 122 languages
        </p>
      </div>

      {/* Subtle Whispered Love Note (Top-Right under header during Read/Explore when notes modal closed) */}
      {!notesOpen && !dockCollapsed && snap.elapsed >= 7.0 && (
        <div
          key={activeNote.index}
          className="animate-fade-rise pointer-events-none fixed right-7 top-[88px] z-10 hidden max-w-[260px] text-right lg:block"
        >
          <p className="font-mono-tech text-[10px] tracking-widest text-[#e5b95b]">
            {activeNote.index} / 05 · {activeNote.title}
          </p>
          <p className="font-editorial mt-0.5 text-xl italic leading-snug text-[#f4f3ee]">
            “{activeNote.line}”
          </p>
        </div>
      )}

      {/* Spotlight Reader Card (Bottom-Right above dock when reading or searching) */}
      {activeSpotlight && !notesOpen && (
        <div className="animate-fade-rise fixed bottom-[210px] right-5 z-20 w-[min(320px,calc(100vw-40px))] rounded-xl border border-[#e5b95b]/40 bg-[#0a0c12]/94 p-4 shadow-[0_16px_44px_rgba(0,0,0,0.6)] sm:bottom-[198px] sm:right-7">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] tracking-wider text-[#4be88c]">
              now reading · {activeSpotlight.region}
            </span>
            {selectedLangIdx !== null && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handleNextSpotlight}
                  className="rounded px-2 py-0.5 text-[11px] font-medium text-[#e5b95b] transition-colors hover:bg-white/8 cursor-pointer"
                >
                  Next
                </button>
                <button
                  onClick={handleClearSelection}
                  aria-label="Close spotlight"
                  className="rounded p-0.5 text-[#8b909a] transition-colors hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-1 text-lg font-semibold tracking-tight text-white">
            {activeSpotlight.lang}
          </div>
          <div className="font-multilingual mt-1.5 text-lg leading-snug text-[#f6df9d]">
            {activeSpotlight.forever}
          </div>
          <div className="font-multilingual mt-1 text-sm text-[#e8eaef]">
            {activeSpotlight.love}
          </div>
          {activeSpotlight.roman && (
            <div className="mt-1 text-[11px] text-[#9398a3]">
              {activeSpotlight.roman}
            </div>
          )}
          <div className="mt-2 border-t border-white/8 pt-2 font-mono-tech text-[10px] text-[#8b909a]">
            = “always and forever” · “i love you”
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`fixed bottom-4 left-1/2 z-20 w-[min(920px,94vw)] -translate-x-1/2 transition-transform duration-300 ease-out ${
          dockCollapsed ? "translate-y-[calc(100%-36px)]" : "translate-y-0"
        }`}
      >
        {/* Collapse Toggle Handle */}
        <div className="flex justify-center">
          <button
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/10 bg-[#0b0d13]/92 px-3.5 py-1 text-[11px] font-medium text-[#b3b8c2] transition-colors hover:text-white cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5 text-[#e5b95b]" />
                <span>Show controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5 text-[#e5b95b]" />
                <span>Hide controls</span>
              </>
            )}
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0c12]/94 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          {/* Quote + Stats + Stage Controls */}
          <div className="px-4 pt-3.5 pb-3 sm:px-6">
            <p className="font-editorial text-center text-lg italic leading-snug text-[#f4f3ee] sm:text-xl [text-wrap:balance]">
              “I said it’s always and forever — now I am saying it{" "}
              <span className="not-italic text-[#e5b95b]">22,186</span> times in{" "}
              <span className="not-italic text-[#4be88c]">122</span> languages”
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              {/* Live Tabular Counters */}
              <div className="font-mono-tech flex items-center gap-4 text-xs">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-semibold text-white">
                    {snap.phrasesShown.toLocaleString()}
                  </span>
                  <span className="text-[10.5px] text-[#8f95a1]">
                    phrases woven
                  </span>
                </div>
                <span aria-hidden="true" className="text-white/15">
                  /
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-base font-semibold text-[#e5b95b]">
                    {snap.langsShown}
                  </span>
                  <span className="text-[10.5px] text-[#8f95a1]">languages</span>
                </div>
              </div>

              {/* Interactive Stage Selector Tabs */}
              <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1">
                {STAGE_DEFS.map((st) => {
                  const active = snap.stage === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => controllerRef.current?.jumpToStage(st.id)}
                      className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#e5b95b] text-[#111216]"
                          : "text-[#9da3af] hover:text-white"
                      }`}
                    >
                      {st.label}
                    </button>
                  );
                })}
              </div>

              {/* Terminal toggle & timer */}
              <div className="flex items-center gap-2.5">
                <span className="font-mono-tech text-[11px] text-[#8f95a1]">
                  {formatTimer(snap.elapsed)}
                </span>
                <button
                  type="button"
                  onClick={() => setTerminalOpen((v) => !v)}
                  className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    terminalOpen
                      ? "border-[#4be88c]/45 bg-[#4be88c]/10 text-[#4be88c]"
                      : "border-white/10 text-[#9da3af] hover:text-white"
                  }`}
                >
                  <Terminal className="h-3 w-3" />
                  <span className="hidden sm:inline">Log</span>
                </button>
              </div>
            </div>

            {/* Thin Emerald → Gold → Pearl Progress Track */}
            <div className="mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4be88c] via-[#e5b95b] to-[#f4f3ee] transition-[width] duration-150"
                style={{ width: `${Math.round(snap.progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Toggleable Compact Terminal Log + Signed DGO URL */}
          {terminalOpen && (
            <div className="border-t border-white/8 bg-[#07080c]/96 px-4 py-2.5 sm:px-6">
              <div className="font-mono-tech mb-1.5 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2.5 text-[#8f95a1]">
                  <span className="text-[#4be88c]">~/dgo/190e</span>
                  <span className="text-[#e3e4e8]">$ npm run forever</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopySignature}
                  className="flex items-center gap-1.5 text-[10.5px] text-[#e5b95b] transition-colors hover:text-[#f6df9d] cursor-pointer"
                  title="Copy signed link"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3 w-3 text-[#4be88c]" />
                      <span className="text-[#4be88c]">copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>{SIGNATURE_URL}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="font-mono-tech flex flex-col gap-0.5 text-[11px] leading-[18px]">
                {logLines.map((line) => (
                  <div key={line.id} className="flex items-center gap-2 truncate">
                    <span
                      className={
                        line.tag === "ok"
                          ? "text-[#4be88c]"
                          : line.tag === "gold"
                          ? "text-[#e5b95b]"
                          : line.tag === "native"
                          ? "text-[#d94a64]"
                          : "text-[#6e7482]"
                      }
                    >
                      {line.prefix}
                    </span>
                    <span
                      className={`truncate ${
                        line.tag === "dim"
                          ? "text-[#8b909a]"
                          : line.tag === "native"
                          ? "font-multilingual text-[#f6df9d]"
                          : "text-[#d8dbe2]"
                      }`}
                    >
                      {line.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Why I Love You + Anniversary Counter + Signed DGO Tribute */}
      {notesOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setNotesOpen(false)}
        >
          <div
            className="animate-fade-rise thin-scroll relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e5b95b]/35 bg-[#0b0d12] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.8)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setNotesOpen(false)}
              aria-label="Close letter"
              className="absolute right-5 top-5 rounded-lg p-1.5 text-[#8f95a1] transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#12141a]">
                {!photoFailed ? (
                  <img
                    src={EMBLEM_PHOTO_URL}
                    alt="Split-tone Mercedes-Benz 190E with red rose"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-editorial text-lg text-[#e5b95b]">
                    DGO
                  </div>
                )}
              </div>
              <div>
                <p className="font-mono-tech text-[11px] tracking-wider text-[#4be88c]">
                  for david · from grace faith
                </p>
                <h2 className="font-editorial text-3xl font-medium tracking-tight text-white">
                  Always and forever
                </h2>
                <p className="text-xs text-[#9aa0ac]">
                  Since {ANNIVERSARY_DATE_LABEL}
                </p>
              </div>
            </div>

            {/* Live Anniversary Counter */}
            <div className="mt-6 grid grid-cols-4 gap-3 border-y border-white/10 py-4 text-center">
              <div>
                <div className="font-mono-tech text-2xl font-semibold text-[#e5b95b]">
                  {together.days}
                </div>
                <div className="text-[11px] text-[#8f95a1]">days</div>
              </div>
              <div>
                <div className="font-mono-tech text-2xl font-semibold text-white">
                  {String(together.hours).padStart(2, "0")}
                </div>
                <div className="text-[11px] text-[#8f95a1]">hours</div>
              </div>
              <div>
                <div className="font-mono-tech text-2xl font-semibold text-white">
                  {String(together.minutes).padStart(2, "0")}
                </div>
                <div className="text-[11px] text-[#8f95a1]">minutes</div>
              </div>
              <div>
                <div className="font-mono-tech text-2xl font-semibold text-[#4be88c]">
                  {String(together.seconds).padStart(2, "0")}
                </div>
                <div className="text-[11px] text-[#8f95a1]">seconds</div>
              </div>
            </div>

            {/* Grace's 5 Reasons */}
            <div className="mt-6 space-y-4">
              {LOVE_NOTES.map((note) => (
                <div
                  key={note.index}
                  className="border-b border-white/8 pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-tech text-xs text-[#e5b95b]">
                      {note.index}.
                    </span>
                    <h3 className="text-sm font-semibold text-white">
                      {note.line}
                    </h3>
                  </div>
                  <p className="mt-1 pl-7 text-xs leading-relaxed text-[#a4aab5]">
                    {note.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3 text-center">
              <p className="font-editorial text-lg italic text-[#f4f3ee]">
                “I said it’s always and forever — now I am saying it 22,186 times in 122 languages.”
              </p>
              <a
                href={SIGNATURE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-mono-tech mt-2 inline-block text-xs text-[#e5b95b] underline decoration-[#e5b95b]/40 underline-offset-4 transition-colors hover:text-[#f6df9d]"
              >
                {SIGNATURE_URL}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
