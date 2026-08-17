import type { SVGProps } from "react";

/* Icon set lifted from the approved design — two-tone (a low-opacity
   solid mass + a crisp foreground path) so they read at 40px+ on navy. */

type P = SVGProps<SVGSVGElement>;

export const ArrowRight = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M5 12h12M13 6l6 6-6 6"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ArrowRightLong = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M5 12h13M12 5l7 7-7 7"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Check = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <path
      d="M20 6 9 17l-5-5"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Globe = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <circle cx="12" cy="12" r="9" opacity=".3" />
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 2c1.2 0 3 2.7 3 7s-1.8 7-3 7-3-2.7-3-7 1.8-7 3-7Z" />
    <path d="M3.5 9h17M3.5 15h17" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const Plane = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M21 15.5 3 20l3-6-3-6 18 4.5c1 .3 1 1.7 0 2Z" opacity=".35" />
    <path d="M21 12 3 4l3 6-3 6 18-8Z" />
  </svg>
);

export const PlaneLarge = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M22 15.5 2 20l3.5-6L2 8l20 4.8c1.2.3 1.2 2.4 0 2.7Z" opacity=".35" />
    <path d="M22 11.5 2 3l3.5 6L2 15l20-3.5Z" />
  </svg>
);

export const Ship = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M3 14h18l-2 5H5l-2-5Z" opacity=".35" />
    <path d="M4 13V8a1 1 0 0 1 1-1h5V4h4v3h5a1 1 0 0 1 1 1v5H4Z" />
    <path
      d="M2 20c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0"
      stroke="currentColor"
      strokeWidth="1.6"
      fill="none"
    />
  </svg>
);

export const Container = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M3 14h18l-2 5H5l-2-5Z" opacity=".4" />
    <path d="M4 13V8a1 1 0 0 1 1-1h5V4h4v3h5a1 1 0 0 1 1 1v5H4Z" />
  </svg>
);

export const Box = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M4 8 12 4l8 4v8l-8 4-8-4V8Z" opacity=".35" />
    <path d="M4 8 12 4l8 4-8 4-8-4Zm0 0v8l8 4V12L4 8Z" />
  </svg>
);

export const Route = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <circle cx="12" cy="12" r="9" opacity=".35" />
    <path
      d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M3 12h18M12 3c2.5 2.4 2.5 15.6 0 18M12 3c-2.5 2.4-2.5 15.6 0 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </svg>
);

export const Document = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M6 3h9l4 4v14H6V3Z" opacity=".35" />
    <path d="M8 2h7l4 4v3H8V2Z" />
    <path d="M9 13h7M9 17h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const ShieldCheck = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" opacity=".35" />
    <path
      d="M8.5 12l2.5 2.5L16 9"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Shield = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" opacity=".35" />
    <path d="M12 2 4 5v6c0 5 3.4 8.5 8 11V2Z" />
  </svg>
);

export const Clock = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <circle cx="12" cy="13" r="8" opacity=".35" />
    <circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M12 9v4l3 2M9 2h6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const Lock = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <rect x="4" y="10" width="16" height="11" rx="1.5" opacity=".35" />
    <path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="15.5" r="1.6" />
  </svg>
);

export const Coin = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <circle cx="12" cy="12" r="9" opacity=".35" />
    <path
      d="M12 7v10M9.5 9.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.6-2.5 1.6-2.5.6-2.5 1.8 1.1 2 2.5 2 2.5-.8 2.5-2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const Team = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <circle cx="9" cy="8" r="3.5" opacity=".35" />
    <circle cx="9" cy="8" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3.5 3.5 0 0 1 0 6.8M21 20c0-2.6-1.7-4.9-4-5.7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const Bolt = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" opacity=".35" />
    <path
      d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const Info = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <circle cx="12" cy="12" r="10" opacity=".3" />
    <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Phone = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M4 4h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 2 6a2 2 0 0 1 2-2Z" />
  </svg>
);

export const Mail = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" opacity=".4" />
    <path d="m3 7 9 6 9-6" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

export const Pin = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Z" opacity=".4" />
    <circle cx="12" cy="9" r="2.5" />
  </svg>
);

export const WhatsApp = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.86 9.86 0 0 0 12.04 2Zm5.8 14.16c-.24.68-1.4 1.3-1.94 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.95-4.36-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.57-.36.76-.36.19 0 .38 0 .55.01.18.01.42-.07.65.5.24.58.82 2.01.89 2.16.07.14.12.31.02.5-.09.19-.14.31-.28.48-.14.17-.29.37-.42.5-.14.14-.28.29-.12.57.16.29.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.22 1.37.28.14.44.12.6-.07.16-.19.69-.8.87-1.08.18-.28.36-.23.61-.14.24.09 1.55.73 1.82.86.27.14.44.2.5.31.07.12.07.66-.17 1.34Z" />
  </svg>
);

export const Search = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
