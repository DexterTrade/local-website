export const WEIGHT_UNITS = ["kg", "lb", "oz"] as const;
export type WeightUnit = (typeof WEIGHT_UNITS)[number];

export const DEFAULT_WEIGHT_UNIT: WeightUnit = "kg";

export const WEIGHT_UNIT_LABEL: Record<WeightUnit, string> = {
  kg: "kg",
  lb: "lb",
  oz: "oz",
};

/** Multipliers to kilograms. */
const TO_KG: Record<WeightUnit, number> = {
  kg: 1,
  lb: 0.45359237,
  oz: 0.0283495231,
};

export const isWeightUnit = (v: unknown): v is WeightUnit =>
  typeof v === "string" && (WEIGHT_UNITS as readonly string[]).includes(v);

/**
 * Convert a stored weight to kilograms.
 *
 * Freight is priced with `parcel_invoice.rate_per_kg`, so any weight captured
 * in lb/oz has to be converted before it is multiplied by the rate — otherwise
 * a shipment entered in pounds would be billed as though it were kilos.
 */
export const toKg = (value: number | null | undefined, unit: WeightUnit | null | undefined) => {
  if (value == null || !Number.isFinite(value)) return null;
  const u = isWeightUnit(unit) ? unit : DEFAULT_WEIGHT_UNIT;
  return value * TO_KG[u];
};

/** Display a weight with its unit, e.g. `7 kg`. Returns "—" when unset. */
export const formatWeight = (
  value: number | null | undefined,
  unit: WeightUnit | null | undefined,
) => {
  if (value == null || !Number.isFinite(value)) return "—";
  const u = isWeightUnit(unit) ? unit : DEFAULT_WEIGHT_UNIT;
  return `${Number(value).toLocaleString("en-PK", { maximumFractionDigits: 3 })} ${WEIGHT_UNIT_LABEL[u]}`;
};
