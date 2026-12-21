import { Fragment, type CSSProperties, type ReactNode } from "react";

/** A piece of headline text. `hit` marks a searched word (soft red wash, used on search results). */
export interface WordPart {
  text: string;
  hit?: boolean;
}

/**
 * Headline text split into words. Every word sits in its own `.hw` span, and the stylesheet draws
 * one thin red line under each span on hover (see "Headline hover" in index.css).
 * The spaces stay plain text between the spans, so lines wrap exactly as before and the gaps
 * between the word lines are the width of a normal space.
 *
 * Pass `text` for a plain headline, or `parts` when some pieces are highlighted (search results).
 * A highlight that ends in the middle of a word still gives one single line under the whole word.
 */
export function Words({ text, parts }: { text?: string; parts?: WordPart[] }) {
  const source: WordPart[] = parts ?? [{ text: text ?? "" }];
  const out: ReactNode[] = [];
  let word: WordPart[] = [];
  let n = 0;

  const flush = () => {
    if (word.length === 0) return;
    const segs = word;
    const style = { "--i": n } as CSSProperties;
    out.push(
      <span key={`w${n}`} className="hw" style={style}>
        {segs.map((s, i) =>
          s.hit ? (
            <mark key={i} className="rounded-md bg-red/15 px-0.5 text-inherit">
              {s.text}
            </mark>
          ) : (
            <Fragment key={i}>{s.text}</Fragment>
          ),
        )}
      </span>,
    );
    n += 1;
    word = [];
  };

  for (const part of source) {
    for (const run of part.text.match(/\s+|\S+/g) ?? []) {
      if (/^\s/.test(run)) {
        flush();
        out.push(" ");
      } else {
        word.push({ text: run, hit: part.hit });
      }
    }
  }
  flush();

  return <>{out}</>;
}
