"use client";

import { useState } from "react";
import { Pin } from "@/components/site/icons";
import type { ParcelHistory } from "@/lib/supabase";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * Dated checkpoint trail, newest first. Rows carrying a location or note
 * expand; bare status changes render as static rows (nothing to reveal).
 * The newest checkpoint starts open.
 */
export function HistoryAccordion({ rows }: { rows: ParcelHistory[] }) {
  const [openId, setOpenId] = useState<number | null>(rows[0]?.id ?? null);

  if (rows.length === 0) {
    return <p className="hist-empty">No checkpoints recorded yet</p>;
  }

  return (
    <div className="hist-list">
      {rows.map((h, i) => {
        const expandable = Boolean(h.location || h.note);
        const open = expandable && openId === h.id;
        return (
          <div
            key={h.id}
            className={`hist-item ${i === 0 ? "current" : ""} ${open ? "open" : ""}`}
          >
            <button
              type="button"
              className="hist-q"
              data-expandable={expandable}
              aria-expanded={expandable ? open : undefined}
              aria-controls={expandable ? `hist-${h.id}` : undefined}
              disabled={!expandable}
              onClick={() => expandable && setOpenId(open ? null : h.id)}
            >
              <span className="hist-node" aria-hidden>
                <b />
              </span>
              <span>
                <span className="hist-title">{h.parcel_status?.lable ?? "—"}</span>
                <span className="hist-date">{fmt(h.event_time)}</span>
              </span>
              {expandable ? (
                <span className="hist-pl" aria-hidden>
                  +
                </span>
              ) : (
                <span />
              )}
            </button>

            {expandable && (
              <div
                id={`hist-${h.id}`}
                className="hist-a"
                style={{ maxHeight: open ? 240 : 0 }}
              >
                <div className="hist-body">
                  {h.location && (
                    <p className="loc">
                      <Pin className="w-3.5 h-3.5 shrink-0 text-gold" />
                      {h.location}
                    </p>
                  )}
                  {h.note && <p className={h.location ? "mt-1.5" : ""}>{h.note}</p>}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default HistoryAccordion;
