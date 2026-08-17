import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import Ticker from "@/components/site/ticker";
import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import {
  ArrowRight,
  ArrowRightLong,
  Box,
  Container,
  Document,
  PlaneLarge,
  Route,
  ShieldCheck,
  Ship,
} from "@/components/site/icons";

export const metadata: Metadata = {
  title: "Services | Dexter Logistics",
  description:
    "Air freight, sea cargo, freight forwarding, customs clearance and DDP shipping from Pakistan to the UK, USA, Europe and the Gulf.",
  alternates: { canonical: "/services" },
};

type Service = {
  no: string;
  title: string;
  copy: string;
  detail: string[];
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const SERVICES: Service[] = [
  {
    no: "01",
    title: "Air Freight",
    copy: "Fast, fully-tracked air cargo to major destinations — as little as 7 days door to door.",
    detail: [
      "Typical transit of 5–7 days to major destinations",
      "Priced per kilo, all-in",
      "Best for urgent, high-value or low-volume loads",
    ],
    Icon: PlaneLarge,
  },
  {
    no: "02",
    title: "Sea Cargo",
    copy: "Cost-effective ocean freight for bulk loads — LCL and FCL, 20ft & 40ft containers.",
    detail: [
      "LCL for part loads, FCL for full containers",
      "20ft and 40ft equipment",
      "Typical transit of 25–35 days depending on lane",
    ],
    Icon: Ship,
  },
  {
    no: "03",
    title: "Cargo Services",
    copy: "Secure packing, handling, and end-to-end tracking for every cargo type and value.",
    detail: [
      "Collection and export packing",
      "Palletising and labelling",
      "Tracking reference issued at booking",
    ],
    Icon: Box,
  },
  {
    no: "04",
    title: "Freight Forwarding",
    copy: "We coordinate carriers and routes so your goods travel the smartest, fastest way.",
    detail: [
      "Carrier and routing selection",
      "Consolidation where it lowers your cost",
      "One point of contact for the whole journey",
    ],
    Icon: Route,
  },
  {
    no: "05",
    title: "Customs Clearance",
    copy: "Compliant, hassle-free clearance handled by experienced professionals on both ends.",
    detail: [
      "Export clearance in Pakistan",
      "Import clearance at destination",
      "Documentation prepared on your behalf",
    ],
    Icon: Document,
  },
  {
    no: "06",
    title: "DDP Shipping",
    copy: "Delivered Duty Paid — all duties handled up front, so nothing's owed at the door.",
    detail: [
      "Duties and taxes settled before delivery",
      "Receiver pays nothing on arrival",
      "Available on UK, USA and Europe lanes",
    ],
    Icon: ShieldCheck,
  },
];

export default function Services() {
  return (
    <>
      <Ticker />
      <Navigation />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <div className="coord">◷ AIR · SEA · DDP — PAKISTAN TO THE WORLD</div>
            <h1>Every mode, one manifest.</h1>
            <p className="sub">
              Six services that cover the whole journey — from a pickup in Pakistan to a
              cleared delivery at your receiver&apos;s door.
            </p>
          </div>
        </section>

        <section className="site-section" id="services">
          <div className="wrap">
            <SectionHead
              index="01"
              label="Capabilities"
              title="What we move, and how."
              meta={
                <>
                  SIX CORE
                  <br />
                  SERVICES
                </>
              }
            />

            {SERVICES.map(({ no, title, copy, detail, Icon }) => (
              <Reveal key={no} className="svc-row">
                <span className="no">{no}</span>
                <div className="svc-main">
                  <Icon className="ic" />
                  <div>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                      {detail.map((d) => (
                        <li
                          key={d}
                          className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-steel"
                        >
                          ◆ {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <span className="arw">
                  <ArrowRightLong className="ico" width={18} height={18} />
                </span>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="site-section dest">
          <div className="wrap">
            <SectionHead
              index="02"
              label="Ocean freight"
              title="Sea cargo, built for volume."
              meta={
                <>
                  LCL · FCL
                  <br />
                  20FT · 40FT
                </>
              }
            />
            <Reveal className="sea-grid">
              <div className="sea-cell">
                <span className="fl">🇺🇸</span>
                <h3>USA</h3>
                <p>Reliable routes with consistent, predictable transit times.</p>
              </div>
              <div className="sea-cell">
                <span className="fl">🇬🇧</span>
                <h3>UK</h3>
                <p>Secure shipping with full end-to-end coordination and clearance.</p>
              </div>
              <div className="sea-cell">
                <span className="fl">🇦🇪</span>
                <h3>UAE</h3>
                <p>Efficient port handling and fast delivery windows across the Gulf.</p>
              </div>
              <div className="sea-cell hl">
                <Container className="ic" />
                <h3>Containers</h3>
                <p>LCL &amp; FCL — 20ft and 40ft options for every shipment size.</p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="site-section">
          <div className="wrap">
            <Reveal className="panel p-10 md:p-14 text-center">
              <span className="lbl">§ 03 — Next step</span>
              <h2 className="mt-3 mb-4 text-3xl md:text-4xl font-semibold">
                Not sure which mode you need?
              </h2>
              <p className="text-ink-soft max-w-xl mx-auto mb-8">
                Send us the destination, rough weight and deadline — we&apos;ll tell you
                whether air or sea makes more sense, and what it costs.
              </p>
              <Link href="/#contact" className="btn btn-primary">
                Get shipping price
                <ArrowRight className="ico" width={16} height={16} />
              </Link>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
