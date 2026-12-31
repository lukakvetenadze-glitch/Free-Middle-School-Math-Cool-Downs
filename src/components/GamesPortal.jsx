import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Car,
  Cpu,
  Crosshair,
  Dices,
  Flame,
  Gamepad2,
  Globe,
  GraduationCap,
  HelpCircle,
  Loader2,
  Maximize2,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Users,
  X,
  Zap
} from "lucide-react";
import { MmaGameView } from "./MmaGameView";
const CUSTOM_GAMES_KEY = "fmsm_custom_games_v1";
const GAMEPIX_PAGE_SIZE = 96;
const CATEGORIES = [
  "All Games",
  "Featured",
  "Simulator",
  "Academy",
  "RPG",
  "Quizzes",
  "Shooters",
  "Two-Player",
  "Casual",
  "Board Games",
  "Racing",
  "For Boys",
  "Horror",
  "Basketball & Sports",
  "MMA & Fighting"
];
const ACCENT_POOL = ["#ea580c", "#dc2626", "#16a34a", "#0284c7", "#7c3aed", "#d97706", "#0891b2", "#e11d48"];
function isSafeEmbedUrl(url) {
  const trimmed = url.trim();
  if (trimmed.startsWith("/games/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
function buildEmbedUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!isSafeEmbedUrl(trimmed)) return "";
  if (trimmed.startsWith("/games/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname === "html5.gamedistribution.com" && !parsed.searchParams.has("gd_sdk_referrer_url")) {
      const refUrl = typeof window !== "undefined" ? window.location.origin + window.location.pathname : "https://example.com/";
      parsed.searchParams.set("gd_sdk_referrer_url", refUrl);
    }
    return parsed.toString();
  } catch {
    return "";
  }
}
function mapGamePixCategory(rawCat, title = "") {
  const c = `${rawCat} ${title}`.toLowerCase();
  if (c.includes("horror") || c.includes("scary") || c.includes("backroom") || c.includes("imposter") || c.includes("ghost")) {
    return "Horror";
  }
  if (c.includes("rpg") || c.includes("role-playing") || c.includes("dungeon")) return "RPG";
  if (c.includes("quiz") || c.includes("trivia") || c.includes("flag")) return "Quizzes";
  if (c.includes("chess") || c.includes("checkers") || c.includes("board") || c.includes("ludo") || c.includes("uno")) {
    return "Board Games";
  }
  if (c.includes("two-player") || c.includes("2 player") || c.includes("multiplayer")) return "Two-Player";
  if (c.includes("simulat") || c.includes("supermarket") || c.includes("minecraft") || c.includes("craft") || c.includes("tycoon")) {
    return "Simulator";
  }
  if (c.includes("math") || c.includes("educat") || c.includes("laser") || c.includes("mirror") || c.includes("logic")) {
    return "Academy";
  }
  if (c.includes("shoot") || c.includes("fps") || c.includes("sniper") || c.includes("gun") || c.includes("tank")) {
    return "Shooters";
  }
  if (c.includes("fight") || c.includes("box") || c.includes("wrestl") || c.includes("mma")) return "MMA & Fighting";
  if (c.includes("sport") || c.includes("basket") || c.includes("volley") || c.includes("soccer") || c.includes("tennis") || c.includes("ball")) {
    return "Basketball & Sports";
  }
  if (c.includes("rac") || c.includes("driv") || c.includes("car") || c.includes("bike") || c.includes("drift") || c.includes("police")) {
    return "Racing";
  }
  return "Casual";
}
function getCategoryIcon(cat) {
  if (cat === "Simulator") return Cpu;
  if (cat === "Academy") return GraduationCap;
  if (cat === "RPG") return Shield;
  if (cat === "Quizzes") return HelpCircle;
  if (cat === "Shooters") return Crosshair;
  if (cat === "Two-Player") return Users;
  if (cat === "Casual") return Sparkles;
  if (cat === "Board Games") return Dices;
  if (cat === "Racing") return Car;
  if (cat === "For Boys") return Flame;
  if (cat === "Horror") return Skull;
  if (cat === "MMA & Fighting") return Swords;
  if (cat === "Basketball & Sports") return Trophy;
  if (cat === "Action") return Zap;
  if (cat === "Skill & Timing") return Target;
  return Gamepad2;
}
const GameTileImage = ({ src, alt, eager, category, accent }) => {
  const [attempt, setAttempt] = useState(0);
  const Icon = getCategoryIcon(category);
  const currentSrc = useMemo(() => {
    if (!src) return "";
    if (attempt === 0) return src;
    if (attempt === 1 && src.includes("?w=512")) return src.replace("?w=512", "?w=320");
    if (attempt === 1 && src.endsWith(".jpeg")) return src.replace(/\.jpeg$/, ".jpg");
    return "";
  }, [src, attempt]);
  if (!currentSrc) {
    return <div className="absolute inset-0 overflow-hidden">
        <div
      className="absolute -right-6 -top-6 w-28 h-28 rounded-full opacity-25 transition-transform duration-200 group-hover:scale-125"
      style={{ background: accent }}
    />
        <div
      className="absolute -left-8 bottom-8 w-40 h-10 -rotate-12 opacity-20"
      style={{ background: accent }}
    />
        <div className="absolute inset-0 flex items-center justify-center pb-9">
          <Icon className="w-12 h-12 text-white/45 group-hover:text-white/75 group-hover:scale-110 transition-all duration-150" />
        </div>
      </div>;
  }
  return <img
    src={currentSrc}
    alt={alt}
    referrerPolicy="no-referrer"
    loading={eager ? "eager" : "lazy"}
    onError={() => setAttempt((a) => a + 1)}
    className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
  />;
};
export const GamesPortal = ({ onExitToMath }) => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Games");
  const [visibleCount, setVisibleCount] = useState(60);
  const [activeGame, setActiveGame] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(false);
  const [feedPage, setFeedPage] = useState(23);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedStatus, setFeedStatus] = useState("");
  const [feedExhausted, setFeedExhausted] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCat, setNewCat] = useState("Arcade");
  const [newUrl, setNewUrl] = useState("");
  const [newLicense, setNewLicense] = useState("Official Embed");
  const [addError, setAddError] = useState("");
  const playerWrapRef = useRef(null);
  useEffect(() => {
    let alive = true;
    fetch("./games.json").then((res) => {
      if (!res.ok) throw new Error("Failed to load catalog.");
      return res.json();
    }).then((data) => {
      if (!alive) return;
      let custom = [];
      try {
        const raw = localStorage.getItem(CUSTOM_GAMES_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            custom = parsed.filter(
              (item) => item && typeof item.iframeSrc === "string" && !item.iframeSrc.startsWith("/games/")
            );
          }
        }
      } catch {
        custom = [];
      }
      setGames([...custom, ...data.games || []]);
      setLoading(false);
    }).catch(() => {
      if (!alive) return;
      setLoadError("Could not load the game catalog JSON.");
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!activeGame || activeGame.engine !== "iframe") return;
    setIframeLoading(true);
    const timer = window.setTimeout(() => setIframeLoading(false), 6e3);
    return () => window.clearTimeout(timer);
  }, [activeGame, iframeKey]);
  const loadFromGamePixFeed = useCallback(async () => {
    if (feedLoading || feedExhausted) return;
    setFeedLoading(true);
    setFeedStatus("");
    try {
      const endpoint = `https://feeds.gamepix.com/v2/json/?order=quality&page=${feedPage}&pagination=${GAMEPIX_PAGE_SIZE}&sid=1`;
      const res = await fetch(endpoint);
      if (!res.ok) {
        throw new Error(`Feed returned status ${res.status}`);
      }
      const payload = await res.json();
      const items = Array.isArray(payload.items) ? payload.items : [];
      if (items.length === 0) {
        setFeedExhausted(true);
        setFeedStatus("Reached the end of the official GamePix feed.");
        setFeedLoading(false);
        return;
      }
      const mapped = [];
      items.forEach((item, idx) => {
        const rawUrl = typeof item.url === "string" ? item.url.trim() : "";
        if (!item.title || !isSafeEmbedUrl(rawUrl) || !rawUrl.startsWith("https://")) return;
        const catName = typeof item.category === "string" ? item.category : item.category && typeof item.category.name === "string" ? item.category.name : "Arcade";
        const thumb = (item.banner_image || item.image || item.thumbnail || "").replace(/\?w=\d+$/, "?w=512");
        const safeThumb = thumb.startsWith("https://") ? thumb : "";
        const idStr = `gpx-${String(item.id || item.title).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
        mapped.push({
          id: idStr,
          title: item.title.trim(),
          category: mapGamePixCategory(catName, item.title),
          tags: [mapGamePixCategory(catName, item.title)],
          license: "GamePix Official Embed",
          featured: false,
          size: "standard",
          engine: "iframe",
          iframeSrc: rawUrl,
          image: safeThumb,
          accent: ACCENT_POOL[(feedPage * GAMEPIX_PAGE_SIZE + idx) % ACCENT_POOL.length],
          controls: "Controls shown inside game frame",
          description: item.description || "Official HTML5 browser game playable right inside this page."
        });
      });
      setGames((prev) => {
        const seen = new Set(prev.map((g) => g.id));
        const unique = mapped.filter((g) => {
          if (seen.has(g.id)) return false;
          seen.add(g.id);
          return true;
        });
        setVisibleCount((v) => Math.max(v, prev.length + unique.length));
        setFeedStatus(
          unique.length > 0 ? `Added ${unique.length} more official games right inside your catalog.` : "No new unique games on this page \u2014 click again to continue."
        );
        return [...prev, ...unique];
      });
      if (!payload.next_url) {
        setFeedExhausted(true);
      } else {
        setFeedPage((p) => p + 1);
      }
    } catch {
      setFeedStatus("Could not reach the live GamePix feed right now. All pre-loaded games remain ready.");
    } finally {
      setFeedLoading(false);
    }
  }, [feedExhausted, feedLoading, feedPage]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      const catOk = category === "All Games" || (category === "Featured" ? Boolean(g.featured) : g.category === category || Array.isArray(g.tags) && g.tags.includes(category));
      if (!catOk) return false;
      if (!q) return true;
      return g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q) || Array.isArray(g.tags) && g.tags.some((t) => t.toLowerCase().includes(q)) || g.license.toLowerCase().includes(q) || g.description.toLowerCase().includes(q);
    });
  }, [games, query, category]);
  useEffect(() => {
    setVisibleCount(60);
  }, [query, category]);
  const handleAddCustomGame = (e) => {
    e.preventDefault();
    setAddError("");
    if (!newTitle.trim()) {
      setAddError("Enter a game title.");
      return;
    }
    if (!isSafeEmbedUrl(newUrl) || !newUrl.trim().startsWith("https://")) {
      setAddError("Use a valid https:// official embed URL.");
      return;
    }
    const entry = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCat,
      license: newLicense.trim() || "Official Embed",
      featured: true,
      size: "standard",
      engine: "iframe",
      iframeSrc: newUrl.trim(),
      accent: "#2563eb",
      controls: "Controls provided inside game frame",
      description: "Custom official embed added to your local catalog."
    };
    setGames((prev) => [entry, ...prev]);
    try {
      const raw = localStorage.getItem(CUSTOM_GAMES_KEY);
      const list = raw ? JSON.parse(raw) : [];
      localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify([entry, ...list]));
    } catch {
    }
    setNewTitle("");
    setNewUrl("");
    setShowAddModal(false);
  };
  const toggleFullscreen = () => {
    const el = playerWrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {
      });
    } else {
      el.requestFullscreen?.().catch(() => {
      });
    }
  };
  if (activeGame?.engine === "three-mma") {
    return <MmaGameView onExit={() => setActiveGame(null)} />;
  }
  if (activeGame) {
    const embedSrc = buildEmbedUrl(activeGame.iframeSrc);
    return <div ref={playerWrapRef} className="min-h-screen h-screen flex flex-col bg-[#070B14] text-white">
        <header className="h-14 shrink-0 px-4 bg-[#0D1424] border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
      onClick={() => setActiveGame(null)}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-md whitespace-nowrap shrink-0"
    >
              <ArrowLeft className="w-3.5 h-3.5" />
              Games
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-bold truncate">{activeGame.title}</h1>
              <p className="text-[11px] text-slate-400 truncate">{activeGame.controls}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden lg:inline text-[11px] text-slate-400">{activeGame.license}</span>
            <button
      onClick={() => setIframeKey((k) => k + 1)}
      className="p-2 bg-white/10 hover:bg-white/20 rounded-md"
      title="Restart game"
      aria-label="Restart game"
    >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
      onClick={toggleFullscreen}
      className="p-2 bg-white/10 hover:bg-white/20 rounded-md"
      title="Fullscreen"
      aria-label="Fullscreen"
    >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
      onClick={onExitToMath}
      className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 rounded-md whitespace-nowrap shrink-0"
    >
              Exit
            </button>
          </div>
        </header>

        <div className="flex-1 bg-black relative">
          {iframeLoading && <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#070B14]/95 pointer-events-none">
              <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
              <p className="text-sm font-semibold text-white">Loading {activeGame.title}...</p>
              <p className="text-xs text-slate-400">Playing directly inside this page</p>
            </div>}
          {embedSrc ? <iframe
      key={iframeKey}
      src={embedSrc}
      title={activeGame.title}
      onLoad={() => setIframeLoading(false)}
      className="w-full h-full border-0"
      allow="fullscreen; autoplay; gamepad; clipboard-write; accelerometer; gyroscope; encrypted-media; payment"
      allowFullScreen
      referrerPolicy="origin"
    /> : <div className="h-full flex items-center justify-center text-sm text-red-400">
              Invalid embed URL.
            </div>}
        </div>
      </div>;
  }
  const displayed = filtered.slice(0, visibleCount);
  return <div className="min-h-screen bg-[#0B101B] text-[#F1F5F9] flex flex-col">
      {
    /* Top Bar */
  }
      <header className="sticky top-0 z-20 bg-[#0F172A] border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight whitespace-nowrap" style={{ fontFamily: "var(--font-display)" }}>
              Arcade Catalog
            </h1>
            <span className="hidden sm:inline text-xs text-slate-400 tabular-nums whitespace-nowrap">
              {games.length.toLocaleString()} official games
            </span>
          </div>

          <div className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
    type="search"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder="Search tennis, basketball, MMA, Moto X3M, chess..."
    aria-label="Search games"
    className="w-full pl-9 pr-3 py-2 text-sm bg-[#090E1A] border border-white/15 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
    onClick={() => setShowAddModal(true)}
    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-md whitespace-nowrap"
  >
              <Plus className="w-3.5 h-3.5" />
              Add Embed
            </button>
            <button
    onClick={onExitToMath}
    className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors whitespace-nowrap"
  >
              Exit
            </button>
          </div>
        </div>

        {
    /* Category Filter Buttons */
  }
        <div className="border-t border-white/10 bg-[#0D1322]">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto">
            {CATEGORIES.map((cat) => {
    const active = category === cat;
    return <button
      key={cat}
      onClick={() => setCategory(cat)}
      className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${active ? "bg-amber-400 text-slate-950" : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"}`}
    >
                  {cat}
                </button>;
  })}
          </div>
        </div>
      </header>

      {
    /* Dense Square Game Tile Grid with Big Featured Tiles */
  }
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 lg:px-6 py-6 space-y-6">
        {loading ? <div className="py-24 text-center text-sm text-slate-400">Loading official game catalog...</div> : loadError ? <div className="py-24 text-center text-sm text-red-400">{loadError}</div> : displayed.length === 0 ? <div className="py-24 text-center space-y-3">
            <p className="text-slate-300 text-base font-semibold">No games match “{query}”.</p>
            <button
    onClick={() => {
      setQuery("");
      setCategory("All Games");
    }}
    className="px-4 py-2 text-xs font-semibold bg-blue-600 rounded-md"
  >
              Reset Filters
            </button>
          </div> : <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 tabular-nums">
              <span>Showing {displayed.length.toLocaleString()} of {filtered.length.toLocaleString()} unique games</span>
              <span>In-page embeds: GamePix Official Catalog (28,900+ live) · GameDistribution</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5 [grid-auto-flow:dense]">
              {displayed.map((game) => {
    const isLarge = game.size === "large" && !query && (category === "All Games" || category === "Featured" || category === game.category || Boolean(game.tags?.includes(category)));
    return <button
      key={game.id}
      onClick={() => setActiveGame(game)}
      className={`group relative aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-amber-400 text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${isLarge ? "col-span-2 row-span-2" : "col-span-1 row-span-1"}`}
      style={{
        background: `linear-gradient(145deg, ${game.accent}44 0%, #0F172A 78%)`
      }}
    >
                    <GameTileImage
      src={game.image}
      alt={game.title}
      eager={isLarge}
      category={game.category}
      accent={game.accent}
    />

                    {
      /* Measured contrast scrim so white titles are always legible */
    }
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 p-3 flex flex-col gap-0.5">
                      <span className="text-[11px] text-slate-300/90 truncate">{game.category}</span>
                      <h3
      className={`font-bold text-white leading-tight truncate ${isLarge ? "text-2xl sm:text-3xl" : "text-sm"}`}
      style={{ fontFamily: isLarge ? "var(--font-display)" : void 0 }}
    >
                        {game.title}
                      </h3>
                      {isLarge && <p className="text-xs text-slate-300 line-clamp-2 mt-1 max-w-sm">
                          {game.description}
                        </p>}
                    </div>
                  </button>;
  })}
            </div>

            <div className="flex flex-col items-center gap-3 pt-4">
              <div className="flex flex-wrap items-center justify-center gap-3">
                {visibleCount < filtered.length && <button
    onClick={() => setVisibleCount((v) => v + 60)}
    className="px-6 py-2.5 text-sm font-semibold bg-[#1E293B] hover:bg-[#334155] border border-white/15 rounded-lg transition-colors tabular-nums"
  >
                    Show More ({(filtered.length - visibleCount).toLocaleString()} more loaded)
                  </button>}

                {!feedExhausted && <button
    onClick={loadFromGamePixFeed}
    disabled={feedLoading}
    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white rounded-lg transition-colors"
  >
                    <Globe className="w-4 h-4" />
                    {feedLoading ? "Loading GamePix Feed..." : `Load ${GAMEPIX_PAGE_SIZE} More From Official GamePix Catalog`}
                  </button>}
              </div>

              {feedStatus && <p className="text-xs text-slate-400 text-center max-w-xl">{feedStatus}</p>}
            </div>
          </>}
      </main>

      {
    /* Add Official Embed Modal */
  }
      {showAddModal && <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-white/15 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Add Official Iframe Game</h2>
              <button onClick={() => setShowAddModal(false)} aria-label="Close modal" className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Append any verified official embed using an <span className="font-mono">https://</span> URL (GameDistribution, GamePix, GameMonetize, etc.).
            </p>
            <form onSubmit={handleAddCustomGame} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Game Title</label>
                <input
    type="text"
    value={newTitle}
    onChange={(e) => setNewTitle(e.target.value)}
    className="w-full px-3 py-2 text-sm bg-[#090E1A] border border-white/15 rounded-md"
  />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                  <select
    value={newCat}
    onChange={(e) => setNewCat(e.target.value)}
    className="w-full px-2.5 py-2 text-sm bg-[#090E1A] border border-white/15 rounded-md"
  >
                    {CATEGORIES.filter((c) => c !== "All Games" && c !== "Featured").map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">License / Source</label>
                  <input
    type="text"
    value={newLicense}
    onChange={(e) => setNewLicense(e.target.value)}
    className="w-full px-3 py-2 text-sm bg-[#090E1A] border border-white/15 rounded-md"
  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Official Embed URL</label>
                <input
    type="text"
    value={newUrl}
    onChange={(e) => setNewUrl(e.target.value)}
    placeholder="https://html5.gamedistribution.com/... or https://play.gamepix.com/..."
    className="w-full px-3 py-2 text-sm font-mono bg-[#090E1A] border border-white/15 rounded-md"
  />
              </div>
              {addError && <p className="text-xs text-red-400">{addError}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs bg-white/10 rounded-md">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-bold bg-amber-400 text-slate-950 rounded-md">
                  Add to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>}
    </div>;
};
