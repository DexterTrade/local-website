import type { ParcelStatus } from "@/lib/supabase";

/**
 * Vertical stage progression. Laid out vertically rather than horizontally
 * because it lives in a narrow column — six named stages side by side would
 * truncate. Stages before the current one read as done, the current one is
 * highlighted, later ones stay dim.
 */
export function StatusProgress({
  steps,
  currentStatusId,
}: {
  steps: ParcelStatus[];
  currentStatusId: number;
}) {
  if (steps.length === 0) return null;
  const currentIndex = steps.findIndex((s) => s.id === currentStatusId);

  return (
    <ol className="prog">
      {steps.map((step, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        return (
          <li
            key={step.id}
            className={`prog-step ${done ? "done" : ""} ${current ? "current" : ""}`}
          >
            <span className="prog-node" aria-hidden>
              {done ? (
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 6 9 17l-5-5"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <b />
              )}
            </span>
            <span className="prog-label">{step.lable}</span>
            {current && <span className="prog-tag">Now</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default StatusProgress;
