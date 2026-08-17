"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import Ticker from "@/components/site/ticker";
import { Reveal } from "@/components/site/reveal";
import {
  ArrowRightLong,
  Box,
  Document,
  Search,
  ShieldCheck,
  WhatsApp,
} from "@/components/site/icons";
import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import { isTrackingCode } from "@/lib/tracking-code";
import { supabase, type Parcel } from "@/lib/supabase";

const STEPS = [
  {
    no: "01",
    Icon: Document,
    title: "Find your number",
    copy: "Your tracking / invoice number is on your booking confirmation — it looks like DEX0802601. No number? Your phone number works too.",
  },
  {
    no: "02",
    Icon: Search,
    title: "Enter it above",
    copy: "Search by tracking number for an exact match, or by the phone number on the booking to see every shipment against it.",
  },
  {
    no: "03",
    Icon: ShieldCheck,
    title: "Track & download",
    copy: "See live status, the full dated history of your parcel, and download or print your invoice as a PDF.",
  },
];

export default function TrackSearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    if (isTrackingCode(q)) {
      router.push(`/track/${q.toUpperCase()}`);
      return;
    }

    setLoading(true);
    setError("");
    setParcels([]);
    setSearched(false);

    try {
      const { data, error: err } = await supabase
        .from("parcel")
        .select("*, parcel_status(*), feight_type(*)")
        .or(`sender_number.ilike.%${q}%,receiver_number.ilike.%${q}%`)
        .order("created_at", { ascending: false });
      if (err) throw new Error(err.message);
      const rows = (data ?? []) as Parcel[];
      if (rows.length === 1) {
        router.push(`/track/${rows[0].tracking_code}`);
        return;
      }
      setParcels(rows);
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const hasResults = parcels.length > 1;
  const noResults = searched && !loading && parcels.length === 0;
  const showHelp = !hasResults && !noResults;

  return (
    <>
      <Ticker />
      <Navigation />
      <main>
        {/* ── Search ─────────────────────────────────────────────── */}
        <section className="page-hero text-center">
          <div className="wrap">
            <div className="coord">◷ CONSIGNMENT LOOKUP — LIVE MANIFEST</div>
            <h1 className="mx-auto">
              Track your <em className="italic text-gold">shipment</em>.
            </h1>
            <p className="sub mx-auto">
              Enter your tracking / invoice number or the phone number on the booking to see
              live status, full parcel history, and your downloadable invoice.
            </p>

            <form onSubmit={handleSearch} className="mt-9 mx-auto max-w-xl text-left">
              <div className="fld mb-0">
                <label htmlFor="track-query" className="text-center">
                  Tracking / invoice number or phone
                </label>
                <div className="flex gap-2 max-sm:flex-col">
                  <input
                    id="track-query"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. DEX0802601"
                    required
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary shrink-0 justify-center"
                  >
                    <Search className="ico" width={16} height={16} />
                    {loading ? "Searching…" : "Track"}
                  </button>
                </div>
              </div>
            </form>

            {error && (
              <p className="mt-6 font-mono text-xs uppercase tracking-[0.1em] text-[#ff8a8a]">
                {error}
              </p>
            )}
          </div>
        </section>

        {/* ── Results ────────────────────────────────────────────── */}
        {hasResults && (
          <section className="site-section">
            <div className="wrap max-w-3xl">
              <p className="lbl text-center mb-6">
                {parcels.length} shipments found — select one
              </p>
              <div className="space-y-3">
                {parcels.map((p, i) => (
                  <Reveal key={p.id} delay={i * 60}>
                    <Link
                      href={`/track/${p.tracking_code}`}
                      className="flex items-center justify-between gap-4 border border-line-2 bg-navy-2 px-6 py-4 transition-colors hover:bg-navy-3"
                    >
                      <div>
                        <p className="font-mono text-xs tracking-[0.08em] text-gold">
                          {p.tracking_code}
                        </p>
                        <p className="font-display font-semibold text-lg mt-0.5">
                          {p.sender_name} → {p.receiver_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-steel max-sm:hidden">
                          {p.parcel_status?.lable ?? p.status_id}
                        </span>
                        <span className="grid place-items-center w-9 h-9 border-2 border-line-2 text-ink">
                          <ArrowRightLong className="ico" width={16} height={16} />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {noResults && (
          <section className="site-section">
            <div className="wrap">
              <Reveal className="panel max-w-2xl mx-auto px-8 py-14 text-center">
                <Box className="w-12 h-12 mx-auto mb-5 text-line-2" />
                <h2 className="text-2xl font-semibold mb-3">No shipment found</h2>
                <p className="text-ink-soft mb-8 max-w-md mx-auto">
                  We couldn&apos;t match that number. Double-check it against your booking
                  confirmation — or send it to us on WhatsApp and we&apos;ll look it up for
                  you.
                </p>
                <a
                  href="https://wa.me/923328884396?text=Hello%20Dexter%20Logistics!%20I%20need%20help%20tracking%20my%20shipment."
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  onClick={() => {
                    void sendMetaEvent({
                      event_name: "Contact",
                      user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
                      custom_data: { channel: "whatsapp", placement: "track_no_results" },
                    });
                  }}
                >
                  <WhatsApp className="ico" width={16} height={16} />
                  Ask us to check
                </a>
              </Reveal>
            </div>
          </section>
        )}

        {/* ── How it works (fills the page before a search) ──────── */}
        {showHelp && (
          <>
            <section className="site-section dest">
              <div className="wrap">
                <div className="text-center mb-12">
                  <span className="lbl">§ 01 — How it works</span>
                  <h2 className="mt-3 text-3xl md:text-4xl font-semibold">
                    Three steps, no account needed.
                  </h2>
                </div>

                <Reveal className="why-grid">
                  {STEPS.map(({ no, Icon, title, copy }) => (
                    <div className="why-cell" key={no}>
                      <div className="flex items-center gap-3 mb-4">
                        <Icon className="ic mb-0" />
                        <span className="font-mono text-sm font-semibold text-gold">{no}</span>
                      </div>
                      <h3>{title}</h3>
                      <p>{copy}</p>
                    </div>
                  ))}
                </Reveal>
              </div>
            </section>

            <section className="site-section">
              <div className="wrap">
                <Reveal className="panel max-w-3xl mx-auto px-8 py-12 md:px-14 text-center">
                  <span className="lbl">§ 02 — Need a hand?</span>
                  <h2 className="mt-3 mb-4 text-2xl md:text-3xl font-semibold">
                    Lost your tracking number?
                  </h2>
                  <p className="text-ink-soft max-w-lg mx-auto mb-8">
                    Message us the sender or receiver name and roughly when it was booked —
                    we&apos;ll find the shipment and send the status straight back.
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center">
                    <a
                      href="https://wa.me/923328884396?text=Hello%20Dexter%20Logistics!%20I%20need%20help%20tracking%20my%20shipment."
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-primary"
                      onClick={() => {
                        void sendMetaEvent({
                          event_name: "Contact",
                          user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
                          custom_data: { channel: "whatsapp", placement: "track_help" },
                        });
                      }}
                    >
                      <WhatsApp className="ico" width={16} height={16} />
                      Message on WhatsApp
                    </a>
                    <Link href="/contact" className="btn btn-out">
                      Contact the team
                    </Link>
                  </div>
                </Reveal>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
