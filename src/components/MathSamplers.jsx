import React, { useState } from "react";
import { RotateCw } from "lucide-react";
export const MathSamplerStage = ({ samplerId }) => {
  const [ratioA, setRatioA] = useState(2);
  const [ratioB, setRatioB] = useState(3);
  const [ratioScale, setRatioScale] = useState(4);
  const [divWhole, setDivWhole] = useState(3);
  const [divDen, setDivDen] = useState(4);
  const [nlStart, setNlStart] = useState(-3);
  const [nlMove, setNlMove] = useState(7);
  const [pctVal, setPctVal] = useState(35);
  const [pctBase, setPctBase] = useState(120);
  const [balX, setBalX] = useState(4);
  const [balCoeff, setBalCoeff] = useState(2);
  const [balAdd, setBalAdd] = useState(3);
  const [slopeM, setSlopeM] = useState(1.5);
  const [slopeB, setSlopeB] = useState(-1);
  const [expBase, setExpBase] = useState(2);
  const [triA, setTriA] = useState(3);
  const [triB, setTriB] = useState(4);
  const [tx, setTx] = useState(2);
  const [ty, setTy] = useState(3);
  const [transMode, setTransMode] = useState("reflectX");
  const [spinAngle, setSpinAngle] = useState(0);
  const [spinHistory, setSpinHistory] = useState([]);
  const segments = [
    { label: "Blue", color: "#1D4ED8" },
    { label: "Teal", color: "#0F766E" },
    { label: "Gold", color: "#D97706" },
    { label: "Blue", color: "#1D4ED8" },
    { label: "Slate", color: "#475569" },
    { label: "Teal", color: "#0F766E" }
  ];
  const handleSpin = () => {
    const extra = 720 + Math.floor(Math.random() * 360);
    const next = spinAngle + extra;
    setSpinAngle(next);
    const norm = (360 - next % 360) % 360;
    const idx = Math.floor(norm / 60) % segments.length;
    setSpinHistory((prev) => [segments[idx].label, ...prev].slice(0, 18));
  };
  if (samplerId === "ratios") {
    const rows = [1, 2, 3, 4, 5, ratioScale].filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b);
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Ratio Table Builder</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Adjust the base ratio and scale factor to see equivalent ratios.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Part A: <span className="font-mono tabular-nums text-[#103E78]">{ratioA}</span>
            <input type="range" min={1} max={8} value={ratioA} onChange={(e) => setRatioA(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Part B: <span className="font-mono tabular-nums text-[#0F766E]">{ratioB}</span>
            <input type="range" min={1} max={9} value={ratioB} onChange={(e) => setRatioB(Number(e.target.value))} className="mt-2 w-full accent-[#0F766E]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Scale Factor: <span className="font-mono tabular-nums text-[#10233D]">×{ratioScale}</span>
            <input type="range" min={2} max={10} value={ratioScale} onChange={(e) => setRatioScale(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
        </div>
        <div className="overflow-x-auto border border-[#D8E2EE] rounded-lg">
          <table className="w-full text-sm tabular-nums">
            <thead className="bg-[#EEF3F9] text-[#10233D]">
              <tr>
                <th className="px-4 py-2.5 text-left font-semibold">Multiplier</th>
                {rows.map((m) => <th key={m} className={`px-4 py-2.5 text-center font-semibold ${m === ratioScale ? "bg-[#DCE8F8] text-[#103E78]" : ""}`}>
                    ×{m}
                  </th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF2] bg-white">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#103E78]">Part A</td>
                {rows.map((m) => <td key={m} className={`px-4 py-2.5 text-center font-mono ${m === ratioScale ? "bg-[#F0F5FC] font-bold text-[#103E78]" : ""}`}>
                    {ratioA * m}
                  </td>)}
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F766E]">Part B</td>
                {rows.map((m) => <td key={m} className={`px-4 py-2.5 text-center font-mono ${m === ratioScale ? "bg-[#F0F5FC] font-bold text-[#0F766E]" : ""}`}>
                    {ratioB * m}
                  </td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-sm">
            <span className="w-16 font-medium text-[#103E78]">Part A</span>
            <div className="flex-1 bg-[#EDF2F8] h-7 rounded overflow-hidden">
              <div className="bg-[#1D4ED8] h-full transition-all duration-150" style={{ width: `${Math.min(100, ratioA / (ratioA + ratioB) * 100)}%` }} />
            </div>
            <span className="w-14 text-right font-mono tabular-nums">{ratioA * ratioScale}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="w-16 font-medium text-[#0F766E]">Part B</span>
            <div className="flex-1 bg-[#EDF2F8] h-7 rounded overflow-hidden">
              <div className="bg-[#0F766E] h-full transition-all duration-150" style={{ width: `${Math.min(100, ratioB / (ratioA + ratioB) * 100)}%` }} />
            </div>
            <span className="w-14 text-right font-mono tabular-nums">{ratioB * ratioScale}</span>
          </div>
        </div>
      </div>;
  }
  if (samplerId === "fractions") {
    const pieces = divWhole * divDen;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Fraction Division Visual Model</h2>
          <p className="mt-1 text-sm text-[#4A607A]">See how many unit fractions fit inside a whole number.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Whole Number: <span className="font-mono tabular-nums text-[#103E78]">{divWhole}</span>
            <input type="range" min={1} max={5} value={divWhole} onChange={(e) => setDivWhole(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Unit Fraction: <span className="font-mono tabular-nums text-[#103E78]">1/{divDen}</span>
            <input type="range" min={2} max={6} value={divDen} onChange={(e) => setDivDen(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
        </div>
        <div className="text-lg font-mono font-semibold text-[#10233D] bg-white border border-[#D8E2EE] rounded-lg px-4 py-3 tabular-nums">
          {divWhole} ÷ (1/{divDen}) = {divWhole} × {divDen} = <span className="text-[#1D4ED8]">{pieces} pieces</span>
        </div>
        <div className="grid gap-3">
          {Array.from({ length: divWhole }).map((_, wIdx) => <div key={wIdx} className="flex items-center gap-3">
              <span className="w-16 text-xs font-medium text-[#4A607A] tabular-nums">Whole {wIdx + 1}</span>
              <div className="flex-1 grid gap-1" style={{ gridTemplateColumns: `repeat(${divDen}, minmax(0, 1fr))` }}>
                {Array.from({ length: divDen }).map((__, pIdx) => <div
      key={pIdx}
      className="h-11 rounded border border-[#1D4ED8]/40 bg-[#DBEAFE] flex items-center justify-center text-xs font-mono font-semibold text-[#103E78]"
    >
                    1/{divDen}
                  </div>)}
              </div>
            </div>)}
        </div>
      </div>;
  }
  if (samplerId === "numberline") {
    const end = nlStart + nlMove;
    const min = -12;
    const max = 12;
    const toX = (n) => 40 + (n - min) / (max - min) * 620;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Integer Number Line Lab</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Move left for negative addition and right for positive addition.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Starting Value: <span className="font-mono tabular-nums text-[#103E78]">{nlStart}</span>
            <input type="range" min={-8} max={8} value={nlStart} onChange={(e) => setNlStart(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Jump Amount: <span className="font-mono tabular-nums text-[#0F766E]">{nlMove >= 0 ? `+${nlMove}` : nlMove}</span>
            <input type="range" min={-8} max={8} value={nlMove} onChange={(e) => setNlMove(Number(e.target.value))} className="mt-2 w-full accent-[#0F766E]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-4 overflow-x-auto">
          <svg viewBox="0 0 700 150" className="w-full min-w-[540px] h-auto">
            <line x1={25} y1={95} x2={675} y2={95} stroke="#334155" strokeWidth={2.5} />
            {Array.from({ length: max - min + 1 }).map((_, i) => {
      const val = min + i;
      const x = toX(val);
      return <g key={val}>
                  <line x1={x} y1={val === 0 ? 82 : 88} x2={x} y2={val === 0 ? 108 : 102} stroke={val === 0 ? "#103E78" : "#64748B"} strokeWidth={val === 0 ? 2.5 : 1.5} />
                  <text x={x} y={125} textAnchor="middle" fontSize={11} fill={val === 0 ? "#103E78" : "#475569"} fontWeight={val === 0 ? 700 : 500} className="font-mono">
                    {val}
                  </text>
                </g>;
    })}
            <path
      d={`M ${toX(nlStart)} 90 Q ${(toX(nlStart) + toX(end)) / 2} 22 ${toX(end)} 90`}
      fill="none"
      stroke="#0F766E"
      strokeWidth={3}
      strokeDasharray="6 4"
    />
            <circle cx={toX(nlStart)} cy={95} r={7} fill="#1D4ED8" />
            <circle cx={toX(end)} cy={95} r={8} fill="#0F766E" />
          </svg>
        </div>
        <div className="text-lg font-mono font-semibold text-[#10233D] bg-[#F4F7FB] border border-[#D8E2EE] rounded-lg px-4 py-3 tabular-nums">
          {nlStart} + ({nlMove}) = <span className="text-[#0F766E]">{end}</span>
          <span className="ml-6 text-sm font-normal text-[#4A607A]">Distance from 0: |{end}| = {Math.abs(end)}</span>
        </div>
      </div>;
  }
  if (samplerId === "percents") {
    const part = Math.round(pctVal / 100 * pctBase * 100) / 100;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Percent Strip Calculator</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Explore the relationship between percent, part, and whole.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Percent: <span className="font-mono tabular-nums text-[#103E78]">{pctVal}%</span>
            <input type="range" min={0} max={100} step={5} value={pctVal} onChange={(e) => setPctVal(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Whole Value: <span className="font-mono tabular-nums text-[#103E78]">{pctBase}</span>
            <input type="range" min={20} max={400} step={10} value={pctBase} onChange={(e) => setPctBase(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-5 space-y-3">
          <div className="flex justify-between text-xs font-mono text-[#4A607A] tabular-nums">
            <span>0% (0)</span>
            <span>25% ({(pctBase * 0.25).toFixed(1)})</span>
            <span>50% ({(pctBase * 0.5).toFixed(1)})</span>
            <span>75% ({(pctBase * 0.75).toFixed(1)})</span>
            <span>100% ({pctBase})</span>
          </div>
          <div className="h-12 bg-[#EDF2F8] rounded-md overflow-hidden border border-[#CBD5E1]">
            <div className="h-full bg-[#1D4ED8] flex items-center justify-end pr-3 text-white font-mono text-sm font-semibold transition-all duration-150 tabular-nums" style={{ width: `${Math.max(pctVal, 8)}%` }}>
              {part}
            </div>
          </div>
          <p className="text-base font-mono text-[#10233D] tabular-nums">
            {pctVal}% of {pctBase} = {(pctVal / 100).toFixed(2)} × {pctBase} = <strong>{part}</strong>
          </p>
        </div>
      </div>;
  }
  if (samplerId === "balance") {
    const rhs = balCoeff * balX + balAdd;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Equation Balance Scale</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Adjust x and watch both sides balance when the solution is true.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Coefficient (a): <span className="font-mono tabular-nums text-[#103E78]">{balCoeff}</span>
            <input type="range" min={1} max={5} value={balCoeff} onChange={(e) => setBalCoeff(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Constant (b): <span className="font-mono tabular-nums text-[#103E78]">{balAdd}</span>
            <input type="range" min={1} max={9} value={balAdd} onChange={(e) => setBalAdd(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Solution (x): <span className="font-mono tabular-nums text-[#0F766E]">{balX}</span>
            <input type="range" min={1} max={8} value={balX} onChange={(e) => setBalX(Number(e.target.value))} className="mt-2 w-full accent-[#0F766E]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-6 text-center space-y-5">
          <div className="text-xl font-mono font-semibold text-[#10233D] tabular-nums">
            {balCoeff}x + {balAdd} = {rhs}
          </div>
          <div className="flex flex-col items-center">
            <div className="w-full max-w-md flex items-end justify-between border-b-4 border-[#103E78] pb-3 px-4">
              <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center">
                {Array.from({ length: balCoeff }).map((_, i) => <span key={`x-${i}`} className="w-9 h-9 rounded bg-[#1D4ED8] text-white font-mono text-sm font-bold flex items-center justify-center">
                    x
                  </span>)}
                {Array.from({ length: balAdd }).map((_, i) => <span key={`b-${i}`} className="w-6 h-6 rounded-sm bg-[#D97706] text-white font-mono text-xs font-semibold flex items-center justify-center">
                    1
                  </span>)}
              </div>
              <div className="bg-[#EEF3F9] border border-[#CBD5E1] px-4 py-3 rounded font-mono text-lg font-bold text-[#0F766E] tabular-nums">
                {rhs}
              </div>
            </div>
            <div className="w-0 h-0 border-l-[18px] border-l-transparent border-r-[18px] border-r-transparent border-b-[26px] border-b-[#103E78]" />
          </div>
          <p className="text-sm text-[#4A607A] tabular-nums">
            Step 1: Subtract {balAdd} from both sides → {balCoeff}x = {rhs - balAdd}. Step 2: Divide by {balCoeff} → x = <strong>{balX}</strong>.
          </p>
        </div>
      </div>;
  }
  if (samplerId === "slope") {
    const px = (x) => 220 + x * 32;
    const py = (y) => 170 - y * 32;
    const xA = -6;
    const xB = 6;
    const yA = slopeM * xA + slopeB;
    const yB = slopeM * xB + slopeB;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Slope &amp; Line Plotter</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Change slope (m) and y-intercept (b) to graph y = mx + b live.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Slope (m): <span className="font-mono tabular-nums text-[#1D4ED8]">{slopeM}</span>
            <input type="range" min={-3} max={3} step={0.5} value={slopeM} onChange={(e) => setSlopeM(Number(e.target.value))} className="mt-2 w-full accent-[#1D4ED8]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            y-Intercept (b): <span className="font-mono tabular-nums text-[#0F766E]">{slopeB}</span>
            <input type="range" min={-4} max={4} step={1} value={slopeB} onChange={(e) => setSlopeB(Number(e.target.value))} className="mt-2 w-full accent-[#0F766E]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-4 flex flex-col md:flex-row items-center gap-6">
          <svg viewBox="0 0 440 340" className="w-full max-w-[440px] border border-[#E2E8F0] rounded bg-[#FAFBFD]">
            {Array.from({ length: 13 }).map((_, i) => {
      const g = i - 6;
      return <React.Fragment key={g}>
                  <line x1={px(g)} y1={10} x2={px(g)} y2={330} stroke="#E2E8F0" strokeWidth={1} />
                  {Math.abs(g) <= 5 && <line x1={10} y1={py(g)} x2={430} y2={py(g)} stroke="#E2E8F0" strokeWidth={1} />}
                </React.Fragment>;
    })}
            <line x1={px(0)} y1={10} x2={px(0)} y2={330} stroke="#334155" strokeWidth={2} />
            <line x1={10} y1={py(0)} x2={430} y2={py(0)} stroke="#334155" strokeWidth={2} />
            <line x1={px(xA)} y1={py(yA)} x2={px(xB)} y2={py(yB)} stroke="#1D4ED8" strokeWidth={3} />
            <circle cx={px(0)} cy={py(slopeB)} r={6} fill="#0F766E" />
            <circle cx={px(2)} cy={py(slopeM * 2 + slopeB)} r={5} fill="#D97706" />
          </svg>
          <div className="space-y-3 text-sm tabular-nums">
            <div className="font-mono text-xl font-bold text-[#10233D]">
              y = {slopeM}x {slopeB >= 0 ? `+ ${slopeB}` : `\u2212 ${Math.abs(slopeB)}`}
            </div>
            <p className="text-[#4A607A]">y-intercept: <strong>(0, {slopeB})</strong></p>
            <p className="text-[#4A607A]">At x = 2: <strong>(2, {slopeM * 2 + slopeB})</strong></p>
            <p className="text-[#4A607A]">Direction: <strong>{slopeM > 0 ? "Rising left to right" : slopeM < 0 ? "Falling left to right" : "Horizontal line"}</strong></p>
          </div>
        </div>
      </div>;
  }
  if (samplerId === "exponents") {
    const vals = [0, 1, 2, 3, 4, 5].map((p) => ({ p, v: Math.pow(expBase, p) }));
    const maxV = vals[vals.length - 1].v;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Exponent Growth Visualizer</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Compare how repeated multiplication grows with each exponent step.</p>
        </div>
        <div className="bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE] max-w-sm">
          <label className="text-sm font-medium text-[#10233D]">
            Base Number: <span className="font-mono tabular-nums text-[#103E78]">{expBase}</span>
            <input type="range" min={2} max={4} value={expBase} onChange={(e) => setExpBase(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-5 space-y-3 tabular-nums">
          {vals.map(({ p, v }) => <div key={p} className="flex items-center gap-4">
              <span className="w-16 font-mono text-sm font-semibold text-[#10233D]">{expBase}^{p}</span>
              <div className="flex-1 h-7 bg-[#EDF2F8] rounded overflow-hidden">
                <div className="h-full bg-[#1D4ED8] transition-all duration-150" style={{ width: `${Math.max(2, v / maxV * 100)}%` }} />
              </div>
              <span className="w-16 text-right font-mono text-sm font-semibold text-[#103E78]">{v.toLocaleString()}</span>
            </div>)}
        </div>
      </div>;
  }
  if (samplerId === "pythagorean") {
    const c = Math.sqrt(triA * triA + triB * triB);
    const isExact = Number.isInteger(c);
    const scale = 22;
    const x0 = 60;
    const y0 = 230;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Pythagorean Theorem Checker</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Adjust legs a and b to compute the exact hypotenuse c.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE]">
          <label className="text-sm font-medium text-[#10233D]">
            Leg a: <span className="font-mono tabular-nums text-[#1D4ED8]">{triA}</span>
            <input type="range" min={3} max={12} value={triA} onChange={(e) => setTriA(Number(e.target.value))} className="mt-2 w-full accent-[#1D4ED8]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Leg b: <span className="font-mono tabular-nums text-[#0F766E]">{triB}</span>
            <input type="range" min={3} max={8} value={triB} onChange={(e) => setTriB(Number(e.target.value))} className="mt-2 w-full accent-[#0F766E]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-5 flex flex-col md:flex-row items-center gap-6">
          <svg viewBox="0 0 360 270" className="w-full max-w-[360px] bg-[#FAFBFD] border border-[#E2E8F0] rounded">
            <polygon
      points={`${x0},${y0} ${x0 + triA * scale},${y0} ${x0},${y0 - triB * scale}`}
      fill="#DBEAFE"
      stroke="#103E78"
      strokeWidth={2.5}
    />
            <rect x={x0} y={y0 - 14} width={14} height={14} fill="none" stroke="#103E78" strokeWidth={1.5} />
            <text x={x0 + triA * scale / 2} y={y0 + 20} textAnchor="middle" fontSize={13} fill="#1D4ED8" className="font-mono font-bold">
              a = {triA}
            </text>
            <text x={x0 - 28} y={y0 - triB * scale / 2} textAnchor="middle" fontSize={13} fill="#0F766E" className="font-mono font-bold">
              b = {triB}
            </text>
            <text x={x0 + triA * scale / 2 + 18} y={y0 - triB * scale / 2 - 8} fontSize={13} fill="#B45309" className="font-mono font-bold">
              c = {c.toFixed(2)}
            </text>
          </svg>
          <div className="space-y-2 font-mono text-sm text-[#10233D] tabular-nums">
            <p>{triA}² + {triB}² = c²</p>
            <p>{triA * triA} + {triB * triB} = {triA * triA + triB * triB}</p>
            <p className="text-base font-bold text-[#1D4ED8]">c = √{triA * triA + triB * triB} ≈ {c.toFixed(2)}</p>
            {isExact && <p className="text-xs font-sans text-[#0F766E] font-semibold">Exact Pythagorean triple: ({triA}, {triB}, {c})</p>}
          </div>
        </div>
      </div>;
  }
  if (samplerId === "transform") {
    const imgPt = transMode === "translate" ? { x: tx + 3, y: ty - 2 } : transMode === "reflectX" ? { x: tx, y: -ty } : transMode === "reflectY" ? { x: -tx, y: ty } : { x: -tx, y: -ty };
    const cx = (n) => 170 + n * 24;
    const cy = (n) => 170 - n * 24;
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#10233D]">Transformations Grid</h2>
          <p className="mt-1 text-sm text-[#4A607A]">Compare a pre-image point P and its transformed image P′.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
      ["reflectX", "Reflect x-axis"],
      ["reflectY", "Reflect y-axis"],
      ["rotate180", "Rotate 180\xB0"],
      ["translate", "Translate (+3, \u22122)"]
    ].map(([id, label]) => <button
      key={id}
      onClick={() => setTransMode(id)}
      className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors ${transMode === id ? "bg-[#103E78] text-white border-[#103E78]" : "bg-white text-[#10233D] border-[#CBD5E1] hover:bg-[#F4F7FB]"}`}
    >
              {label}
            </button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 bg-[#F4F7FB] p-4 rounded-lg border border-[#D8E2EE] max-w-md">
          <label className="text-sm font-medium text-[#10233D]">
            Point x: <span className="font-mono tabular-nums">{tx}</span>
            <input type="range" min={-3} max={4} value={tx} onChange={(e) => setTx(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
          <label className="text-sm font-medium text-[#10233D]">
            Point y: <span className="font-mono tabular-nums">{ty}</span>
            <input type="range" min={-3} max={4} value={ty} onChange={(e) => setTy(Number(e.target.value))} className="mt-2 w-full accent-[#103E78]" />
          </label>
        </div>
        <div className="bg-white border border-[#D8E2EE] rounded-lg p-5 flex flex-col sm:flex-row items-center gap-6">
          <svg viewBox="0 0 340 340" className="w-full max-w-[300px] border border-[#E2E8F0] rounded bg-[#FAFBFD]">
            {Array.from({ length: 13 }).map((_, i) => {
      const g = i - 6;
      return <React.Fragment key={g}>
                  <line x1={cx(g)} y1={14} x2={cx(g)} y2={326} stroke="#E2E8F0" />
                  <line x1={14} y1={cy(g)} x2={326} y2={cy(g)} stroke="#E2E8F0" />
                </React.Fragment>;
    })}
            <line x1={cx(0)} y1={14} x2={cx(0)} y2={326} stroke="#334155" strokeWidth={2} />
            <line x1={14} y1={cy(0)} x2={326} y2={cy(0)} stroke="#334155" strokeWidth={2} />
            <line x1={cx(tx)} y1={cy(ty)} x2={cx(imgPt.x)} y2={cy(imgPt.y)} stroke="#94A3B8" strokeDasharray="4 4" strokeWidth={1.5} />
            <circle cx={cx(tx)} cy={cy(ty)} r={7} fill="#1D4ED8" />
            <text x={cx(tx) + 10} y={cy(ty) - 8} fontSize={12} fill="#1D4ED8" className="font-mono font-bold">P({tx},{ty})</text>
            <circle cx={cx(imgPt.x)} cy={cy(imgPt.y)} r={7} fill="#0F766E" />
            <text x={cx(imgPt.x) + 10} y={cy(imgPt.y) + 16} fontSize={12} fill="#0F766E" className="font-mono font-bold">P′({imgPt.x},{imgPt.y})</text>
          </svg>
          <div className="text-sm space-y-2 tabular-nums">
            <p className="font-mono text-base text-[#1D4ED8] font-semibold">Pre-image: P({tx}, {ty})</p>
            <p className="font-mono text-base text-[#0F766E] font-semibold">Image: P′({imgPt.x}, {imgPt.y})</p>
            <p className="text-[#4A607A]">Rigid transformations preserve distance and angle measures.</p>
          </div>
        </div>
      </div>;
  }
  const counts = segments.reduce((acc, s) => {
    acc[s.label] = 0;
    return acc;
  }, {});
  for (const h of spinHistory) counts[h] = (counts[h] || 0) + 1;
  return <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#10233D]">Probability Spinner Simulator</h2>
        <p className="mt-1 text-sm text-[#4A607A]">Compare experimental spins to theoretical probability (6 equal sections).</p>
      </div>
      <div className="bg-white border border-[#D8E2EE] rounded-lg p-6 flex flex-col md:flex-row items-center gap-8">
        <div className="relative flex flex-col items-center">
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[16px] border-t-[#10233D] mb-1 z-10" />
          <svg
    viewBox="0 0 220 220"
    className="w-52 h-52 transition-transform duration-700 ease-out"
    style={{ transform: `rotate(${spinAngle}deg)` }}
  >
            {segments.map((seg, i) => {
    const a1 = (i * 60 - 90) * Math.PI / 180;
    const a2 = ((i + 1) * 60 - 90) * Math.PI / 180;
    const x1 = 110 + 100 * Math.cos(a1);
    const y1 = 110 + 100 * Math.sin(a1);
    const x2 = 110 + 100 * Math.cos(a2);
    const y2 = 110 + 100 * Math.sin(a2);
    const mid = ((i + 0.5) * 60 - 90) * Math.PI / 180;
    return <g key={i}>
                  <path d={`M110,110 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`} fill={seg.color} stroke="#ffffff" strokeWidth={2} />
                  <text x={110 + 62 * Math.cos(mid)} y={110 + 62 * Math.sin(mid)} textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize={12} fontWeight={600}>
                    {seg.label}
                  </text>
                </g>;
  })}
            <circle cx={110} cy={110} r={10} fill="#ffffff" stroke="#10233D" strokeWidth={2} />
          </svg>
          <button
    onClick={handleSpin}
    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#103E78] hover:bg-[#0C315E] rounded-md transition-colors"
  >
            <RotateCw className="w-4 h-4" />
            Spin Wheel
          </button>
        </div>
        <div className="flex-1 w-full space-y-3 text-sm tabular-nums">
          <div className="font-semibold text-[#10233D]">Results ({spinHistory.length} spins)</div>
          <div className="divide-y divide-[#E3EAF2] border border-[#D8E2EE] rounded-md">
            {Object.entries(counts).map(([label, count]) => {
    const theo = label === "Blue" || label === "Teal" ? "2/6 (33.3%)" : "1/6 (16.7%)";
    const exp = spinHistory.length ? `${Math.round(count / spinHistory.length * 100)}%` : "0%";
    return <div key={label} className="flex items-center justify-between px-4 py-2.5">
                  <span className="font-medium text-[#10233D]">{label}</span>
                  <span className="text-[#4A607A]">Theoretical: {theo}</span>
                  <span className="font-mono font-semibold text-[#103E78]">{count} ({exp})</span>
                </div>;
  })}
          </div>
          {spinHistory.length > 0 && <button onClick={() => setSpinHistory([])} className="text-xs font-medium text-[#4A607A] underline hover:text-[#103E78]">
              Clear spin log
            </button>}
        </div>
      </div>
    </div>;
};
