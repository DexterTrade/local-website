import type { ComponentType, SVGProps } from "react";
import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import { Bolt, Clock, Coin, Lock, ShieldCheck, Team } from "@/components/site/icons";

type Reason = {
  title: string;
  copy: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const REASONS: Reason[] = [
  {
    title: "DDP Service",
    copy: "All duties pre-handled — no hidden costs and no customs tension at the door.",
    Icon: ShieldCheck,
  },
  {
    title: "On-time Delivery",
    copy: "Guaranteed windows with real-time tracking and professional handling.",
    Icon: Clock,
  },
  {
    title: "Peace of Mind",
    copy: "Full insurance and secure handling for all cargo types and values.",
    Icon: Lock,
  },
  {
    title: "Fair Pricing",
    copy: "Transparent rates with no surprises — what you see is what you pay.",
    Icon: Coin,
  },
  {
    title: "Expert Team",
    copy: "Seasoned logistics professionals dedicated to your shipping success.",
    Icon: Team,
  },
  {
    title: "Fast Processing",
    copy: "Quick quotes and efficient processing from booking to delivery.",
    Icon: Bolt,
  },
];

const WhyDexterSection = () => (
  <section className="site-section" id="why">
    <div className="wrap">
      <SectionHead
        index="04"
        label="Why Dexter"
        title="Shipping without the surprises."
        meta={
          <>
            SIX
            <br />
            REASONS
          </>
        }
      />

      <Reveal className="why-grid">
        {REASONS.map(({ title, copy, Icon }) => (
          <div className="why-cell" key={title}>
            <Icon className="ic" />
            <h3>{title}</h3>
            <p>{copy}</p>
          </div>
        ))}
      </Reveal>
    </div>
  </section>
);

export default WhyDexterSection;
