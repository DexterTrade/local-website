/**
 * Normalise a stored phone number into the digits-only international form
 * wa.me expects (no `+`, spaces, dashes or brackets).
 *
 * Numbers in `parcel` were typed by hand and are inconsistent — the same
 * table holds `03098283526`, `+92 302 7345558`, `07762478920` and
 * `+1(717)-343-7240`. A raw value pasted into a wa.me link fails silently
 * (WhatsApp just shows "phone number shared via url is invalid"), so this
 * reports whether it could normalise confidently rather than guessing.
 */
export type NormalisedPhone = {
  /** digits-only international number, or null if unusable */
  e164: string | null;
  /** false when the input was ambiguous and the result may be wrong */
  confident: boolean;
};

const DEFAULT_COUNTRY_CODE = "92"; // Pakistan — where senders book from

export function toWhatsAppNumber(
  raw: string | null | undefined,
  defaultCc: string = DEFAULT_COUNTRY_CODE,
): NormalisedPhone {
  if (!raw) return { e164: null, confident: false };

  const hadPlus = raw.trim().startsWith("+");
  let digits = raw.replace(/\D/g, "");

  if (!digits) return { e164: null, confident: false };

  // 00 prefix is the other way of writing +
  if (!hadPlus && digits.startsWith("00")) {
    digits = digits.slice(2);
    return { e164: plausible(digits) ? digits : null, confident: plausible(digits) };
  }

  // already international
  if (hadPlus) {
    return { e164: plausible(digits) ? digits : null, confident: plausible(digits) };
  }

  // leading 0 = national trunk prefix; swap it for the country code
  if (digits.startsWith("0")) {
    const intl = defaultCc + digits.slice(1);
    return { e164: plausible(intl) ? intl : null, confident: plausible(intl) };
  }

  // No +, no leading 0 — can't tell whether a country code is present.
  // Return it but flag it so the UI can warn instead of sending blind.
  return { e164: plausible(digits) ? digits : null, confident: false };
}

/** ITU E.164 allows 8–15 digits; anything outside that is junk data. */
const plausible = (d: string) => d.length >= 8 && d.length <= 15;

export type PhoneCheck = {
  /** canonical `+<digits>` to store, or null when it can't be trusted */
  value: string | null;
  ok: boolean;
  /** message to show the admin when `ok` is false */
  reason?: string;
};

/**
 * Validate + canonicalise a number for STORAGE as `+<digits>` (E.164).
 *
 * `assumeCc` is only passed for the sender, who books from Pakistan, so a
 * local `03…` can safely become `+92 3…`. It is deliberately NOT passed for
 * the receiver: applying a Pakistani prefix to a UK `07…` would silently
 * write a wrong number into the table.
 */
export function normaliseForStorage(
  raw: string | null | undefined,
  assumeCc?: string,
): PhoneCheck {
  const input = (raw ?? "").trim();
  if (!input) return { value: null, ok: false, reason: "Required." };

  const hadPlus = input.startsWith("+");
  let digits = input.replace(/\D/g, "");

  if (!digits) return { value: null, ok: false, reason: "No digits in this number." };

  if (!hadPlus && digits.startsWith("00")) digits = digits.slice(2);
  else if (!hadPlus && digits.startsWith("0")) {
    if (!assumeCc) {
      return {
        value: null,
        ok: false,
        reason: "Add the country code, e.g. +44 7762 478920 — a leading 0 is ambiguous.",
      };
    }
    digits = assumeCc + digits.slice(1);
  } else if (!hadPlus) {
    return {
      value: null,
      ok: false,
      reason: "Start with the country code, e.g. +92 300 1234567.",
    };
  }

  if (!plausible(digits)) {
    return {
      value: null,
      ok: false,
      reason: `That's ${digits.length} digits — a phone number should be 8–15.`,
    };
  }

  return { value: `+${digits}`, ok: true };
}

/** `https://wa.me/<number>?text=…`, or null when the number is unusable. */
export function buildWhatsAppShareUrl(
  rawNumber: string | null | undefined,
  message: string,
): string | null {
  const { e164 } = toWhatsAppNumber(rawNumber);
  if (!e164) return null;
  return `https://wa.me/${e164}?text=${encodeURIComponent(message)}`;
}
