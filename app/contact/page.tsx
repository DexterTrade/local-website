"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import Ticker from "@/components/site/ticker";
import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import { Check, Clock, Mail, Phone, Pin, WhatsApp } from "@/components/site/icons";
import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import {
  CONTACT_FIRST_NAME_INPUT_ID,
  CONTACT_FORM_ID,
  buildContactLeadUrl,
  scrollToContactForm,
  updateContactLeadUrl,
} from "@/lib/scroll-to-contact-form";

const CONTACT_INFO = [
  {
    Icon: Phone,
    title: "Phone / WhatsApp",
    details: "+92 332 6135002",
    subtext: "Pakistan — fastest on WhatsApp",
    href: "https://wa.me/923326135002",
  },
  {
    Icon: WhatsApp,
    title: "UK WhatsApp",
    details: "+44 7404 654725",
    subtext: "United Kingdom enquiries",
    href: "https://wa.me/447404654725",
  },
  {
    Icon: Mail,
    title: "Email",
    details: "dextercargologistics@gmail.com",
    subtext: "We respond within 24 hours",
    href: "mailto:dextercargologistics@gmail.com",
  },
  {
    Icon: Pin,
    title: "Address",
    details: "Office 64, opposite DMO Office",
    subtext: "Workshop Road, Mughalpura, Lahore, PK",
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sendLeadEvent = async () => {
    const payload = {
      event_name: "Lead",
      event_source_url: buildContactLeadUrl("submitted") || undefined,
      user_data: {
        email: formData.email,
        phone: formData.phone,
        first_name: formData.firstName,
        last_name: formData.lastName,
        fbp: getCookie("_fbp"),
        fbc: getCookie("_fbc"),
        external_id: formData.email,
      },
      custom_data: {
        subject: formData.subject || undefined,
        company: formData.company || undefined,
      },
    };
    await sendMetaEvent(payload);
  };

  useEffect(() => {
    scrollToContactForm();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    updateContactLeadUrl("submitted");
    setSubmitted(true);

    try {
      await sendLeadEvent();
    } finally {
      window.setTimeout(() => {
        updateContactLeadUrl();
        scrollToContactForm();
        setIsSubmitting(false);
      }, 100);
    }

    window.setTimeout(() => {
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        company: "",
        subject: "",
        message: "",
      });
      setSubmitted(false);
    }, 3000);
  };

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
            <h1>Talk to the team.</h1>
            <p className="sub">
              WhatsApp is the fastest way to reach us — most quotes go out the same working
              day. Or send the form below and we&apos;ll come back to you.
            </p>
          </div>
        </section>

        <section className="site-section">
          <div className="wrap">
            <SectionHead
              index="01"
              label="Direct lines"
              title="Reach us however suits you."
              meta={
                <>
                  MON–SAT
                  <br />
                  09:00–19:00 PKT
                </>
              }
            />

            <Reveal className="why-grid">
              {CONTACT_INFO.map(({ Icon, title, details, subtext, href }) => (
                <div className="why-cell" key={title}>
                  <Icon className="ic" />
                  <h3>{title}</h3>
                  <p>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel={href.startsWith("http") ? "noreferrer" : undefined}
                        className="text-gold border-b border-gold/40 hover:border-gold"
                        onClick={() => {
                          void sendMetaEvent({
                            event_name: "Contact",
                            user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
                            custom_data: {
                              channel: href.startsWith("mailto") ? "email" : "whatsapp",
                              placement: "contact_page_card",
                            },
                          });
                        }}
                      >
                        {details}
                      </a>
                    ) : (
                      details
                    )}
                  </p>
                  <p className="mt-1 font-mono text-[0.7rem] uppercase tracking-[0.08em]">
                    {subtext}
                  </p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="site-section dest" id={CONTACT_FORM_ID}>
          <div className="wrap">
            <SectionHead
              index="02"
              label="Send a message"
              title="Tell us what you need moved."
              meta={
                <>
                  REPLY WITHIN
                  <br />
                  24 HOURS
                </>
              }
            />

            <Reveal className="quote-wrap">
              <div className="quote-left">
                <span className="lbl">Before you write</span>
                <h2>A few details speed this up.</h2>
                <p>
                  Destination country, rough weight, and whether it&apos;s commercial or
                  personal cargo — that&apos;s usually enough for us to quote.
                </p>
                <div className="marks">
                  <div>
                    <Check /> Origin &amp; destination
                  </div>
                  <div>
                    <Check /> Approximate weight
                  </div>
                  <div>
                    <Check /> Air or sea preference
                  </div>
                </div>
              </div>

              <div className="quote-right">
                {submitted ? (
                  <div className="flex flex-col items-center justify-center text-center h-full py-10">
                    <span className="grid place-items-center w-14 h-14 bg-gold text-navy mb-5">
                      <Check className="w-7 h-7" />
                    </span>
                    <h3 className="text-2xl font-semibold mb-2">Message sent</h3>
                    <p className="text-ink-soft">
                      Thanks — we&apos;ll be in touch shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="g2">
                      <div className="fld">
                        <label htmlFor={CONTACT_FIRST_NAME_INPUT_ID}>First Name</label>
                        <input
                          id={CONTACT_FIRST_NAME_INPUT_ID}
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                          placeholder="First name"
                        />
                      </div>
                      <div className="fld">
                        <label htmlFor="contact-last-name">Last Name</label>
                        <input
                          id="contact-last-name"
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                          placeholder="Last name"
                        />
                      </div>
                    </div>

                    <div className="fld">
                      <label htmlFor="contact-email">Email</label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="you@example.com"
                      />
                    </div>

                    <div className="g2">
                      <div className="fld">
                        <label htmlFor="contact-phone">Phone</label>
                        <input
                          id="contact-phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+92 3XX XXXXXXX"
                        />
                      </div>
                      <div className="fld">
                        <label htmlFor="contact-company">Company</label>
                        <input
                          id="contact-company"
                          type="text"
                          name="company"
                          value={formData.company}
                          onChange={handleChange}
                          placeholder="Optional"
                        />
                      </div>
                    </div>

                    <div className="fld">
                      <label htmlFor="contact-subject">Subject</label>
                      <select
                        id="contact-subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select a subject</option>
                        <option value="quote">Request a Quote</option>
                        <option value="support">Customer Support</option>
                        <option value="partnership">Partnership Inquiry</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="fld">
                      <label htmlFor="contact-message">Message</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="resize-none"
                        placeholder="Tell us about your shipment…"
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary w-full justify-center"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Sending…" : "Send Message"}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="site-section">
          <div className="wrap">
            <SectionHead
              index="03"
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
            <Reveal className="border border-line-2 shadow-[6px_6px_0_var(--navy-deep)]">
              <iframe
                title="Dexter Logistics Location"
                src="https://maps.google.com/maps?q=31.5666561126709,74.36801147460938&hl=en&z=17&output=embed"
                width="100%"
                height="100%"
                className="h-96 w-full block"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </Reveal>
            <p className="mt-5 font-mono text-xs uppercase tracking-[0.1em] text-ink-soft flex items-center gap-2">
              <Clock className="ico w-4 h-4" />
              Office 64, opposite DMO Office, Workshop Road, Mughalpura, Lahore
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
