import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, FastForward, Mic, MicOff, RotateCcw, Volume2, VolumeX } from "lucide-react";
import {
  MMA_FIGHTERS,
  WEIGHT_DIVISIONS
} from "../game/mmaRoster";
import { MmaEngine } from "../game/mmaEngine";
const DEFAULT_HUD = {
  phase: "walkout",
  round: 1,
  timeLeft: 90,
  p1Hp: 100,
  p2Hp: 100,
  p1Stamina: 100,
  p2Stamina: 100,
  p1Points: 0,
  p2Points: 0,
  banner: "",
  commentary: null,
  winnerName: "",
  method: "",
  combo: 0,
  walkoutProgress: 0,
  isSoftwareGl: false
};
export const MmaGameView = ({ onExit }) => {
  const [stage, setStage] = useState("select");
  const [division, setDivision] = useState("lightweight");
  const [arena, setArena] = useState("grand-garden");
  const [quality, setQuality] = useState("high");
  const [aiVsAi, setAiVsAi] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [hud, setHud] = useState(DEFAULT_HUD);
  const divisionFighters = useMemo(
    () => MMA_FIGHTERS.filter((f) => f.division === division),
    [division]
  );
  const [p1Id, setP1Id] = useState(MMA_FIGHTERS.find((f) => f.division === "lightweight").id);
  const [p2Id, setP2Id] = useState(MMA_FIGHTERS.filter((f) => f.division === "lightweight")[1].id);
  useEffect(() => {
    if (!divisionFighters.some((f) => f.id === p1Id)) {
      setP1Id(divisionFighters[0].id);
    }
    if (!divisionFighters.some((f) => f.id === p2Id)) {
      setP2Id(divisionFighters[1]?.id || divisionFighters[0].id);
    }
  }, [divisionFighters, p1Id, p2Id]);
  const p1 = MMA_FIGHTERS.find((f) => f.id === p1Id) || divisionFighters[0];
  const p2 = MMA_FIGHTERS.find((f) => f.id === p2Id) || divisionFighters[1] || divisionFighters[0];
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  useEffect(() => {
    if (stage !== "arena" || !mountRef.current) return;
    const engine = new MmaEngine({
      container: mountRef.current,
      p1,
      p2,
      arena,
      quality,
      aiVsAi,
      onHudUpdate: (next) => setHud(next)
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [stage, p1.id, p2.id, arena, aiVsAi]);
  useEffect(() => {
    engineRef.current?.setQuality(quality);
  }, [quality]);
  useEffect(() => {
    engineRef.current?.setMuted(muted);
  }, [muted]);
  useEffect(() => {
    engineRef.current?.setVoiceEnabled(voiceOn);
  }, [voiceOn]);
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };
  if (stage === "select") {
    return <div className="min-h-screen bg-[#0B0F17] text-[#F1F5F9] flex flex-col">
        <header className="h-14 border-b border-white/10 px-5 flex items-center justify-between gap-4 bg-[#0D131F]">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
              Ultimate MMA 3D
            </h1>
            <span className="text-xs text-slate-400">8 Weight Divisions · 24 Original Fighters</span>
          </div>
          <button
      onClick={onExit}
      className="px-3.5 py-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 rounded-md transition-colors whitespace-nowrap"
    >
            Back to Games
          </button>
        </header>

        <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 py-6 space-y-6">
          {
      /* Weight Division selector */
    }
          <section className="space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-semibold text-slate-300">Weight Division</h2>
              <div className="flex items-center gap-2 text-xs">
                <button
      onClick={() => setArena("grand-garden")}
      className={`px-3 py-1.5 rounded-md border transition-colors ${arena === "grand-garden" ? "bg-amber-500 text-slate-950 border-amber-400 font-semibold" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"}`}
    >
                  Grand Garden
                </button>
                <button
      onClick={() => setArena("backyard-brawl")}
      className={`px-3 py-1.5 rounded-md border transition-colors ${arena === "backyard-brawl" ? "bg-amber-500 text-slate-950 border-amber-400 font-semibold" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"}`}
    >
                  Backyard Brawl
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {WEIGHT_DIVISIONS.map((d) => <button
      key={d.id}
      onClick={() => setDivision(d.id)}
      className={`px-2.5 py-2.5 rounded-md border text-center transition-colors ${division === d.id ? "bg-blue-600 text-white border-blue-400 font-semibold" : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"}`}
    >
                  <div className="text-xs leading-tight whitespace-nowrap truncate">{d.label}</div>
                  <div className="text-[10px] text-slate-300/80 tabular-nums mt-0.5">{d.limitLbs} lbs</div>
                </button>)}
            </div>
          </section>

          {
      /* Fighter Cards for active division */
    }
          <section className="grid gap-4 md:grid-cols-3">
            {divisionFighters.map((f) => {
      const isP1 = p1.id === f.id;
      const isP2 = p2.id === f.id;
      return <div
        key={f.id}
        className={`rounded-xl p-5 border flex flex-col justify-between gap-4 transition-colors ${isP1 ? "bg-[#132136] border-blue-400" : isP2 ? "bg-[#2C1519] border-red-400" : "bg-[#121826] border-white/10"}`}
      >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span>{f.style}</span>
                      <span className="font-mono tabular-nums">{f.record}</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                        {f.name}
                      </h3>
                      <p className="text-xs text-amber-400">“{f.nickname}” · {f.country}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="w-5 h-5 rounded-full border border-white/30" style={{ background: f.skinHex }} title="Skin tone" />
                      <span className="w-5 h-5 rounded border border-white/30" style={{ background: f.shortsPrimary }} title="Shorts color" />
                      <span className="w-5 h-5 rounded border border-white/30" style={{ background: f.shortsTrim }} title="Trim color" />
                      <span className="text-[11px] text-slate-400 ml-1">Special: {f.signatureMove}</span>
                    </div>
                    <div className="space-y-1.5 pt-2 text-[11px] tabular-nums">
                      {[
        ["Power", f.stats.power],
        ["Speed", f.stats.speed],
        ["Grappling", f.stats.grappling],
        ["Cardio", f.stats.cardio],
        ["Chin", f.stats.chin]
      ].map(([label, val]) => <div key={label} className="flex items-center gap-2">
                          <span className="w-16 text-slate-400">{label}</span>
                          <div className="flex-1 h-1.5 bg-white/10 rounded overflow-hidden">
                            <div className="h-full bg-amber-400" style={{ width: `${val}%` }} />
                          </div>
                          <span className="w-6 text-right font-mono text-slate-200">{val}</span>
                        </div>)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
        onClick={() => setP1Id(f.id)}
        className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${isP1 ? "bg-blue-600 text-white" : "bg-white/10 hover:bg-blue-600/70 text-white"}`}
      >
                      {isP1 ? "Selected P1" : "Pick as P1"}
                    </button>
                    <button
        onClick={() => setP2Id(f.id)}
        className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${isP2 ? "bg-red-600 text-white" : "bg-white/10 hover:bg-red-600/70 text-white"}`}
      >
                      {isP2 ? "Opponent" : "Pick Rival"}
                    </button>
                  </div>
                </div>;
    })}
          </section>

          {
      /* Match Launch Bar */
    }
          <section className="bg-[#121826] border border-white/10 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold">
                <span className="text-blue-400">{p1.name}</span>
                <span className="mx-2 text-slate-500">vs</span>
                <span className="text-red-400">{p2.name}</span>
              </div>
              <p className="text-xs text-slate-400">
                Arena: {arena === "grand-garden" ? "Grand Garden" : "Backyard Brawl"} ·{" "}
                Division: {WEIGHT_DIVISIONS.find((d) => d.id === division)?.label}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
      value={quality}
      onChange={(e) => setQuality(e.target.value)}
      aria-label="Graphics Quality"
      className="px-3 py-2 text-xs bg-[#0B0F17] border border-white/15 rounded-md text-slate-200"
    >
                <option value="school-fast">School Fast (No Bloom)</option>
                <option value="balanced">Balanced PBR</option>
                <option value="high">High Detail + Bloom</option>
              </select>
              <button
      onClick={() => setAiVsAi((v) => !v)}
      className={`px-3 py-2 text-xs font-medium rounded-md border ${aiVsAi ? "bg-emerald-700 border-emerald-500 text-white" : "bg-white/5 border-white/15 text-slate-300"}`}
    >
                {aiVsAi ? "AI vs AI Showcase" : "Player vs AI"}
              </button>
              <button
      onClick={() => setStage("arena")}
      className="px-6 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap"
    >
                Start Walkout &amp; Fight
              </button>
            </div>
          </section>
        </main>
      </div>;
  }
  return <div className="relative w-full h-screen bg-[#070A12] overflow-hidden select-none">
      {
    /* Isolated WebGL Canvas Mount */
  }
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {
    /* Minimal Top Fight Broadcast HUD (solid dark rgba, zero backdrop-blur!) */
  }
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-[min(920px,96vw)] flex items-start justify-between gap-4 z-10">
        {
    /* P1 Bars */
  }
        <div className="flex-1 bg-[#0B111E]/90 border border-white/15 rounded-lg p-2.5">
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span className="text-blue-300 truncate">{p1.name}</span>
            <span className="font-mono tabular-nums text-white">{hud.p1Hp}%</span>
          </div>
          <div className="h-3 bg-slate-800 rounded overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-100" style={{ width: `${hud.p1Hp}%` }} />
          </div>
          <div className="h-1.5 bg-slate-800 rounded overflow-hidden mt-1">
            <div className="h-full bg-amber-400 transition-all duration-100" style={{ width: `${hud.p1Stamina}%` }} />
          </div>
        </div>

        {
    /* Center Clock */
  }
        <div className="bg-[#0B111E]/95 border border-amber-400/40 rounded-lg px-4 py-2 text-center shrink-0">
          <div className="text-[10px] font-semibold text-amber-300 tracking-wide">
            {hud.phase === "walkout" ? "WALKOUT" : `ROUND ${hud.round}`}
          </div>
          <div className="text-xl font-mono font-bold text-white tabular-nums leading-tight">
            {formatTime(hud.timeLeft)}
          </div>
        </div>

        {
    /* P2 Bars */
  }
        <div className="flex-1 bg-[#0B111E]/90 border border-white/15 rounded-lg p-2.5">
          <div className="flex justify-between text-xs font-semibold mb-1">
            <span className="font-mono tabular-nums text-white">{hud.p2Hp}%</span>
            <span className="text-red-300 truncate">{p2.name}</span>
          </div>
          <div className="h-3 bg-slate-800 rounded overflow-hidden flex justify-end">
            <div className="h-full bg-red-500 transition-all duration-100" style={{ width: `${hud.p2Hp}%` }} />
          </div>
          <div className="h-1.5 bg-slate-800 rounded overflow-hidden mt-1 flex justify-end">
            <div className="h-full bg-amber-400 transition-all duration-100" style={{ width: `${hud.p2Stamina}%` }} />
          </div>
        </div>
      </div>

      {
    /* Center Action / Walkout Banner */
  }
      {hud.banner && <div className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 z-10 text-center">
          <div
    className="px-6 py-2 bg-[#0B111E]/90 border border-amber-400/50 rounded-md text-2xl sm:text-3xl font-extrabold text-amber-300 tracking-wide"
    style={{ fontFamily: "var(--font-display)" }}
  >
            {hud.banner}
          </div>
        </div>}

      {
    /* KO / Decision End Card */
  }
      {(hud.phase === "ko" || hud.phase === "decision") && <div className="absolute inset-0 flex items-center justify-center bg-black/55 z-20">
          <div className="bg-[#0F172A] border border-amber-400/50 rounded-xl p-7 text-center space-y-4 max-w-sm w-[92vw]">
            <div className="text-xs font-semibold text-amber-400">{hud.method}</div>
            <h2 className="text-3xl font-bold text-white" style={{ fontFamily: "var(--font-display)" }}>
              {hud.winnerName} Wins
            </h2>
            <p className="text-xs text-slate-300 tabular-nums">
              Points: {hud.p1Points} – {hud.p2Points}
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
    onClick={() => engineRef.current?.restartMatch()}
    className="px-4 py-2 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md"
  >
                Rematch
              </button>
              <button
    onClick={() => setStage("select")}
    className="px-4 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-md"
  >
                Fighter Select
              </button>
              <button
    onClick={onExit}
    className="px-4 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-md"
  >
                Exit
              </button>
            </div>
          </div>
        </div>}

      {
    /* Skip Walkout Pill Button */
  }
      {hud.phase === "walkout" && <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20">
          <button
    onClick={() => engineRef.current?.skipWalkout()}
    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md"
  >
            <FastForward className="w-4 h-4" />
            Skip Walkout
          </button>
        </div>}

      {
    /* Live Ringside Commentary Lower-Third */
  }
      {hud.commentary && hud.phase !== "ko" && hud.phase !== "decision" && <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 z-10 w-[min(780px,92vw)] text-center">
          <div className="inline-block bg-[#090D16]/90 border border-white/15 rounded-lg px-4 py-2 text-xs sm:text-sm text-slate-100 leading-snug">
            <span className={`font-bold mr-2 ${hud.commentary.speaker === "Mike" ? "text-amber-400" : "text-sky-400"}`}>
              {hud.commentary.speaker}:
            </span>
            <span>{hud.commentary.text}</span>
          </div>
        </div>}

      {
    /* Collapsible Unified Bottom Control Dock */
  }
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(940px,96vw)] flex flex-col items-center">
        <button
    onClick={() => setDockOpen((v) => !v)}
    className="px-3.5 py-1 text-[11px] font-semibold bg-[#0B111E]/95 border border-b-0 border-white/15 rounded-t-md text-slate-200 inline-flex items-center gap-1"
  >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {dockOpen ? "Hide Controls" : "Show Controls"}
        </button>

        {dockOpen && <div className="w-full bg-[#0B111E]/95 border border-white/15 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            {
    /* Clickable Action Buttons for Trackpad / Touch */
  }
            <div className="flex flex-wrap items-center gap-1.5">
              <button onClick={() => engineRef.current?.triggerAction("jab")} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded">
                Jab (J)
              </button>
              <button onClick={() => engineRef.current?.triggerAction("heavy")} className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded">
                Heavy (K)
              </button>
              <button onClick={() => engineRef.current?.triggerAction("low")} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded">
                Low Kick (L)
              </button>
              <button onClick={() => engineRef.current?.triggerAction("special")} className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded">
                Special (I)
              </button>
              <span className="hidden lg:inline text-[11px] text-slate-400 ml-1">A/D Move · Space Block</span>
            </div>

            <div className="flex items-center gap-1.5">
              <select
    value={quality}
    onChange={(e) => setQuality(e.target.value)}
    aria-label="Quality"
    className="px-2 py-1.5 text-[11px] bg-slate-900 border border-white/15 rounded text-slate-200"
  >
                <option value="school-fast">Fast</option>
                <option value="balanced">Balanced</option>
                <option value="high">High</option>
              </select>
              <button
    onClick={() => setVoiceOn((v) => !v)}
    aria-label="Toggle Announcer Voice"
    title={voiceOn ? "Mute spoken commentary" : "Enable spoken commentary"}
    className={`p-1.5 rounded text-slate-200 ${voiceOn ? "bg-amber-500 text-slate-950" : "bg-white/10 hover:bg-white/20"}`}
  >
                {voiceOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
    onClick={() => setMuted((m) => !m)}
    aria-label="Toggle Audio"
    className="p-1.5 bg-white/10 hover:bg-white/20 rounded text-slate-200"
  >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
    onClick={() => engineRef.current?.restartMatch()}
    aria-label="Restart Match"
    className="p-1.5 bg-white/10 hover:bg-white/20 rounded text-slate-200"
  >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
    onClick={() => setStage("select")}
    className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded text-slate-200 font-medium whitespace-nowrap"
  >
                Fighters
              </button>
              <button
    onClick={onExit}
    className="px-2.5 py-1.5 bg-red-700/80 hover:bg-red-600 rounded text-white font-semibold whitespace-nowrap"
  >
                Exit
              </button>
            </div>
          </div>}
      </div>
    </div>;
};
