import { Fragment, type ReactNode } from "react";

/**
 * Renders the Academy's tiny markdown subset (see data/lessons/lessons.ts).
 * Kept deliberately small: no HTML passthrough, so lesson content can't inject markup.
 */
function inline(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>,
  );
}

export function LessonContent({ content }: { content: string }) {
  const blocks = content.trim().split(/\n\s*\n/);
  return (
    <div className="prose-lesson">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (block.startsWith("## ")) return <h2 key={i}>{block.slice(3)}</h2>;
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => l.startsWith(">"))) {
          const text = lines.map((l) => l.replace(/^>\s?/, "")).filter(Boolean);
          return (
            <blockquote key={i} className="my-6 border-l-2 border-signal bg-white/60 px-5 py-4">
              {text.map((t, j) => (
                <p key={j} className="!mb-1 font-serif !text-[1.3rem] !leading-snug !text-ink">
                  {inline(t)}
                </p>
              ))}
            </blockquote>
          );
        }
        if (block.startsWith("Example:")) {
          return (
            <div key={i} className="torn-fragment my-6 bg-ink px-6 py-5 text-paper">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-paper/60">Example</p>
              <p className="!mb-0 mt-1 !text-paper/90">{inline(block.slice("Example:".length).trim())}</p>
            </div>
          );
        }
        return <p key={i}>{inline(block)}</p>;
      })}
    </div>
  );
}
