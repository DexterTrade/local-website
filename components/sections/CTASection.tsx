"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import { COUNTRIES } from "@/lib/countries";
import {
  SHIPPING_FORM_ID,
  SHIPPING_NAME_INPUT_ID,
} from "@/lib/scroll-to-shipping-form";
import { buildInternalWhatsAppRedirectUrl } from "@/lib/whatsapp";
import { ArrowRight, Check, Pin } from "@/components/site/icons";
import { Reveal } from "@/components/site/reveal";
import { SectionHead } from "@/components/site/section-head";

const nameRegex = /^[A-Za-z\s.'-]+$/;

const CTASection = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [whatsAppNumber, setWhatsAppNumber] = useState("");
  const [fromCountry, setFromCountry] = useState("");
  const [destinationCountry, setDestinationCountry] = useState("");
  const [shipmentWeight, setShipmentWeight] = useState("");
  const [shipmentWeightUnit, setShipmentWeightUnit] = useState("kg");
  const [cargoType, setCargoType] = useState("sea");
  const [shipmentType, setShipmentType] = useState("Commercial");
  const [nameError, setNameError] = useState("");
  const [countryError, setCountryError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGetShippingPrice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedWhatsApp = whatsAppNumber.trim();
    let hasError = false;

    if (!nameRegex.test(trimmedName)) {
      setNameError("Name can include letters, spaces, and . ' - characters only.");
      hasError = true;
    } else {
      setNameError("");
    }

    if (fromCountry && destinationCountry && fromCountry === destinationCountry) {
      setCountryError("From Country and Destination Country cannot be the same.");
      hasError = true;
    } else {
      setCountryError("");
    }

    if (hasError) return;

    setIsSubmitting(true);

    const message =
      `Hello Dexter Logistics! I'm interested in booking a shipment.` +
      `\n\nName: ${trimmedName}` +
      `\nWhatsApp Number: ${trimmedWhatsApp}` +
      `\nFrom Country: ${fromCountry}` +
      `\nDestination Country: ${destinationCountry}` +
      `\nShipment Weight: ${shipmentWeight} ${shipmentWeightUnit}` +
      `\nCargo Type: ${cargoType}` +
      `\nShipment Type: ${shipmentType}`;

    try {
      await sendMetaEvent({
        event_name: "Lead",
        user_data: {
          fbp: getCookie("_fbp"),
          fbc: getCookie("_fbc"),
          phone: trimmedWhatsApp,
          first_name: trimmedName,
        },
        custom_data: {
          channel: "whatsapp",
          placement: "cta_bottom_form",
          name: trimmedName,
          whatsapp_number: trimmedWhatsApp,
          from_country: fromCountry,
          destination_country: destinationCountry,
          shipment_weight: shipmentWeight,
          shipment_weight_unit: shipmentWeightUnit,
          cargo_type: cargoType,
          shipment_type: shipmentType,
        },
      });
    } finally {
      setIsSubmitting(false);
    }

    router.push(buildInternalWhatsAppRedirectUrl(message, "cta_bottom_form"));
  };

  const trackFindLocation = (action: string) => {
    void sendMetaEvent({
      event_name: "FindLocation",
      user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
      custom_data: { placement: "cta_section", action },
    });
  };

  return (
    <>
      <section className="site-section" id="contact">
        <div className="wrap">
          <Reveal className="quote-wrap">
          <div className="quote-left">
            <span className="lbl">§ 06 — Book a shipment</span>
            <h2>Get your price in one message.</h2>
            <p>
              Fill the manifest, continue on WhatsApp, and our team replies with an all-in
              quote.
            </p>
            <div className="marks">
              <div>
                <Check /> No hidden fees, ever
              </div>
              <div>
                <Check /> Reply within the hour
              </div>
              <div>
                <Check /> No minimum quantity
              </div>
            </div>
          </div>

          <div className="quote-right" id={SHIPPING_FORM_ID}>
            <form onSubmit={handleGetShippingPrice} noValidate>
              <div className="fld">
                <label htmlFor={SHIPPING_NAME_INPUT_ID}>Name</label>
                <input
                  id={SHIPPING_NAME_INPUT_ID}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  placeholder="Your name"
                  required
                />
                {nameError ? <p className="fld-err">{nameError}</p> : null}
              </div>

              <div className="fld">
                <label htmlFor="shipping-whatsapp">WhatsApp Number</label>
                <input
                  id="shipping-whatsapp"
                  value={whatsAppNumber}
                  onChange={(e) => setWhatsAppNumber(e.target.value)}
                  placeholder="+92 3XX XXXXXXX"
                  inputMode="tel"
                  required
                />
              </div>

              <div className="g2">
                <div className="fld">
                  <label htmlFor="from-country">From</label>
                  <select
                    id="from-country"
                    value={fromCountry}
                    onChange={(e) => {
                      setFromCountry(e.target.value);
                      if (countryError) setCountryError("");
                    }}
                    required
                  >
                    <option value="" disabled>
                      Select…
                    </option>
                    {COUNTRIES.map((country) => (
                      <option key={`from-${country}`} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="fld">
                  <label htmlFor="destination-country">Destination</label>
                  <select
                    id="destination-country"
                    value={destinationCountry}
                    onChange={(e) => {
                      setDestinationCountry(e.target.value);
                      if (countryError) setCountryError("");
                    }}
                    required
                  >
                    <option value="" disabled>
                      Select…
                    </option>
                    {COUNTRIES.map((country) => (
                      <option key={`to-${country}`} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {countryError ? <p className="fld-err -mt-2 mb-4">{countryError}</p> : null}

              <div className="g2">
                <div className="fld">
                  <label htmlFor="shipment-weight">Shipment Weight</label>
                  <input
                    id="shipment-weight"
                    value={shipmentWeight}
                    onChange={(e) => setShipmentWeight(e.target.value)}
                    placeholder="e.g. 25"
                    required
                  />
                </div>
                <div className="fld">
                  <label htmlFor="shipment-weight-unit">Unit</label>
                  <select
                    id="shipment-weight-unit"
                    value={shipmentWeightUnit}
                    onChange={(e) => setShipmentWeightUnit(e.target.value)}
                    required
                  >
                    <option value="kg">kg</option>
                    <option value="pounds">pounds</option>
                  </select>
                </div>
              </div>

              <div className="g2">
                <div className="fld">
                  <label htmlFor="cargo-type">Mode</label>
                  <select
                    id="cargo-type"
                    value={cargoType}
                    onChange={(e) => setCargoType(e.target.value)}
                    required
                  >
                    <option value="sea">Sea</option>
                    <option value="air">Air</option>
                  </select>
                </div>
                <div className="fld">
                  <label htmlFor="shipment-type">Shipment Type</label>
                  <select
                    id="shipment-type"
                    value={shipmentType}
                    onChange={(e) => setShipmentType(e.target.value)}
                    required
                  >
                    <option value="Commercial">Commercial</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full justify-center mt-1.5"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending…" : "Continue on WhatsApp"}
                {!isSubmitting && <ArrowRight className="ico" width={16} height={16} />}
              </button>
            </form>
          </div>
        </Reveal>
      </div>
      </section>

      <section className="site-section dest" id="find-us">
        <div className="wrap">
          <SectionHead
            index="07"
            label="Find us"
            title="Mughalpura, Lahore."
            meta={
              <>
                31.5666° N
                <br />
                74.3654° E
              </>
            }
          />

          <Reveal className="relative border border-line-2 shadow-[6px_6px_0_var(--navy-deep)]">
            <iframe
              title="Dexter Logistics Location"
              src="https://www.google.com/maps?q=31.5666561,74.3654366&output=embed"
              className="h-80 w-full block md:h-96"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <a
                href="https://www.google.com/maps?q=31.5666561,74.3654366"
                target="_blank"
                rel="noreferrer"
                className="bg-navy-deep/90 border border-line-2 text-ink font-mono text-[0.68rem] uppercase tracking-[0.1em] px-3 py-2 hover:border-gold hover:text-gold transition-colors"
                onClick={() => trackFindLocation("open_map")}
              >
                Open Map
              </a>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=31.5675,74.3653"
                target="_blank"
                rel="noreferrer"
                className="bg-gold text-navy font-mono text-[0.68rem] uppercase tracking-[0.1em] font-semibold px-3 py-2 shadow-[3px_3px_0_var(--gold-deep)] hover:bg-gold-bright transition-colors"
                onClick={() => trackFindLocation("directions")}
              >
                Directions
              </a>
            </div>
          </Reveal>

          <p className="mt-5 font-mono text-xs uppercase tracking-[0.1em] text-ink-soft flex items-center gap-2">
            <Pin className="ico w-4 h-4 text-gold" />
            Office 64, opposite DMO Office, Workshop Road, Mughalpura, Lahore
          </p>
        </div>
      </section>
    </>
  );
};

export default CTASection;
