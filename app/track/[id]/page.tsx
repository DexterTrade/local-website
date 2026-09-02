"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Download, Package } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import Ticker from "@/components/site/ticker";
import { WhatsApp } from "@/components/site/icons";
import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import { QRCodeSVG } from "qrcode.react";
import { HistoryAccordion } from "@/components/parcel/history-accordion";
import { StatusProgress } from "@/components/parcel/status-progress";
import { getSiteUrl } from "@/lib/site";
import { chargeableWeight, formatWeight, toKg } from "@/lib/weight";
import {
  supabase,
  type Parcel,
  type ParcelHistory,
  type ParcelInvoice,
  type ParcelStatus,
} from "@/lib/supabase";
import styles from "./invoice.module.css";

const pkr = (v: number | null | undefined) =>
  v == null ? "-" : `${Math.round(v).toLocaleString("en-PK")}/-`;

const formatShortDate = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(d.getFullYear()).slice(-2)}`;
};

function TrackResultView() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  // ?preview=1 strips the site chrome so the page can be embedded in the
  // admin's preview modal as just the invoice document.
  const preview = useSearchParams().get("preview") === "1";

  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [invoice, setInvoice] = useState<ParcelInvoice | null>(null);
  const [history, setHistory] = useState<ParcelHistory[]>([]);
  const [statusSteps, setStatusSteps] = useState<ParcelStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const { data: p, error: pErr } = await supabase
          .from("parcel")
          .select("*, parcel_status(*), feight_type(*)")
          .eq("tracking_code", id.toUpperCase())
          .maybeSingle();
        if (pErr) throw new Error(pErr.message);
        const foundParcel = (p as Parcel) ?? null;
        setParcel(foundParcel);

        if (foundParcel) {
          const [
            { data: inv, error: invErr },
            { data: hist, error: histErr },
            { data: steps, error: stepsErr },
          ] = await Promise.all([
            supabase
              .from("parcel_invoice")
              .select("*")
              .eq("parcel_id", foundParcel.id)
              .maybeSingle(),
            supabase
              .from("parcel_history")
              .select("*, parcel_status(*)")
              .eq("parcel_id", foundParcel.id)
              .order("event_time", { ascending: false }),
            supabase.from("parcel_status").select("*").order("sort_order"),
          ]);
          if (invErr) throw new Error(invErr.message);
          if (histErr) throw new Error(histErr.message);
          if (stepsErr) throw new Error(stepsErr.message);
          setInvoice((inv as ParcelInvoice) ?? null);
          setHistory((hist ?? []) as ParcelHistory[]);
          setStatusSteps((steps ?? []) as ParcelStatus[]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load parcel");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const isFCL = parcel?.shipment_type === "FCL";

  // Freight bills on the GREATER of actual vs dimensional weight, then
  // converts to kg because rate_per_kg is per kilo. FCL doesn't bill per kg
  // at all — it's a flat container rate, so the line-item amount is just
  // whatever's left of the manually-entered total after misc charges.
  const chargeable = chargeableWeight(parcel?.weight, parcel?.dim_weight);
  const billableKg = toKg(chargeable.value, parcel?.weight_unit);
  const rate = invoice?.rate_per_kg ?? null;
  const freightAmount = isFCL
    ? invoice?.total_amount != null
      ? invoice.total_amount - (invoice.misc_charges ?? 0)
      : null
    : rate != null && billableKg != null
      ? rate * billableKg
      : null;

  const statusLabel = parcel?.parcel_status?.lable ?? String(parcel?.status_id ?? "");
  const freightLabel = parcel?.feight_type?.lable ?? String(parcel?.freight_type_id ?? "");

  // Absolute URL for the invoice QR. Deliberately built from the configured
  // site URL rather than window.location, so an invoice printed from a
  // preview/staging host still points customers at production.
  const trackUrl = parcel ? `${getSiteUrl()}/track/${parcel.tracking_code}` : "";

  // Admin-controlled: some customers only ever see the tracking timeline,
  // never the invoice document, regardless of whether one was entered.
  // Doesn't apply in admin preview (?preview=1, only ever used by the admin
  // panel's own preview modal) — the admin can always see/share the invoice
  // even when it's hidden from that customer's public tracking page.
  const showInvoice = preview || parcel?.show_invoice !== false;

  // Position of the current status in the overall progression, for the bar.
  const stepIndex = parcel ? statusSteps.findIndex((s) => s.id === parcel.status_id) : -1;
  const stepCount = statusSteps.length;
  const lastUpdated = history[0]?.event_time ?? parcel?.updated_at ?? parcel?.created_at;

  return (
    <>
      {!preview && (
        <div className="print:hidden">
          <Ticker />
          <Navigation />
        </div>
      )}
      <main className="min-h-screen bg-background text-foreground">
        {/* wider than the default .wrap so the invoice column can hold a
            full 794px (A4 at 96dpi) and preview 1:1 with the printed page */}
        <div
          className={`wrap space-y-8 print:p-0 print:max-w-none ${
            preview ? "max-w-none px-0 py-0" : "max-w-[1320px] py-10"
          }`}
        >
          {/* Screen-only controls */}
          <div
            className={`print:hidden items-center justify-between gap-4 flex-wrap ${
              preview ? "hidden" : "flex"
            }`}
          >
            <Link
              href="/track"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-ink-soft hover:text-gold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to search
            </Link>
            {invoice && showInvoice && (
              <button type="button" onClick={() => window.print()} className="btn btn-primary">
                <Download className="h-4 w-4" />
                Download Invoice
              </button>
            )}
          </div>

          {loading && (
            <p className="text-center font-mono text-xs uppercase tracking-[0.1em] text-ink-soft py-16">
              Loading…
            </p>
          )}

          {/* Not-found and load-failure are different problems, so they get
              different messages and different next steps. */}
          {!loading && (error || !parcel) && (
            <div className="panel max-w-2xl mx-auto px-8 py-14 text-center">
              <Package className="h-12 w-12 mx-auto mb-5 text-line-2" />
              <h1 className="text-2xl font-semibold mb-3">
                {error ? "Couldn't load this shipment" : "Shipment not found"}
              </h1>

              {error ? (
                <>
                  <p className="text-ink-soft mb-3 max-w-md mx-auto">
                    Something went wrong while looking this up. Please try again in a
                    moment — if it keeps happening, message us and we&apos;ll check it
                    manually.
                  </p>
                  <p className="font-mono text-[0.7rem] text-[#ff8a8a] mb-8 break-words">
                    {error}
                  </p>
                </>
              ) : (
                <p className="text-ink-soft mb-8 max-w-md mx-auto">
                  We couldn&apos;t find a shipment with the number{" "}
                  <span className="font-mono text-gold break-all">{id}</span>. Check it
                  against your booking confirmation — tracking numbers look like{" "}
                  <span className="font-mono text-ink">DEX0802601</span>. You can also
                  search by the phone number on the booking.
                </p>
              )}

              <div className="flex flex-wrap gap-3 justify-center">
                <Link href="/track" className="btn btn-primary">
                  Try another number
                </Link>
                <a
                  href={`https://wa.me/923328884396?text=${encodeURIComponent(
                    `Hello Dexter Logistics! I can't find my shipment ${id}. Can you check it for me?`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-out"
                  onClick={() => {
                    void sendMetaEvent({
                      event_name: "Contact",
                      user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
                      custom_data: {
                        channel: "whatsapp",
                        placement: error ? "track_id_error" : "track_id_not_found",
                      },
                    });
                  }}
                >
                  <WhatsApp className="ico" width={16} height={16} />
                  Ask us to check
                </a>
              </div>
            </div>
          )}

          {!loading && parcel && (
            <div className={preview || !showInvoice ? "" : "track-grid"}>
              {/* ── Status column (screen only) ─────────────────────── */}
              <div className={`track-status-wrap print:hidden ${preview ? "hidden" : ""}`}>
              <aside className="track-status">
                <div className="hd">
                  <span className="k">Tracking ID</span>
                  <span className="code">{parcel.tracking_code}</span>
                </div>

                <div className="status-now">
                  <span className="lbl">Current status</span>
                  <p className="now-label">{statusLabel}</p>

                  {stepCount > 0 && (
                    <>
                      <div
                        className="status-bar"
                        role="progressbar"
                        aria-valuemin={1}
                        aria-valuemax={stepCount}
                        aria-valuenow={stepIndex + 1}
                        aria-label={`Step ${stepIndex + 1} of ${stepCount}`}
                      >
                        {statusSteps.map((s, i) => (
                          <i key={s.id} className={i <= stepIndex ? "on" : ""} />
                        ))}
                      </div>
                      <div className="status-meta">
                        <span>
                          Stage {Math.max(stepIndex + 1, 1)} / {stepCount}
                        </span>
                        <span>{freightLabel}</span>
                      </div>
                    </>
                  )}

                  {lastUpdated && (
                    <p className="mt-3 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-ink-soft opacity-75">
                      Updated{" "}
                      {new Date(lastUpdated).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  )}
                </div>

                <div className="hist-head">
                  <span className="lbl">Progress</span>
                </div>
                <StatusProgress steps={statusSteps} currentStatusId={parcel.status_id} />

                <div className="hist-head">
                  <span className="lbl">Package history</span>
                </div>
                <div className="hist-scroll">
                  <HistoryAccordion rows={history} />
                </div>
              </aside>
              </div>

              {/* ── Invoice column (this is what prints/downloads) ──── */}
              {showInvoice && (
              <div className="h-full">
              {!invoice ? (
                <div className="print:hidden h-full min-h-[680px] flex flex-col items-center justify-center gap-3 border border-line-2 bg-navy-2 px-6 py-10 text-center">
                  <Package className="h-10 w-10 text-line-2" />
                  <p className="font-display text-xl font-semibold text-ink">
                    No invoice yet
                  </p>
                  <p className="font-mono text-xs uppercase tracking-[0.1em] text-ink-soft max-w-xs">
                    This shipment hasn&apos;t been invoiced. Tracking and status are
                    available on the left.
                  </p>
                </div>
              ) : (
                <div className={styles.container}>
                  <div className={styles.header}>
                    <div className={styles.companyInfo}>
                      <div className={styles.companyBrand}>
                        <Image
                          src="/newLogo.svg"
                          alt="Dexter Logistics Logo"
                          width={64}
                          height={23}
                        />
                        <h1>DEXTER LOGISTICS</h1>
                      </div>
                      <p>Office 64, opposite DMO Office, Workshop Road, Mughalpura, Lahore, Pakistan</p>
                      <p>Phone: +92 (332) 8884396 | Web: www.dextercargologistics.com</p>
                    </div>
                    <div className={styles.invoiceMeta}>
                      <p>Invoice #: {parcel.tracking_code}</p>
                      <p>Date: {formatShortDate(invoice.updated_at ?? parcel.created_at)}</p>
                      <div className={styles.qrBox}>
                        <QRCodeSVG
                          value={trackUrl}
                          size={72}
                          level="M"
                          bgColor="#ffffff"
                          fgColor="#111111"
                          marginSize={0}
                        />
                        <span>Scan to track</span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.detailsSection}>
                    <div className={styles.box}>
                      <h3>SENDER DETAILS:</h3>
                      <p>
                        <strong>Name:</strong> {parcel.sender_name}
                      </p>
                      <p>
                        <strong>Address:</strong> {parcel.sender_address || "—"}
                      </p>
                      <p>
                        <strong>Phone No.:</strong> {parcel.sender_number}
                      </p>
                    </div>
                    <div className={styles.box}>
                      <h3>RECEIVER DETAILS:</h3>
                      <p>
                        <strong>Name:</strong> {parcel.receiver_name}
                      </p>
                      <p>
                        <strong>Address:</strong> {parcel.receiver_address || "—"}
                      </p>
                      <p>
                        <strong>Phone No.:</strong> {parcel.receiver_number}
                      </p>
                    </div>
                  </div>

                  <div className={styles.shipmentDetails}>
                    <div>
                      <span className={styles.shipmentLabel}>Freight Type</span>
                      <span className={styles.shipmentValue}>{freightLabel}</span>
                    </div>
                    <div>
                      <span className={styles.shipmentLabel}>Shipment Type</span>
                      <span className={styles.shipmentValue}>
                        {isFCL ? "FCL (Full Container)" : "LCL"}
                      </span>
                    </div>
                    {isFCL && (
                      <div>
                        <span className={styles.shipmentLabel}>Container Size</span>
                        <span className={styles.shipmentValue}>
                          {parcel.container_size ?? "-"}
                        </span>
                      </div>
                    )}
                    {isFCL && parcel.cbm != null && (
                      <div>
                        <span className={styles.shipmentLabel}>CBM</span>
                        <span className={styles.shipmentValue}>{parcel.cbm}</span>
                      </div>
                    )}
                    <div>
                      <span className={styles.shipmentLabel}>No of Packages</span>
                      <span className={styles.shipmentValue}>{parcel.no_of_boxes ?? "-"}</span>
                    </div>
                    <div>
                      <span className={styles.shipmentLabel}>Booking Location</span>
                      <span className={styles.shipmentValue}>
                        {parcel.booking_location || "-"}
                      </span>
                    </div>
                  </div>

                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Description</th>
                        <th className={styles.textCenter}>{isFCL ? "Container" : "Weight"}</th>
                        <th className={styles.textCenter}>{isFCL ? "CBM" : "Dim. Weight"}</th>
                        <th className={styles.textRight}>Unit Rate</th>
                        <th className={styles.textRight}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          {invoice.description_of_goods || "—"}
                          {!isFCL && chargeable.basis && (
                            <span className={styles.chargeNote}>
                              Charged on{" "}
                              {chargeable.basis === "dim" ? "dimensional" : "actual"} weight
                              {" — "}
                              {formatWeight(chargeable.value, parcel.weight_unit)}
                              {parcel.weight_unit !== "kg" && billableKg != null
                                ? ` (${billableKg.toFixed(2)} kg)`
                                : ""}
                            </span>
                          )}
                        </td>
                        <td
                          className={`${styles.textCenter} ${
                            chargeable.basis === "actual" ? styles.chargedCell : ""
                          }`}
                        >
                          {isFCL
                            ? parcel.container_size ?? "—"
                            : formatWeight(parcel.weight, parcel.weight_unit)}
                        </td>
                        <td
                          className={`${styles.textCenter} ${
                            chargeable.basis === "dim" ? styles.chargedCell : ""
                          }`}
                        >
                          {isFCL
                            ? parcel.cbm != null
                              ? `${parcel.cbm} CBM`
                              : "—"
                            : formatWeight(parcel.dim_weight, parcel.weight_unit)}
                        </td>
                        <td className={styles.textRight}>{isFCL ? "Flat rate" : pkr(rate)}</td>
                        <td className={styles.textRight}>{pkr(freightAmount)}</td>
                      </tr>
                    </tbody>
                  </table>

                  <table className={styles.totalsTable}>
                    <tbody>
                      <tr>
                        <td>
                          <strong>Sub Total</strong>
                        </td>
                        <td className={styles.textRight}>{pkr(freightAmount)}</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Custom / Pkg / Miscellaneous</strong>
                        </td>
                        <td className={styles.textRight}>{pkr(invoice.misc_charges)}</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Total</strong>
                        </td>
                        <td className={styles.textRight}>
                          <strong>{pkr(invoice.total_amount)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div className={styles.clear} />

                  <div className={styles.termsContainer}>
                    <h4>Please read Terms &amp; Conditions</h4>
                    <ol>
                      <li>
                        Custom inspects the consignments and may at times impose duties/ charges
                        which we promptly notify to the customers. These charges are borne by the
                        customers. Our company cannot predict these charges if any at all as it is
                        upon the discretion of authorities and can only be informed/ charges once
                        the consignment is inspected by the customs.
                      </li>
                      <li>
                        If any parcel is lost or missing a credit note of 5000 Rs will be given.
                        No cash refund.
                      </li>
                      <li>
                        The parcel may be disposed off, if any undeclared &amp; illegitimate item
                        found in it.
                      </li>
                      <li>
                        Any complaint should be notified in writing within 24 hours of receiving
                        parcel at destination after that no responsibility will be taken.
                      </li>
                      <li>There is no warranty in case of war or any disruption in the country.</li>
                      <li>
                        We take care of the parcels at our best, but any fragile cargo, i.e.
                        electronics, electrics are couriered at the owner&apos;s risk.
                      </li>
                      <li>
                        Any threats or any abusive language with our staff will terminate the
                        contract and no refund and return will be made.
                      </li>
                      <li>Collection Charges (Mandatory) PKR 2000 for sea collection.</li>
                    </ol>
                  </div>
                </div>
              )}

              </div>
              )}
            </div>
          )}
        </div>
      </main>
      {!preview && (
        <div className="print:hidden">
          <Footer />
        </div>
      )}
    </>
  );
}

export default function TrackResultPage() {
  return (
    <Suspense
      fallback={
        <p className="text-center font-mono text-xs uppercase tracking-[0.1em] text-ink-soft py-20">
          Loading…
        </p>
      }
    >
      <TrackResultView />
    </Suspense>
  );
}
