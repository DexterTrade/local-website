import { createClient } from "@supabase/supabase-js";
import type { Country } from "@/lib/supabase";
import { codeToEmoji, getCountryCoords, getCountryName } from "@/lib/country";
import { SectionHead } from "@/components/site/section-head";
import { Reveal } from "@/components/site/reveal";
import { Info } from "@/components/site/icons";

const DestinationsSection = async () => {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  const { data } = await supabase
    .from("countries")
    .select("*, feight_type(*)")
    .eq("is_active", true)
    .order("id");

  const countries = (data ?? []) as Country[];

  return (
    <section className="site-section dest" id="destinations">
      <div className="wrap">
        <SectionHead
          index="02"
          label="Freight rates"
          title="The rate ledger."
          meta={
            <>
              PER KILO
              <br />
              ALL-IN, PKR
            </>
          }
        />

        <Reveal className="ledger">
          <div className="ledger-hd">
            <span />
            <span>Destination</span>
            <span>Coordinates</span>
            <span>Mode</span>
            <span style={{ textAlign: "right" }}>Rate</span>
          </div>

          {countries.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-ink-soft">
              Rates are being updated — message us for a current quote.
            </div>
          ) : (
            countries.map((dest) => {
              const code = dest.country_name ?? "";
              return (
                <div className="ledger-row" key={dest.id}>
                  <span className="fl">{codeToEmoji(code)}</span>
                  <span className="cty">{getCountryName(code)}</span>
                  <span className="co">{getCountryCoords(code)}</span>
                  <span className="md">{dest.feight_type?.lable ?? "—"}</span>
                  <span className="pr">
                    ₨{(dest.rates ?? 0).toLocaleString()}
                    <small> /kg</small>
                  </span>
                </div>
              );
            })
          )}
        </Reveal>

        <Reveal className="dest-foot">
          <Info className="ico" width={16} height={16} />
          Shipping elsewhere? We cover more destinations —{" "}
          <a href="#contact">request a custom rate</a>.
        </Reveal>
      </div>
    </section>
  );
};

export default DestinationsSection;
