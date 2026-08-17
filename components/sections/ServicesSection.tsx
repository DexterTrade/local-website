import type { ComponentType, SVGProps } from "react";
import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import {
  ArrowRightLong,
  Box,
  Document,
  PlaneLarge,
  Route,
  ShieldCheck,
  Ship,
} from "@/components/site/icons";

type Service = {
  no: string;
  title: string;
  copy: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const SERVICES: Service[] = [
  {
    no: "01",
    title: "Air Freight",
    copy: "Fast, fully-tracked air cargo to major destinations — as little as 7 days door to door.",
    Icon: PlaneLarge,
  },
  {
    no: "02",
    title: "Sea Cargo",
    copy: "Cost-effective ocean freight for bulk loads — LCL and FCL, 20ft & 40ft containers.",
    Icon: Ship,
  },
  {
    no: "03",
    title: "Cargo Services",
    copy: "Secure packing, handling, and end-to-end tracking for every cargo type and value.",
    Icon: Box,
  },
  {
    no: "04",
    title: "Freight Forwarding",
    copy: "We coordinate carriers and routes so your goods travel the smartest, fastest way.",
    Icon: Route,
  },
  {
    no: "05",
    title: "Customs Clearance",
    copy: "Compliant, hassle-free clearance handled by experienced professionals on both ends.",
    Icon: Document,
  },
  {
    no: "06",
    title: "DDP Shipping",
    copy: "Delivered Duty Paid — all duties handled up front, so nothing's owed at the door.",
    Icon: ShieldCheck,
  },
];

const ServicesSection = () => (
  <section className="site-section" id="services">
    <div className="wrap">
      <SectionHead
        index="01"
        label="Capabilities"
        title="Every mode, one manifest."
        meta={
          <>
            SIX CORE
            <br />
            SERVICES
          </>
        }
      />

      {SERVICES.map(({ no, title, copy, Icon }) => (
        <Reveal key={no} className="svc-row">
          <span className="no">{no}</span>
          <div className="svc-main">
            <Icon className="ic" />
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </div>
          <span className="arw">
            <ArrowRightLong className="ico" width={18} height={18} />
          </span>
        </Reveal>
      ))}
    </div>
  </section>
);

export default ServicesSection;
