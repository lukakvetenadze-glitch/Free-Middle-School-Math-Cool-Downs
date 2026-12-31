import { useState } from "react";
import { ChevronDown, ChevronUp, Printer } from "lucide-react";
const FAQS = [
  {
    q: "Are these cool downs free for classroom use?",
    a: "Yes. Every grade-level cool down and interactive sampler is free for teachers, students, and families to use in class or at home."
  },
  {
    q: "Which standards do the Grade 6, 7, and 8 sets follow?",
    a: "Each topic aligns with New York Next Generation Learning Standards for Mathematics across Grades 6, 7, and 8, focusing on core exit-ticket skills."
  },
  {
    q: "Can I print a cool down sheet for students?",
    a: "Yes. Open any cool down topic and click Print Worksheet to create a clean paper copy with space for work."
  },
  {
    q: "How does progress tracking work?",
    a: "Completed cool downs are saved locally in your browser so students can track which topics they have finished on their own device without creating an account."
  },
  {
    q: "Do the problem sets change when repeated?",
    a: "Yes. Click New Problem Set inside any topic to generate a fresh batch of numbers and answer choices."
  }
];
export const MathInfoPage = ({ page, onBackHome }) => {
  const [openFaq, setOpenFaq] = useState(0);
  const [contactSent, setContactSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  if (page === "about") {
    return <div className="max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold text-[#10233D] text-balance">Learn About Us</h1>
        <p className="text-[15px] leading-relaxed text-[#334155]">
          Free Middle School Math Cool Downs was built to give Grade 6, 7, and 8 teachers a straightforward, distraction-free place to run five-minute end-of-lesson checks and visual warm-ups.
        </p>
        <p className="text-[15px] leading-relaxed text-[#334155]">
          Every problem set generates fresh numbers on the spot, checks student thinking immediately, and walks through the exact steps needed to reach the answer. No student logins or downloads are required.
        </p>
        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          {[
      { g: 6, title: "Grade 6 Focus", desc: "Ratios, fraction division, decimals, integers, expressions, area and volume." },
      { g: 7, title: "Grade 7 Focus", desc: "Proportions, percents, signed operations, equations, geometry, probability." },
      { g: 8, title: "Grade 8 Focus", desc: "Exponents, linear equations, slope, functions, Pythagorean theorem, transformations." }
    ].map((item) => <button
      key={item.g}
      onClick={() => onBackHome(item.g)}
      className="text-left p-4 bg-white border border-[#D8E2EE] rounded-lg hover:border-[#103E78] transition-colors"
    >
              <div className="font-semibold text-[#103E78]">{item.title}</div>
              <p className="mt-1.5 text-sm text-[#4A607A]">{item.desc}</p>
            </button>)}
        </div>
      </div>;
  }
  if (page === "contact") {
    return <div className="max-w-xl space-y-6">
        <h1 className="text-3xl font-bold text-[#10233D]">Contact Us</h1>
        <p className="text-sm text-[#4A607A]">
          Report a typo, suggest a new middle school standard, or share feedback from your classroom.
        </p>
        {contactSent ? <div className="p-5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg space-y-3">
            <div className="font-semibold text-[#103E78]">Thank you for your message.</div>
            <p className="text-sm text-[#334155]">Your note has been recorded locally for demonstration.</p>
            <button
      onClick={() => {
        setContactSent(false);
        setName("");
        setEmail("");
        setMessage("");
      }}
      className="text-sm font-medium text-[#103E78] underline"
    >
              Send another note
            </button>
          </div> : <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim() || !message.trim()) return;
        setContactSent(true);
      }}
      className="space-y-4 bg-white p-6 rounded-lg border border-[#D8E2EE]"
    >
            <div>
              <label className="block text-sm font-medium text-[#10233D] mb-1">Your Name</label>
              <input
      type="text"
      required
      value={name}
      onChange={(e) => setName(e.target.value)}
      className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#103E78]"
    />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#10233D] mb-1">School Email (optional)</label>
              <input
      type="email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#103E78]"
    />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#10233D] mb-1">Message</label>
              <textarea
      required
      rows={4}
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#103E78]"
    />
            </div>
            <button
      type="submit"
      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#103E78] hover:bg-[#0C315E] rounded-md transition-colors"
    >
              Submit Feedback
            </button>
          </form>}
      </div>;
  }
  if (page === "resources") {
    const formulas = [
      { topic: "Unit Rate", formula: "Rate = Total Quantity \xF7 Number of Units", grade: "Grade 6" },
      { topic: "Dividing Fractions", formula: "(a/b) \xF7 (c/d) = (a/b) \xD7 (d/c)", grade: "Grade 6" },
      { topic: "Triangle Area", formula: "A = \xBDbh", grade: "Grade 6" },
      { topic: "Right Prism Volume", formula: "V = l \xD7 w \xD7 h", grade: "Grade 6" },
      { topic: "Constant of Proportionality", formula: "k = y \xF7 x  (y = kx)", grade: "Grade 7" },
      { topic: "Simple Interest", formula: "I = Prt", grade: "Grade 7" },
      { topic: "Circle Circumference", formula: "C = 2\u03C0r = \u03C0d", grade: "Grade 7" },
      { topic: "Circle Area", formula: "A = \u03C0r\xB2", grade: "Grade 7" },
      { topic: "Slope Between Two Points", formula: "m = (y\u2082 \u2212 y\u2081) \xF7 (x\u2082 \u2212 x\u2081)", grade: "Grade 8" },
      { topic: "Slope-Intercept Form", formula: "y = mx + b", grade: "Grade 8" },
      { topic: "Pythagorean Theorem", formula: "a\xB2 + b\xB2 = c\xB2", grade: "Grade 8" },
      { topic: "Product of Powers", formula: "a\u1D50 \xB7 a\u207F = a\u1D50\u207A\u207F", grade: "Grade 8" }
    ];
    return <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#10233D]">Math Resources</h1>
            <p className="mt-1 text-sm text-[#4A607A]">Printable Grades 6–8 reference sheet for daily warm-ups and cool downs.</p>
          </div>
          <button
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#103E78] bg-white border border-[#CBD5E1] hover:bg-[#F4F7FB] rounded-md transition-colors"
    >
            <Printer className="w-4 h-4" />
            Print Reference Sheet
          </button>
        </div>
        <div className="overflow-x-auto bg-white border border-[#D8E2EE] rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-[#EEF3F9] text-[#10233D]">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Skill / Concept</th>
                <th className="px-4 py-3 text-left font-semibold">Reference Formula</th>
                <th className="px-4 py-3 text-left font-semibold">Grade Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF2]">
              {formulas.map((row) => <tr key={row.topic}>
                  <td className="px-4 py-3 font-medium text-[#10233D]">{row.topic}</td>
                  <td className="px-4 py-3 font-mono text-[#103E78]">{row.formula}</td>
                  <td className="px-4 py-3 text-[#4A607A]">{row.grade}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </div>;
  }
  if (page === "help") {
    return <div className="max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold text-[#10233D]">Help Guide</h1>
        <div className="space-y-4 text-sm leading-relaxed text-[#334155]">
          <section className="p-5 bg-white border border-[#D8E2EE] rounded-lg">
            <h2 className="text-base font-semibold text-[#10233D]">1. Choose a Grade Level</h2>
            <p className="mt-1.5">Click 6th Grade, 7th Grade, or 8th Grade on the home page to view all six standards-aligned cool down units for that grade.</p>
          </section>
          <section className="p-5 bg-white border border-[#D8E2EE] rounded-lg">
            <h2 className="text-base font-semibold text-[#10233D]">2. Complete a Cool Down</h2>
            <p className="mt-1.5">Enter numeric answers (fractions or decimals where requested) or select a multiple-choice answer. Click Check Answers to view step-by-step explanations immediately.</p>
          </section>
          <section className="p-5 bg-white border border-[#D8E2EE] rounded-lg">
            <h2 className="text-base font-semibold text-[#10233D]">3. Use the Left-Column Math Samplers</h2>
            <p className="mt-1.5">Select any interactive sampler on the left sidebar to project visual models like the Ratio Table Builder, Slope Plotter, or Equation Balance Scale for whole-class instruction.</p>
          </section>
        </div>
      </div>;
  }
  if (page === "faq") {
    return <div className="max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold text-[#10233D]">Frequently Asked Questions</h1>
        <div className="divide-y divide-[#D8E2EE] bg-white border border-[#D8E2EE] rounded-lg">
          {FAQS.map((item, idx) => <div key={item.q}>
              <button
      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[#10233D] hover:bg-[#F8FAFC] transition-colors"
    >
                <span>{item.q}</span>
                {openFaq === idx ? <ChevronUp className="w-4 h-4 shrink-0 text-[#4A607A]" /> : <ChevronDown className="w-4 h-4 shrink-0 text-[#4A607A]" />}
              </button>
              {openFaq === idx && <div className="px-5 pb-4 text-sm leading-relaxed text-[#4A607A]">{item.a}</div>}
            </div>)}
        </div>
      </div>;
  }
  const sites = [
    { name: "Ratio & Proportion Studio", desc: "Visual bar diagrams and double number line practice for Grades 6\u20137.", grade: 6 },
    { name: "Percent & Interest Workbench", desc: "Everyday tax, tip, discount, and simple interest exercises.", grade: 7 },
    { name: "Linear Graph & Slope Lab", desc: "Interactive rise-over-run plotting and y = mx + b checks.", grade: 8 },
    { name: "Middle School Formula Bank", desc: "Quick-reference geometry and algebra sheets ready to print.", grade: 8 }
  ];
  return <div className="max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold text-[#10233D]">More of Our Websites</h1>
      <p className="text-sm text-[#4A607A]">Explore companion study pages built by the same curriculum team.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {sites.map((site) => <div key={site.name} className="p-5 bg-white border border-[#D8E2EE] rounded-lg flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#103E78]">{site.name}</h2>
              <p className="mt-1.5 text-sm text-[#4A607A]">{site.desc}</p>
            </div>
            <button
    onClick={() => onBackHome(site.grade)}
    className="self-start text-sm font-semibold text-[#103E78] underline hover:text-[#0C315E]"
  >
              Open Grade {site.grade} Set
            </button>
          </div>)}
      </div>
    </div>;
};
