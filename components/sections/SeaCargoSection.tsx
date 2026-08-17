import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import { Container } from "@/components/site/icons";

const LANES = [
  { flag: "🇺🇸", title: "USA", copy: "Reliable routes with consistent, predictable transit times." },
  { flag: "🇬🇧", title: "UK", copy: "Secure shipping with full end-to-end coordination and clearance." },
  { flag: "🇦🇪", title: "UAE", copy: "Efficient port handling and fast delivery windows across the Gulf." },
];

const SeaCargoSection = () => (
  <section className="site-section" id="sea">
    <div className="wrap">
      <SectionHead
        index="03"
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
        {LANES.map((lane) => (
          <div className="sea-cell" key={lane.title}>
            <span className="fl">{lane.flag}</span>
            <h3>{lane.title}</h3>
            <p>{lane.copy}</p>
          </div>
        ))}
        <div className="sea-cell hl">
          <Container className="ic" />
          <h3>Containers</h3>
          <p>LCL &amp; FCL — 20ft and 40ft options for every shipment size.</p>
        </div>
      </Reveal>
    </div>
  </section>
);

export default SeaCargoSection;
