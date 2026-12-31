import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Printer, RefreshCw, XCircle } from "lucide-react";
import {
  GRADE_INFO,
  MATH_TOPICS,
  SAMPLER_ITEMS
} from "../data/mathStandards";
import { MathSamplerStage } from "./MathSamplers";
import { MathInfoPage } from "./MathPages";
const STORAGE_KEY = "fmsm_completed_topics_v1";
const ADMIN_CODE = "0246";
export const MathPortal = ({ onUnlockGames }) => {
  const [navPage, setNavPage] = useState("home");
  const [activeGrade, setActiveGrade] = useState(7);
  const [activeSampler, setActiveSampler] = useState("overview");
  const [activeTopic, setActiveTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [responses, setResponses] = useState({});
  const [checked, setChecked] = useState(false);
  const [completed, setCompleted] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [adminInput, setAdminInput] = useState("");
  const [adminError, setAdminError] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
    }
  }, [completed]);
  const openTopic = (topic) => {
    setActiveTopic(topic);
    setActiveSampler("overview");
    setNavPage("home");
    setQuestions(topic.generate());
    setResponses({});
    setChecked(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const regenerateSet = () => {
    if (!activeTopic) return;
    setQuestions(activeTopic.generate());
    setResponses({});
    setChecked(false);
  };
  const isAnswerCorrect = (q, raw) => {
    const val = raw.trim();
    if (!val) return false;
    if (q.kind === "choice") return val === q.answer;
    const expected = Number(q.answer);
    const actual = Number(val);
    if (Number.isNaN(actual)) return false;
    const tol = q.tolerance ?? 1e-3;
    return Math.abs(actual - expected) <= tol;
  };
  const handleCheckAnswers = () => {
    setChecked(true);
    if (!activeTopic) return;
    const correctCount = questions.filter((q) => isAnswerCorrect(q, responses[q.id] || "")).length;
    if (correctCount >= Math.ceil(questions.length * 0.75)) {
      setCompleted((prev) => prev.includes(activeTopic.id) ? prev : [...prev, activeTopic.id]);
    }
  };
  const handleAdminChange = (val) => {
    setAdminInput(val);
    setAdminError("");
    if (val === ADMIN_CODE) {
      setAdminInput("");
      onUnlockGames();
    }
  };
  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (adminInput.trim() === ADMIN_CODE) {
      setAdminInput("");
      setAdminError("");
      onUnlockGames();
    } else {
      setAdminError("Invalid code");
      setTimeout(() => setAdminError(""), 2200);
    }
  };
  const gradeTopics = MATH_TOPICS.filter((t) => t.grade === activeGrade);
  const completedInGrade = (g) => MATH_TOPICS.filter((t) => t.grade === g && completed.includes(t.id)).length;
  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "Learn About Us" },
    { id: "contact", label: "Contact Us" },
    { id: "resources", label: "Math Resources" },
    { id: "help", label: "Help" },
    { id: "faq", label: "FAQ" },
    { id: "websites", label: "More of Our Websites" }
  ];
  const correctTotal = checked ? questions.filter((q) => isAnswerCorrect(q, responses[q.id] || "")).length : 0;
  return <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#10233D]">
      {
    /* Official Blue Top Bar */
  }
      <header className="no-print bg-[#103E78] text-white border-b border-[#0B2D58]">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <button
    onClick={() => {
      setNavPage("home");
      setActiveTopic(null);
      setActiveSampler("overview");
    }}
    className="text-left font-bold tracking-tight text-base lg:text-lg whitespace-nowrap shrink-0 hover:text-[#DBEAFE] transition-colors"
    style={{ fontFamily: "var(--font-display)" }}
  >
            Free Middle School Math Cool Downs
          </button>

          <nav className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#E2ECFA]">
            {navItems.map((item) => <button
    key={item.id}
    onClick={() => {
      setNavPage(item.id);
      if (item.id === "home") {
        setActiveTopic(null);
      }
    }}
    className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors ${navPage === item.id ? "text-white border-b-2 border-[#93C5FD]" : "text-[#D6E4F7] hover:text-white"}`}
  >
                {item.label}
              </button>)}
          </nav>

          {
    /* Administrator Code input at top right */
  }
          <form onSubmit={handleAdminSubmit} className="flex items-center gap-2 shrink-0">
            <label htmlFor="admin-code-input" className="hidden sm:inline text-xs font-medium text-[#DBEAFE] whitespace-nowrap">
              Administrator Code
            </label>
            <input
    id="admin-code-input"
    type="password"
    inputMode="numeric"
    autoComplete="off"
    maxLength={8}
    value={adminInput}
    onChange={(e) => handleAdminChange(e.target.value)}
    placeholder="Code"
    aria-label="Administrator Code"
    className="w-20 px-2.5 py-1.5 text-xs font-mono text-white bg-[#0B2D58] border border-[#3B6BAA] rounded placeholder:text-[#9AB8DE] focus:outline-none focus:ring-2 focus:ring-[#93C5FD]"
  />
            {adminError && <span className="text-[11px] font-medium text-[#FECACA] whitespace-nowrap">{adminError}</span>}
          </form>
        </div>

        {
    /* Compact nav row for narrow screens */
  }
        <div className="xl:hidden border-t border-[#1A4D8F] px-4 py-2 overflow-x-auto">
          <div className="flex items-center gap-4 text-xs font-medium text-[#D6E4F7]">
            {navItems.map((item) => <button
    key={item.id}
    onClick={() => {
      setNavPage(item.id);
      if (item.id === "home") setActiveTopic(null);
    }}
    className={`whitespace-nowrap shrink-0 ${navPage === item.id ? "text-white underline" : "hover:text-white"}`}
  >
                {item.label}
              </button>)}
          </div>
        </div>
      </header>

      {
    /* Main Layout (MathNook-style left column of math samplers + main grade/topic workspace) */
  }
      <div className="flex-1 max-w-[1380px] w-full mx-auto px-4 lg:px-6 py-7">
        <div className="flex flex-col lg:flex-row gap-7 items-start">
          {
    /* Left Column: Math Samplers Selector */
  }
          <aside className="no-print w-full lg:w-[252px] shrink-0 bg-white border border-[#D8E2EE] rounded-lg overflow-hidden">
            <div className="bg-[#EEF3F9] px-4 py-3 border-b border-[#D8E2EE]">
              <h2 className="text-sm font-bold text-[#103E78]">Math Samplers</h2>
              <p className="text-xs text-[#4A607A] mt-0.5">Interactive classroom tools</p>
            </div>
            <div className="p-2 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {SAMPLER_ITEMS.map((sampler) => {
    const active = navPage === "home" && !activeTopic && activeSampler === sampler.id;
    return <button
      key={sampler.id}
      onClick={() => {
        setNavPage("home");
        setActiveTopic(null);
        setActiveSampler(sampler.id);
      }}
      className={`text-left px-3 py-2.5 rounded-md text-[13px] transition-colors whitespace-nowrap lg:whitespace-normal shrink-0 flex flex-col ${active ? "bg-[#103E78] text-white font-semibold" : "text-[#1E3A5F] hover:bg-[#F1F5FA] font-medium"}`}
    >
                    <span>{sampler.label}</span>
                    <span className={`text-[11px] font-normal ${active ? "text-[#BFDBFE]" : "text-[#64748B]"}`}>
                      {sampler.grade}
                    </span>
                  </button>;
  })}
            </div>
          </aside>

          {
    /* Main Content Area */
  }
          <main className="flex-1 min-w-0 w-full">
            {navPage !== "home" ? <MathInfoPage
    page={navPage}
    onBackHome={(g) => {
      setNavPage("home");
      setActiveTopic(null);
      setActiveSampler("overview");
      if (g) setActiveGrade(g);
    }}
  /> : activeTopic ? (
    /* Active Cool Down Session */
    <div className="space-y-6">
                <div className="no-print flex flex-wrap items-center justify-between gap-3">
                  <button
      onClick={() => setActiveTopic(null)}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#103E78] hover:underline"
    >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Grade {activeTopic.grade} Cool Downs
                  </button>
                  <div className="flex items-center gap-2">
                    <button
      onClick={regenerateSet}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#103E78] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F4F7FB]"
    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      New Problem Set
                    </button>
                    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#103E78] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F4F7FB]"
    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Worksheet
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-[#D8E2EE] rounded-lg p-6 space-y-2">
                  <div className="text-xs font-medium text-[#4A607A] flex items-center gap-2">
                    <span>Grade {activeTopic.grade}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeTopic.standard}</span>
                  </div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-[#10233D]">{activeTopic.title} Cool Down</h1>
                  <p className="text-sm text-[#4A607A]">{activeTopic.shortDesc}</p>
                  <div className="mt-2 pt-3 border-t border-[#E6EDF5] text-xs font-mono text-[#103E78]">
                    Reference: {activeTopic.formulaNote}
                  </div>
                </div>

                <div className="space-y-4">
                  {questions.map((q, idx) => {
      const userVal = responses[q.id] || "";
      const correct = checked && isAnswerCorrect(q, userVal);
      const wrong = checked && !correct;
      return <div
        key={q.id}
        className="bg-white border border-[#D8E2EE] rounded-lg p-5 space-y-3"
      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="text-xs font-semibold text-[#4A607A] tabular-nums">
                              Problem {idx + 1} of {questions.length}
                            </div>
                            <p className="text-[15px] font-medium text-[#10233D]">{q.prompt}</p>
                          </div>
                          {checked && <span
        className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${correct ? "text-[#0F766E]" : "text-[#B91C1C]"}`}
      >
                              {correct ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                              {correct ? "Correct" : "Review"}
                            </span>}
                        </div>

                        {q.kind === "choice" && q.choices ? <div className="grid gap-2 sm:grid-cols-2">
                            {q.choices.map((choice) => <button
        key={choice}
        type="button"
        onClick={() => {
          if (checked) return;
          setResponses((prev) => ({ ...prev, [q.id]: choice }));
        }}
        className={`text-left px-4 py-2.5 text-sm font-mono rounded-md border transition-colors ${userVal === choice ? "bg-[#103E78] text-white border-[#103E78]" : "bg-[#F8FAFC] text-[#10233D] border-[#CBD5E1] hover:bg-[#EEF3F9]"}`}
      >
                                {choice}
                              </button>)}
                          </div> : <div className="flex flex-wrap items-center gap-2">
                            <input
        type="text"
        inputMode="decimal"
        value={userVal}
        disabled={checked}
        onChange={(e) => setResponses((prev) => ({ ...prev, [q.id]: e.target.value }))}
        placeholder="Enter answer"
        className="w-44 px-3 py-2 text-sm font-mono border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#103E78] disabled:bg-[#F1F5F9]"
      />
                            {q.unit && <span className="text-sm text-[#4A607A]">{q.unit}</span>}
                          </div>}

                        {!checked && <p className="text-xs text-[#64748B]">Hint: {q.hint}</p>}

                        {wrong && <div className="text-xs leading-relaxed bg-[#FEF2F2] border border-[#FECACA] text-[#7F1D1D] rounded-md px-3.5 py-2.5">
                            <strong>Answer:</strong> {q.answer}{q.unit ? ` ${q.unit}` : ""} — {q.explanation}
                          </div>}
                        {correct && <div className="text-xs leading-relaxed bg-[#F0FDFA] border border-[#99F6E4] text-[#115E59] rounded-md px-3.5 py-2.5">
                            {q.explanation}
                          </div>}
                      </div>;
    })}
                </div>

                <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-white border border-[#D8E2EE] rounded-lg p-5">
                  {checked ? <div className="space-y-0.5 tabular-nums">
                      <div className="text-base font-bold text-[#10233D]">
                        Score: {correctTotal} / {questions.length} ({Math.round(correctTotal / questions.length * 100)}%)
                      </div>
                      <p className="text-xs text-[#4A607A]">
                        {correctTotal >= Math.ceil(questions.length * 0.75) ? "Cool down marked complete on this device." : "Try a fresh problem set to strengthen this skill."}
                      </p>
                    </div> : <p className="text-sm text-[#4A607A]">Check your work when finished to see step-by-step solutions.</p>}
                  <div className="flex items-center gap-3">
                    {checked ? <button
      onClick={regenerateSet}
      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#103E78] hover:bg-[#0C315E] rounded-md transition-colors"
    >
                        Practice Again
                      </button> : <button
      onClick={handleCheckAnswers}
      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#103E78] hover:bg-[#0C315E] rounded-md transition-colors"
    >
                        Check Answers
                      </button>}
                  </div>
                </div>
              </div>
  ) : activeSampler !== "overview" ? (
    /* Interactive Math Sampler View */
    <div className="bg-white border border-[#D8E2EE] rounded-lg p-6 lg:p-7">
                <MathSamplerStage samplerId={activeSampler} />
              </div>
  ) : (
    /* Grade Selection & Cool Downs Grid */
    <div className="space-y-7">
                <div className="bg-white border border-[#D8E2EE] rounded-lg p-6 lg:p-7 space-y-5">
                  <div className="max-w-2xl space-y-2">
                    <h1 className="text-3xl lg:text-[36px] font-bold tracking-tight text-[#10233D] leading-tight text-balance">
                      Middle School Math Cool Downs
                    </h1>
                    <p className="text-[15px] leading-relaxed text-[#4A607A]">
                      Select your grade level below to open quick, standards-aligned exit tickets built around the New York Next Generation math curriculum.
                    </p>
                  </div>

                  {
      /* Clickable 6th, 7th, and 8th Grade Buttons */
    }
                  <div className="grid gap-3 sm:grid-cols-3 pt-1">
                    {[6, 7, 8].map((g) => {
      const active = activeGrade === g;
      const done = completedInGrade(g);
      return <button
        key={g}
        onClick={() => setActiveGrade(g)}
        className={`text-left px-5 py-4 rounded-lg border transition-colors ${active ? "bg-[#103E78] text-white border-[#103E78]" : "bg-[#F8FAFC] text-[#10233D] border-[#CBD5E1] hover:border-[#103E78] hover:bg-[#EEF3F9]"}`}
      >
                          <div className="text-xl font-bold tracking-tight">{GRADE_INFO[g].label}</div>
                          <div className={`text-xs mt-1 tabular-nums ${active ? "text-[#DBEAFE]" : "text-[#4A607A]"}`}>
                            {done} of 6 topics completed
                          </div>
                        </button>;
    })}
                  </div>
                </div>

                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-2xl font-bold text-[#10233D]">{GRADE_INFO[activeGrade].title}</h2>
                      <p className="text-sm text-[#4A607A] mt-0.5">{GRADE_INFO[activeGrade].subtitle}</p>
                    </div>
                    <span className="text-xs text-[#4A607A] tabular-nums">
                      6 standards-aligned cool downs
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {gradeTopics.map((topic) => {
      const isDone = completed.includes(topic.id);
      return <div
        key={topic.id}
        className="bg-white border border-[#D8E2EE] rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-[#103E78] transition-colors"
      >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-xs text-[#4A607A]">
                              <span className="font-mono font-medium">{topic.standard}</span>
                              {isDone && <span className="text-[#0F766E] font-semibold inline-flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Done
                                </span>}
                            </div>
                            <h3 className="text-lg font-bold text-[#10233D]">{topic.title}</h3>
                            <p className="text-sm text-[#4A607A] leading-relaxed">{topic.shortDesc}</p>
                          </div>
                          <div className="pt-2 border-t border-[#E6EDF5] flex items-center justify-between gap-2">
                            <span className="text-xs text-[#64748B]">{topic.sampleSkill}</span>
                            <button
        onClick={() => openTopic(topic)}
        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#103E78] hover:bg-[#0C315E] rounded-md transition-colors whitespace-nowrap shrink-0"
      >
                              Start
                            </button>
                          </div>
                        </div>;
    })}
                  </div>
                </section>
              </div>
  )}
          </main>
        </div>
      </div>

      <footer className="no-print border-t border-[#D8E2EE] bg-white py-5 mt-8">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A607A]">
          <span>Free Middle School Math Cool Downs · Independent practice portal for Grades 6, 7, and 8</span>
          <span>No student accounts required · Progress saved locally</span>
        </div>
      </footer>
    </div>;
};
