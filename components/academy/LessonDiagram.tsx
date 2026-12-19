import type { AcademyLesson } from "@/lib/types";

/** Original explanatory diagrams for lessons. Pure SVG, paper palette. */
export function LessonDiagram({ kind }: { kind: NonNullable<AcademyLesson["diagram"]> }) {
  const frame = (title: string, children: React.ReactNode, desc: string, viewBox = "0 0 640 220") => (
    <figure className="my-10">
      <svg viewBox={viewBox} className="h-auto w-full" role="img" aria-label={desc}>
        {children}
      </svg>
      <figcaption className="mt-2 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">{title}</figcaption>
    </figure>
  );
  const mono = { fontFamily: "var(--font-mono)", fontSize: 12 } as const;

  switch (kind) {
    case "deception-anatomy":
      return frame(
        "Figure: Anatomy of a deceptive message",
        <>
          {[
            { x: 20, t: "Disguise", s: "borrowed identity" },
            { x: 230, t: "Pressure", s: "reason to act now" },
            { x: 440, t: "Action", s: "where harm happens" },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y={50} width={180} height={110} fill={i === 2 ? "#15171a" : "none"} stroke="#15171a" />
              <text x={b.x + 16} y={92} fontFamily="var(--font-serif)" fontSize={28} fill={i === 2 ? "#f3f0e7" : "#15171a"}>
                {b.t}
              </text>
              <text x={b.x + 16} y={124} {...mono} fill={i === 2 ? "#ff6333" : "#4a4d52"}>
                {b.s}
              </text>
              {i < 2 && <path d={`M${b.x + 186} 105 h36`} stroke="#ff6333" strokeWidth={2} markerEnd="url(#arrow)" />}
            </g>
          ))}
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0L10 5L0 10z" fill="#ff6333" />
            </marker>
          </defs>
          <text x={440} y={190} fontFamily="var(--font-hand)" fontSize={20} fill="#ff6333">
            ask: what if this were fake?
          </text>
        </>,
        "Diagram: a disguise plus pressure leads to an action, which is where harm happens.",
      );
    case "url-anatomy":
      return frame(
        "Figure: Reading a URL right to left",
        <>
          <text x={20} y={90} fontFamily="var(--font-mono)" fontSize={21} fill="#4a4d52">
            https://
            <tspan fill="#4a4d52">brightline.example.</tspan>
            <tspan fill="#ff6333" fontWeight={700}>payroll-verify.example</tspan>
            <tspan fill="#4a4d52">/signin</tspan>
          </text>
          <path d="M120 105 v20 h200 v-20" fill="none" stroke="#4a4d52" />
          <text x={140} y={148} {...mono} fill="#4a4d52">
            subdomain: any label the owner chooses
          </text>
          <path d="M335 105 v40 h270 v-40" fill="none" stroke="#ff6333" strokeWidth={2} />
          <text x={355} y={168} {...mono} fill="#ff6333">
            registered domain: who actually controls it
          </text>
          <text x={20} y={40} fontFamily="var(--font-hand)" fontSize={22} fill="#15171a">
            ← read the hostname from the right
          </text>
        </>,
        "URL diagram: in brightline.example.payroll-verify.example, the registered domain is payroll-verify.example; the left part is just a subdomain label.",
      );
    case "time-pressure":
      return frame(
        "Figure: Two kinds of deadline",
        <>
          <line x1={20} y1={110} x2={620} y2={110} stroke="#15171a" />
          <text x={20} y={60} fontFamily="var(--font-serif)" fontSize={22} fill="#15171a">Genuine</text>
          <text x={20} y={84} {...mono} fill="#4a4d52">announced early · safe default · other channels</text>
          <text x={340} y={60} fontFamily="var(--font-serif)" fontSize={22} fill="#ff6333">Manufactured</text>
          <text x={340} y={84} {...mono} fill="#4a4d52">sudden · escalating threat · risky request</text>
          <rect x={20} y={130} width={260} height={16} fill="#15171a" fillOpacity={0.12} />
          <rect x={20} y={130} width={80} height={16} fill="#15171a" />
          <rect x={340} y={130} width={260} height={16} fill="#ff6333" fillOpacity={0.15} />
          <rect x={540} y={130} width={60} height={16} fill="#ff6333" />
          <text x={20} y={178} fontFamily="var(--font-hand)" fontSize={20} fill="#15171a">time to think ✓</text>
          <text x={340} y={178} fontFamily="var(--font-hand)" fontSize={20} fill="#ff6333">&ldquo;act within 24 hours&rdquo;? Pause anyway</text>
        </>,
        "Comparison of genuine deadlines, which leave time and a safe default, with manufactured urgency.",
      );
    case "verification-loop":
      return frame(
        "Figure: Verify outside the message",
        <>
          <rect x={30} y={70} width={150} height={80} fill="none" stroke="#15171a" />
          <text x={50} y={115} fontFamily="var(--font-serif)" fontSize={22}>Message</text>
          <rect x={460} y={70} width={150} height={80} fill="#15171a" />
          <text x={478} y={108} fontFamily="var(--font-serif)" fontSize={20} fill="#f3f0e7">Real sender</text>
          <text x={478} y={130} {...mono} fill="#a3ffbf">known channel</text>
          <path d="M180 95 C 280 40, 360 40, 460 95" fill="none" stroke="#ff6333" strokeDasharray="5 4" />
          <text x={250} y={42} {...mono} fill="#ff6333">✕ reply / number in message</text>
          <path d="M105 150 C 105 200, 535 200, 535 150" fill="none" stroke="#11663a" strokeWidth={2} />
          <text x={200} y={208} {...mono} fill="#11663a">✓ saved contact · card · contract · walk over</text>
        </>,
        "Diagram: don't verify through the message's own reply or phone number; verify via a channel you already knew.",
      );
    case "sdt":
      return frame(
        "Figure: Two overlapping distributions (hypothetical)",
        <>
          <path d="M20 180 C 120 180 140 40 200 40 S 280 180 380 180" fill="none" stroke="#15171a" strokeWidth={2} />
          <path d="M240 180 C 340 180 360 40 420 40 S 500 180 600 180" fill="none" stroke="#ff6333" strokeWidth={2} />
          <line x1={310} y1={20} x2={310} y2={185} stroke="#11663a" strokeDasharray="5 4" />
          <line x1={200} y1={30} x2={420} y2={30} stroke="#4a4d52" markerEnd="url(#a2)" markerStart="url(#a2)" />
          <defs>
            <marker id="a2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="#4a4d52" />
            </marker>
          </defs>
          <text x={290} y={22} fontFamily="var(--font-hand)" fontSize={20} fill="#15171a">d′</text>
          <text x={150} y={205} {...mono} fill="#15171a">legitimate</text>
          <text x={430} y={205} {...mono} fill="#ff6333">fraudulent</text>
          <text x={318} y={170} {...mono} fill="#11663a">criterion</text>
        </>,
        "Two bell curves for legitimate and fraudulent messages separated by d-prime, with a decision criterion line.",
      );
  }
}
