import { createClient } from "@supabase/supabase-js";
import { ArrowRight, Globe, Plane, Shield } from "@/components/site/icons";

async function getDestinationCount() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { count } = await supabase
      .from("countries")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true);
    return count ?? 0;
  } catch {
    return 0;
  }
}

const HeroSection = async () => {
  const destinations = await getDestinationCount();
  const year = new Date().getFullYear();

  return (
    <section className="hero" id="home">
      <div className="wrap">
        <div className="hero-grid">
          <div>
            <div className="coord">
              ◷ LAT 31.5666° N / LON 74.3654° E — MUGHALPURA, LAHORE, PK
            </div>
            <h1>
              Freight that
              <br />
              moves the <em>whole</em>
              <br />
              world to you.
            </h1>
            <p className="sub">
              Air, sea, and door-to-door DDP shipping from Pakistan — transparent per-kilo
              pricing, real-time tracking, and cargo handled with care end to end.
            </p>
            <div className="hero-actions">
              <a href="#contact" className="btn btn-primary">
                Get shipping price
                <ArrowRight className="ico" width={16} height={16} />
              </a>
              <a href="#services" className="btn btn-out">
                View services
              </a>
            </div>
          </div>

          <div className="hero-side">
            <div className="hd">
              <span>MANIFEST // {year}</span>
              <span className="live">
                <span className="blip" />
                LIVE
              </span>
            </div>
            <div className="row">
              <span className="k">Destinations</span>
              <span className="v">
                <Globe className="ico" />
                {destinations > 0 ? `${destinations}+` : "15+"}
              </span>
            </div>
            <div className="row">
              <span className="k">Air delivery</span>
              <span className="v">
                <Plane className="ico" />
                7-Day
              </span>
            </div>
            <div className="row">
              <span className="k">Cargo tracked</span>
              <span className="v">
                <Shield className="ico" />
                100%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
