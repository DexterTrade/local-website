"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import { scrollToShippingForm } from "@/lib/scroll-to-shipping-form";

const SECTIONS = [
  { label: "Services", hash: "#services" },
  { label: "Rates", hash: "#destinations" },
  { label: "Why Dexter", hash: "#why" },
  { label: "Reviews", hash: "#reviews" },
  { label: "Quote", hash: "#contact" },
];

const PAGES = [
  { label: "Track", href: "/track" },
  { label: "About", href: "/about" },
];

export function Navigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // On the home page hash links stay bare; anywhere else they need the
  // leading slash so they navigate home first.
  const href = (hash: string) => (pathname === "/" ? hash : `/${hash}`);

  const trackSection = (label: string, hash: string) => {
    void sendMetaEvent({
      event_name: "ViewContent",
      user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
      custom_data: { content_type: "section", content_name: label, content_id: hash },
    });
  };

  return (
    <header className="site-header">
      <div className="wrap">
        <div className="site-nav">
          <Link href="/" className="flex items-center gap-3" aria-label="Dexter Logistics — home">
            <Image
              src="/newLogo.svg"
              alt="Dexter Logistics"
              width={140}
              height={52}
              priority
              className="h-[52px] w-auto max-sm:h-11"
            />
          </Link>

          <nav className={`navlinks ${open ? "open" : ""}`} id="navlinks">
            {SECTIONS.map((item) => (
              <a
                key={item.hash}
                href={href(item.hash)}
                onClick={() => {
                  trackSection(item.label, item.hash);
                  setOpen(false);
                }}
              >
                {item.label}
              </a>
            ))}
            {PAGES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                data-active={pathname.startsWith(item.href) ? "true" : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              className="btn btn-primary md:hidden"
              onClick={() => {
                void sendMetaEvent({
                  event_name: "Contact",
                  user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
                  custom_data: {
                    channel: "website_form",
                    placement: "navigation_mobile",
                    action: "scroll_to_shipping_form",
                  },
                });
                setOpen(false);
                scrollToShippingForm();
              }}
            >
              Get a quote
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="btn btn-primary max-md:hidden"
              onClick={() => {
                void sendMetaEvent({
                  event_name: "Contact",
                  user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
                  custom_data: {
                    channel: "website_form",
                    placement: "navigation",
                    action: "scroll_to_shipping_form",
                  },
                });
                scrollToShippingForm();
              }}
            >
              Get a quote
            </button>

            <button
              type="button"
              className="menu-btn"
              aria-label="Toggle menu"
              aria-expanded={open}
              aria-controls="navlinks"
              onClick={() => setOpen((v) => !v)}
            >
              <i />
              <i />
              <i />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navigation;
