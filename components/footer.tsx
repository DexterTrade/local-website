"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { getCookie, sendMetaEvent } from "@/lib/meta-client";
import { Mail, Phone, Pin } from "@/components/site/icons";

const YEAR = new Date().getFullYear();

export function Footer() {
  const pathname = usePathname();
  const href = (hash: string) => (pathname === "/" ? hash : `/${hash}`);

  const trackWhatsApp = (placement: string) => {
    void sendMetaEvent({
      event_name: "Contact",
      user_data: { fbp: getCookie("_fbp"), fbc: getCookie("_fbc") },
      custom_data: { channel: "whatsapp", placement },
    });
  };

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <Image
              src="/newLogo.svg"
              alt="Dexter Logistics"
              width={170}
              height={64}
              className="h-16 w-auto"
            />
            <p className="desc">
              Premier cargo, logistics, and freight-forwarding services connecting Pakistan to
              the world.
            </p>
          </div>

          <div>
            <h4>Company</h4>
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/services">Services</Link>
              </li>
              <li>
                <a href={href("#why")}>Why Dexter</a>
              </li>
              <li>
                <a href={href("#destinations")}>Rates</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Services</h4>
            <ul>
              <li>
                <a href={href("#services")}>Air Freight</a>
              </li>
              <li>
                <a href={href("#sea")}>Sea Cargo</a>
              </li>
              <li>
                <a href={href("#services")}>Freight Forwarding</a>
              </li>
              <li>
                <a href={href("#services")}>DDP Service</a>
              </li>
              <li>
                <Link href="/track">Track a Parcel</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Contact</h4>
            <ul className="contact">
              <li>
                <Phone className="ico h-4 w-4" />
                <span>
                  <a
                    href="https://wa.me/923326135002"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackWhatsApp("footer_wa_pk")}
                  >
                    +92 332 6135002
                  </a>{" "}
                  · WhatsApp
                </span>
              </li>
              <li>
                <Phone className="ico h-4 w-4" />
                <span>
                  <a
                    href="https://wa.me/447404654725"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackWhatsApp("footer_wa_uk")}
                  >
                    +44 7404 654725
                  </a>{" "}
                  · WhatsApp
                </span>
              </li>
              <li>
                <Mail className="ico h-4 w-4" />
                <a href="mailto:dextercargologistics@gmail.com">dextercargologistics@gmail.com</a>
              </li>
              <li>
                <Pin className="ico h-4 w-4" />
                <span>Office 64, opp. DMO Office, Workshop Road, Mughalpura, Lahore, PK</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="foot-bottom">
          <span>© {YEAR} DEXTER LOGISTICS — ALL RIGHTS RESERVED</span>
          <span>
            <Link href="/contact">CONTACT</Link>
            <Link href="/track">TRACK</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
