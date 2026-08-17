import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import Ticker from "@/components/site/ticker";
import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import {
  ArrowRight,
  Bolt,
  Coin,
  Globe,
  Route,
  ShieldCheck,
  Team,
} from "@/components/site/icons";

export const metadata: Metadata = {
  title: "About Dexter Logistics",
  description:
    "Dexter Logistics — a Lahore-based cargo, freight-forwarding and DDP shipping company connecting Pakistan to the UK, USA, Europe and the Gulf.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    Icon: Coin,
    title: "Priced per kilo, up front",
    copy: "Published per-kilo rates by destination. You see the number before you book, and it doesn't move afterwards.",
  },
  {
    Icon: ShieldCheck,
    title: "DDP as standard",
    copy: "Duties and taxes settled before the shipment lands, so your receiver isn't chased for money at the door.",
  },
  {
    Icon: Route,
    title: "One point of contact",
    copy: "The same team books the shipment, clears it and answers your WhatsApp — no ticket queues, no handoffs.",
  },
  {
    Icon: Globe,
    title: "Air and sea, both ways",
    copy: "Air for urgency, sea LCL/FCL for volume. We recommend the mode that actually suits the load and the deadline.",
  },
  {
    Icon: Bolt,
    title: "Quotes in hours, not days",
    copy: "Send the manifest on WhatsApp and get an all-in figure back the same working day.",
  },
  {
    Icon: Team,
    title: "Built on repeat shippers",
    copy: "Most of our volume comes from businesses who ship with us every month — the model only works if we're straight with them.",
  },
];

export default function About() {
  return (
    <>
      <Ticker />
      <Navigation />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <div className="coord">
              ◷ LAT 31.5666° N / LON 74.3654° E — MUGHALPURA, LAHORE, PK
            </div>
            <h1>
              A cargo company built around <em className="not-italic text-gold">one</em>{" "}
              promise: no surprises.
            </h1>
            <p className="sub">
              Dexter Logistics moves air and sea freight out of Pakistan to the
              UK, USA, Europe and the Gulf — with transparent per-kilo pricing and duties
              handled before delivery.
            </p>
          </div>
        </section>

        <section className="site-section">
          <div className="wrap">
            <SectionHead
              index="01"
              label="What we do"
              title="Freight forwarding, end to end."
              meta={
                <>
                  LAHORE, PK
                  <br />
                  EST. OPERATIONS
                </>
              }
            />
            <Reveal className="max-w-3xl space-y-5 text-ink-soft text-lg">
              <p>
                We operate from Mughalpura, Lahore, handling everything between a customer&apos;s
                warehouse and their receiver&apos;s door: collection, packing, documentation,
                customs clearance on both ends, and the freight itself.
              </p>
              <p>
                Most freight forwarders quote a rate and then add handling, clearance and duty
                as the shipment moves. We price the whole journey up front instead. It makes
                quoting slower on our side and much simpler on yours — which is the trade we
                want to make.
              </p>
              <p>
                For commercial shippers that means a predictable landed cost per kilo. For
                families sending personal effects, it means nobody gets a customs bill they
                weren&apos;t expecting.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="site-section dest">
          <div className="wrap">
            <SectionHead
              index="02"
              label="How we work"
              title="The parts we refuse to improvise."
              meta={
                <>
                  SIX
                  <br />
                  PRINCIPLES
                </>
              }
            />
            <Reveal className="why-grid">
              {PRINCIPLES.map(({ Icon, title, copy }) => (
                <div className="why-cell" key={title}>
                  <Icon className="ic" />
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="site-section">
          <div className="wrap">
            <Reveal className="panel p-10 md:p-14 text-center">
              <span className="lbl">§ 03 — Next step</span>
              <h2 className="mt-3 mb-4 text-3xl md:text-4xl font-semibold">
                Tell us what you&apos;re shipping.
              </h2>
              <p className="text-ink-soft max-w-xl mx-auto mb-8">
                Send the destination and rough weight — we&apos;ll come back with an all-in,
                per-kilo price.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link href="/#contact" className="btn btn-primary">
                  Get shipping price
                  <ArrowRight className="ico" width={16} height={16} />
                </Link>
                <Link href="/track" className="btn btn-out">
                  Track a shipment
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
