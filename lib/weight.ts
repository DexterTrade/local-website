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

export type ChargeBasis = "actual" | "dim" | null;

/**
 * Chargeable weight — freight is billed on whichever is greater, the actual
 * weight or the dimensional (volumetric) weight.
 *
 * Both are stored in the same unit (`parcel.weight_unit` applies to both), so
 * they're compared directly; convert the result with `toKg` before applying
 * `rate_per_kg`. Falls back to whichever value is present if only one is.
 */
export const chargeableWeight = (
  weight: number | null | undefined,
  dimWeight: number | null | undefined,
): { value: number | null; basis: ChargeBasis } => {
  const w = typeof weight === "number" && Number.isFinite(weight) ? weight : null;
  const d = typeof dimWeight === "number" && Number.isFinite(dimWeight) ? dimWeight : null;

  if (w == null && d == null) return { value: null, basis: null };
  if (d == null) return { value: w, basis: "actual" };
  if (w == null) return { value: d, basis: "dim" };
  return d > w ? { value: d, basis: "dim" } : { value: w, basis: "actual" };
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
