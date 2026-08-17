"use client";

import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import { WhatsApp } from "./icons";

const MESSAGES = [
  "DDP SHIPPING NOW LIVE — UK · USA · EUROPE",
  "ALL-INCLUSIVE PRICING, NO CUSTOMS HASSLE",
  "7-DAY AIR DELIVERY · NO MINIMUM QUANTITY",
];

const NUMBERS = [
  { display: "0332-6135002", href: "https://wa.me/923326135002" },
  { display: "0332-8884396", href: "https://wa.me/923328884396" },
];

function NumberLink({
  display,
  href,
  placement,
}: {
  display: string;
  href: string;
  placement: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="ticker-num"
      onClick={() => {
        void sendMetaEvent({
          event_name: "Contact",
          user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
          custom_data: { channel: "whatsapp", placement },
        });
      }}
    >
      <WhatsApp />
      {display}
    </a>
  );
}

/**
 * Manifest ticker. The numbers sit *outside* the marquee on purpose —
 * they stay static and clickable while the messages scroll between them.
 * The run is duplicated and the keyframe translates -50% for a seamless loop.
 */
export function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-bar">
        <NumberLink {...NUMBERS[0]} placement="ticker_desktop_left" />

        <div className="ticker-marquee">
          <div className="run" aria-hidden>
            {[...MESSAGES, ...MESSAGES].map((m, i) => (
              <span key={i}>
                <span className="dot">◆</span> {m}
              </span>
            ))}
          </div>
        </div>

        <NumberLink {...NUMBERS[1]} placement="ticker_desktop_right" />
      </div>

      {/* mobile: numbers drop below the marquee */}
      <div className="ticker-nums-mobile">
        <NumberLink {...NUMBERS[0]} placement="ticker_mobile_left" />
        <NumberLink {...NUMBERS[1]} placement="ticker_mobile_right" />
      </div>
    </div>
  );
}

export default Ticker;
