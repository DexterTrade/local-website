import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";

const REVIEWS = [
  {
    quote:
      "Dexter made sending goods to the UK hassle-free. Their DDP service saved us thousands in unexpected costs.",
    name: "Ahmed Hassan",
    role: "IMPORT / EXPORT",
    initials: "AH",
  },
  {
    quote:
      "Reliable, professional, and transparent. They handle my shipments to the USA with precision every time.",
    name: "Fatima Khan",
    role: "E-COMMERCE SELLER",
    initials: "FK",
  },
  {
    quote:
      "Best logistics partner for our international operations. Highly responsive and efficient team.",
    name: "Muhammad Ali",
    role: "MANUFACTURING",
    initials: "MA",
  },
];

const TestimonialsSection = () => (
  <section className="site-section tst" id="reviews">
    <div className="wrap">
      <SectionHead
        index="05"
        label="Field reports"
        title="Trusted across Pakistan & beyond."
        meta={
          <>
            ★★★★★
            <br />
            VERIFIED
          </>
        }
      />

      <div className="tst-grid">
        {REVIEWS.map((r, i) => (
          <Reveal className="tcard" key={r.name} delay={i * 90}>
            <div className="qm">&ldquo;</div>
            <p>{r.quote}</p>
            <div className="who">
              <span className="av">{r.initials}</span>
              <div>
                <div className="nm">{r.name}</div>
                <div className="rl">{r.role}</div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
