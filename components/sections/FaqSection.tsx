"use client";

import { useState } from "react";
import { SectionHead } from "@/components/site/section-head";

/* Copy is the business's own wording — deliberately NOT the placeholder
   answers from the design mockup, which made insurance/refund claims that
   contradict these. */
const FAQS = [
  {
    question: "What is DDP shipping?",
    answer:
      "DDP (Delivered Duty Paid) means we handle all customs duties, taxes, and documentation for you. You pay a fixed price with no hidden charges.",
  },
  {
    question: "How can I track my shipment?",
    answer:
      "Once your shipment is booked, you'll receive a tracking number and a live tracking link via WhatsApp or email.",
  },
  {
    question: "Do you offer air and sea freight both?",
    answer:
      "Yes! We provide both air freight for fast delivery and sea freight for large-volume or cost-effective shipments.",
  },
  {
    question: "How long does it take to deliver internationally?",
    answer:
      "Delivery times depend on the destination and shipping method. Typically, air freight takes 5–7 days and sea freight 25–35 days.",
  },
  {
    question: "Will our cargo be insured?",
    answer:
      "Cargo sent internationally generally isn't insured, however if a customer insists we do provide third-party insurance policies.",
  },
  {
    question: "What if my parcel gets lost during freight forwarding?",
    answer:
      "We try our best to keep our customers' goods safe during the whole procedure. However if any mishap happens, a £70 credit note will be issued to the customer which can be claimed against future shipments.",
  },
];

const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="site-section" id="faq">
      <div className="wrap">
        <SectionHead index="08" label="Good to know" title="Questions, answered." />

        <div>
          {FAQS.map((faq, i) => {
            const open = openIndex === i;
            return (
              <div className={`faq-item ${open ? "open" : ""}`} key={faq.question}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={open}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpenIndex(open ? null : i)}
                >
                  {faq.question}
                  <span className="pl" aria-hidden>
                    +
                  </span>
                </button>
                <div
                  id={`faq-a-${i}`}
                  className="faq-a"
                  style={{ maxHeight: open ? 400 : 0 }}
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
