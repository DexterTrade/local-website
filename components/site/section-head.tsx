import type { ReactNode } from "react";
import { Reveal } from "./reveal";

/**
 * The "§ 01 — Capabilities" eyebrow + heading + right-hand index block
 * that opens every section.
 */
export function SectionHead({
  index,
  label,
  title,
  meta,
  as: Heading = "h2",
}: {
  index: string;
  label: string;
  title: ReactNode;
  meta?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <Reveal className="sh">
      <div>
        <span className="lbl">
          § {index} — {label}
        </span>
        <Heading>{title}</Heading>
      </div>
      {meta ? <div className="idx">{meta}</div> : null}
    </Reveal>
  );
}
