import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { toWhatsAppNumber } from "@/lib/phone";

/**
 * Sends the invoice link to a customer over the WhatsApp Business Cloud API.
 *
 * Why a template and not free text: WhatsApp only allows free-form messages
 * inside a 24-hour window opened by the *customer* messaging you first. A
 * booking confirmation is unsolicited, so it must go out as a pre-approved
 * template. Configure one in Meta Business Manager with three body variables:
 *
 *   "Hi {{1}}, your Dexter Logistics shipment {{2}} is booked.
 *    Track it and download your invoice: {{3}}"
 *
 * Required env (all server-side — never expose the token to the browser):
 *   WHATSAPP_PHONE_NUMBER_ID   the sending number's ID from Meta
 *   WHATSAPP_ACCESS_TOKEN      permanent System User token
 *   WHATSAPP_TEMPLATE_NAME     approved template name
 *   WHATSAPP_TEMPLATE_LANG     e.g. en   (optional, defaults to en)
 *   WHATSAPP_GRAPH_VERSION     e.g. v21.0 (optional)
 *
 * Without those it returns 501 and the caller carries on — booking must never
 * fail because messaging is unconfigured.
 */

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

const verifySession = async (request: NextRequest) => {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(auth.slice(7));
  if (error || !user) return null;
  return user;
};

export async function POST(request: NextRequest) {
  if (!(await verifySession(request))) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const template = process.env.WHATSAPP_TEMPLATE_NAME;
  const lang = process.env.WHATSAPP_TEMPLATE_LANG ?? "en";
  const version = process.env.WHATSAPP_GRAPH_VERSION ?? "v21.0";

  if (!phoneNumberId || !token || !template) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error:
          "WhatsApp sending is not configured. Set WHATSAPP_PHONE_NUMBER_ID, " +
          "WHATSAPP_ACCESS_TOKEN and WHATSAPP_TEMPLATE_NAME.",
      },
      { status: 501 },
    );
  }

  const body = await request.json().catch(() => ({}));
  const { to, name, trackingCode, link } = body ?? {};

  if (!to || !name || !trackingCode || !link) {
    return NextResponse.json(
      { ok: false, error: "to, name, trackingCode and link are all required" },
      { status: 400 },
    );
  }

  const { e164 } = toWhatsAppNumber(to);
  if (!e164) {
    return NextResponse.json(
      { ok: false, error: `Could not read a valid phone number from "${to}"` },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: e164,
        type: "template",
        template: {
          name: template,
          language: { code: lang },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: String(name) },
                { type: "text", text: String(trackingCode) },
                { type: "text", text: String(link) },
              ],
            },
          ],
        },
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: data?.error?.message ?? `WhatsApp API returned ${res.status}` },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, id: data?.messages?.[0]?.id ?? null });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Request failed" },
      { status: 502 },
    );
  }
}
