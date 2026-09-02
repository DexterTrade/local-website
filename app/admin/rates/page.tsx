"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Copy, Check, LogOut } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  supabase,
  type ContainerSize,
  type Country,
  type FreightType,
  type Parcel,
  type ParcelHistory,
  type ParcelInvoice,
  type ParcelStatus,
  type ShipmentType,
} from "@/lib/supabase";
import {
  DEFAULT_WEIGHT_UNIT,
  WEIGHT_UNITS,
  chargeableWeight,
  isWeightUnit,
  toKg,
} from "@/lib/weight";
import {
  buildWhatsAppShareUrl,
  normaliseForStorage,
  toWhatsAppNumber,
} from "@/lib/phone";
import { getSiteUrl } from "@/lib/site";
import ReactFlagsSelect from "react-flags-select";
import ReactCountryFlag from "react-country-flag";

const EMPTY_COUNTRY = { country_name: "", rates: "", freight_type_id: "" };

const getDisplayName = (code: string) => {
  if (!code || code.length !== 2) return code ?? "";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
};

type Tab = "rates" | "orders";

const EMPTY_ORDER = {
  sender_name: "",
  sender_number: "",
  sender_address: "",
  receiver_name: "",
  receiver_number: "",
  receiver_address: "",
  shipment_type: "LCL" as ShipmentType,
  container_size: "" as ContainerSize | "",
  cbm: "",
  weight: "",
  weight_unit: DEFAULT_WEIGHT_UNIT as string,
  no_of_boxes: "",
  dim_weight: "",
  booking_location: "",
  status_id: "",
  freight_type_id: "",
  show_invoice: true,
  rate_per_kg: "",
  description_of_goods: "",
  misc_charges: "",
  total_amount: "",
};

const EMPTY_HISTORY = {
  status_id: "",
  event_time: "",
  location: "",
  note: "",
};

const toDatetimeLocal = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function IdCell({ id, copied, onCopy }: { id: string; copied: boolean; onCopy: () => void }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-xs font-medium bg-muted px-2 py-1 rounded select-all">
        {id}
      </span>
      <button
        type="button"
        title="Copy tracking ID"
        onClick={onCopy}
        className="text-foreground/40 hover:text-foreground transition-colors"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("rates");

  // Rates state
  const [countries, setCountries] = useState<Country[]>([]);
  const [search, setSearch] = useState("");
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [newCountry, setNewCountry] = useState(EMPTY_COUNTRY);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_COUNTRY);

  // Orders state
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [freightTypes, setFreightTypes] = useState<FreightType[]>([]);
  const [statuses, setStatuses] = useState<ParcelStatus[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  // serialized orderForm as it was when the form opened, for the dirty check
  const [orderFormSnapshot, setOrderFormSnapshot] = useState("");
  // invoice preview modal
  const [previewParcel, setPreviewParcel] = useState<Parcel | null>(null);
  const previewFrame = useRef<HTMLIFrameElement | null>(null);

  // Parcel history state
  const [historyParcel, setHistoryParcel] = useState<Parcel | null>(null);
  const [historyRows, setHistoryRows] = useState<ParcelHistory[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyForm, setHistoryForm] = useState(EMPTY_HISTORY);
  const [editingHistoryId, setEditingHistoryId] = useState<number | null>(null);

  // Order filters
  const [filterTrackingCode, setFilterTrackingCode] = useState("");
  const [filterName, setFilterName] = useState("");
  const [filterNumber, setFilterNumber] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterFreight, setFilterFreight] = useState("");

  // Shared
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const filteredCountries = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return countries;
    return countries.filter((c) => c.country_name?.toLowerCase().includes(query));
  }, [countries, search]);

  const filteredParcels = useMemo(() => {
    return parcels.filter((p) => {
      if (filterTrackingCode) {
        if (!p.tracking_code.toLowerCase().includes(filterTrackingCode.toLowerCase())) {
          return false;
        }
      }
      if (filterName) {
        const n = filterName.toLowerCase();
        if (
          !p.sender_name.toLowerCase().includes(n) &&
          !p.receiver_name.toLowerCase().includes(n)
        ) return false;
      }
      if (filterNumber) {
        const n = filterNumber.toLowerCase();
        if (
          !p.sender_number.toLowerCase().includes(n) &&
          !p.receiver_number.toLowerCase().includes(n)
        ) return false;
      }
      if (filterStatus && String(p.status_id) !== filterStatus) return false;
      if (filterFreight && String(p.freight_type_id) !== filterFreight) return false;
      return true;
    });
  }, [parcels, filterTrackingCode, filterName, filterNumber, filterStatus, filterFreight]);

  const hasActiveFilter =
    filterTrackingCode || filterName || filterNumber || filterStatus || filterFreight;

  const clearFilters = () => {
    setFilterTrackingCode("");
    setFilterName("");
    setFilterNumber("");
    setFilterStatus("");
    setFilterFreight("");
  };

  // ── Session bootstrap ─────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setSessionLoading(false);
      if (s) void loadCountries();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setCountries([]);
        setParcels([]);
        setFreightTypes([]);
        setStatuses([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Countries (Rates) ─────────────────────────────────────────────────────
  const loadCountries = async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data, error: err }, { data: ft, error: ftErr }] = await Promise.all([
        supabase.from("countries").select("*, feight_type(*)").order("id"),
        supabase.from("feight_type").select("*").order("sort_order"),
      ]);
      if (err) throw new Error(err.message);
      if (ftErr) throw new Error(ftErr.message);
      setCountries((data ?? []) as Country[]);
      setFreightTypes((ft ?? []) as FreightType[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load countries");
    } finally {
      setLoading(false);
    }
  };

  const updateCountryRate = (id: number, value: string) => {
    const parsed = parseFloat(value);
    setCountries((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, rates: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 } : c,
      ),
    );
  };

  const saveAllRates = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const { error: err } = await supabase.from("countries").upsert(
        countries.map(({ id, country_name, rates, is_active, freight_type_id }) => ({
          id,
          country_name,
          rates,
          is_active,
          freight_type_id,
        })),
      );
      if (err) throw new Error(err.message);
      setMessage("Rates saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save rates");
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (id: number, value: boolean) => {
    setCountries((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: value } : c)));
    const { error: err } = await supabase
      .from("countries")
      .update({ is_active: value })
      .eq("id", id);
    if (err) setError(err.message);
  };

  const deleteCountry = async (id: number) => {
    if (!window.confirm("Delete this country?")) return;
    setLoading(true);
    setError("");
    try {
      const { error: err } = await supabase.from("countries").delete().eq("id", id);
      if (err) throw new Error(err.message);
      setCountries((prev) => prev.filter((c) => c.id !== id));
      setMessage("Country deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setLoading(false);
    }
  };

  const addCountry = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data, error: err } = await supabase
        .from("countries")
        .insert({
          country_name: newCountry.country_name.trim(),
          rates: parseFloat(newCountry.rates) || 0,
          is_active: true,
          freight_type_id: Number(newCountry.freight_type_id),
        })
        .select("*, feight_type(*)")
        .single();
      if (err) throw new Error(err.message);
      setCountries((prev) => [...prev, data as Country]);
      setNewCountry(EMPTY_COUNTRY);
      setShowAddCountry(false);
      setMessage("Country added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add country");
    } finally {
      setLoading(false);
    }
  };

  const openEditCountry = (c: Country) => {
    setEditingCountry(c);
    setEditForm({
      country_name: c.country_name ?? "",
      rates: String(c.rates ?? 0),
      freight_type_id: String(c.freight_type_id ?? ""),
    });
    setShowAddCountry(false);
    setError("");
  };

  const submitEditCountry = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCountry) return;
    setLoading(true);
    setError("");
    try {
      const ftId = Number(editForm.freight_type_id);
      const { error: err } = await supabase
        .from("countries")
        .update({
          country_name: editForm.country_name,
          rates: parseFloat(editForm.rates) || 0,
          freight_type_id: ftId,
        })
        .eq("id", editingCountry.id);
      if (err) throw new Error(err.message);
      setCountries((prev) =>
        prev.map((c) =>
          c.id === editingCountry.id
            ? {
                ...c,
                country_name: editForm.country_name,
                rates: parseFloat(editForm.rates) || 0,
                freight_type_id: ftId,
                feight_type: freightTypes.find((ft) => ft.id === ftId),
              }
            : c,
        ),
      );
      setEditingCountry(null);
      setEditForm(EMPTY_COUNTRY);
      setMessage("Country updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update country");
    } finally {
      setLoading(false);
    }
  };

  // ── Auth ──────────────────────────────────────────────────────────────────
  const onLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;
      if (data.session) {
        setSession(data.session);
        await loadCountries();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setEmail("");
    setPassword("");
    setCountries([]);
    setActiveTab("rates");
    setError("");
    setMessage("");
  };

  // ── Orders (Supabase) ─────────────────────────────────────────────────────
  const loadOrdersData = async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data: ft, error: ftErr }, { data: ps, error: psErr }, { data: parcelsData, error: pErr }] =
        await Promise.all([
          supabase.from("feight_type").select("*").order("sort_order"),
          supabase.from("parcel_status").select("*").order("sort_order"),
          supabase
            .from("parcel")
            .select("*, parcel_status(*), feight_type(*)")
            .order("created_at", { ascending: false }),
        ]);
      if (ftErr) throw new Error(ftErr.message);
      if (psErr) throw new Error(psErr.message);
      if (pErr) throw new Error(pErr.message);
      setFreightTypes((ft ?? []) as FreightType[]);
      setStatuses((ps ?? []) as ParcelStatus[]);
      setParcels((parcelsData ?? []) as Parcel[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session && activeTab === "orders" && parcels.length === 0 && statuses.length === 0) {
      void loadOrdersData();
    }
  }, [session, activeTab]);

  // Esc closes the order form (with the same unsaved-changes guard)
  useEffect(() => {
    if (!showForm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeOrderForm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm, orderForm, orderFormSnapshot]);

  const openNewForm = () => {
    setEditingId(null);
    setOrderForm(EMPTY_ORDER);
    setOrderFormSnapshot(JSON.stringify(EMPTY_ORDER));
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const openEditForm = async (parcel: Parcel) => {
    setEditingId(parcel.id);
    setShowForm(true);
    setError("");
    setMessage("");

    const { data: inv } = await supabase
      .from("parcel_invoice")
      .select("*")
      .eq("parcel_id", parcel.id)
      .maybeSingle();
    const invoice = inv as ParcelInvoice | null;

    const next = {
      sender_name: parcel.sender_name,
      sender_number: parcel.sender_number,
      sender_address: parcel.sender_address ?? "",
      receiver_name: parcel.receiver_name,
      receiver_number: parcel.receiver_number,
      receiver_address: parcel.receiver_address ?? "",
      shipment_type: parcel.shipment_type ?? "LCL",
      container_size: (parcel.container_size ?? "") as ContainerSize | "",
      cbm: parcel.cbm != null ? String(parcel.cbm) : "",
      weight: parcel.weight != null ? String(parcel.weight) : "",
      weight_unit: isWeightUnit(parcel.weight_unit) ? parcel.weight_unit : DEFAULT_WEIGHT_UNIT,
      no_of_boxes: parcel.no_of_boxes != null ? String(parcel.no_of_boxes) : "",
      dim_weight: parcel.dim_weight != null ? String(parcel.dim_weight) : "",
      booking_location: parcel.booking_location ?? "",
      status_id: String(parcel.status_id),
      freight_type_id: String(parcel.freight_type_id),
      show_invoice: parcel.show_invoice ?? true,
      rate_per_kg: invoice?.rate_per_kg != null ? String(invoice.rate_per_kg) : "",
      description_of_goods: invoice?.description_of_goods ?? "",
      misc_charges: invoice?.misc_charges != null ? String(invoice.misc_charges) : "",
      total_amount: invoice?.total_amount != null ? String(invoice.total_amount) : "",
    };
    setOrderForm(next);
    setOrderFormSnapshot(JSON.stringify(next));
  };

  const submitOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      if (!senderPhone.ok || !receiverPhone.ok) {
        setError(
          !senderPhone.ok
            ? `Sender number: ${senderPhone.reason}`
            : `Receiver number: ${receiverPhone.reason}`,
        );
        setLoading(false);
        return;
      }

      if (isFCL && !orderForm.container_size) {
        setError("Container size is required for FCL shipments.");
        setLoading(false);
        return;
      }
      // Defensive: a shipment type only makes sense for the freight types
      // that support containers (sea/land) — if the selected freight type
      // doesn't, save as LCL regardless of stale form state.
      const effectiveShipmentType = allowsContainer ? orderForm.shipment_type : "LCL";

      const statusId = Number(orderForm.status_id);
      const toNum = (v: string) => (v.trim() === "" ? null : parseFloat(v));
      const payload = {
        sender_name: orderForm.sender_name.trim(),
        sender_number: senderPhone.value ?? orderForm.sender_number.trim(),
        sender_address: orderForm.sender_address.trim() || null,
        receiver_name: orderForm.receiver_name.trim(),
        receiver_number: receiverPhone.value ?? orderForm.receiver_number.trim(),
        receiver_address: orderForm.receiver_address.trim() || null,
        shipment_type: effectiveShipmentType,
        container_size: isFCL ? orderForm.container_size || null : null,
        cbm: isFCL ? toNum(orderForm.cbm) : null,
        weight: toNum(orderForm.weight),
        weight_unit: orderForm.weight_unit,
        no_of_boxes: toNum(orderForm.no_of_boxes),
        dim_weight: isFCL ? null : toNum(orderForm.dim_weight),
        booking_location: orderForm.booking_location.trim() || null,
        status_id: statusId,
        freight_type_id: Number(orderForm.freight_type_id),
        show_invoice: orderForm.show_invoice,
      };
      const invoicePayload = {
        rate_per_kg: isFCL ? null : toNum(orderForm.rate_per_kg),
        description_of_goods: orderForm.description_of_goods.trim() || null,
        misc_charges: toNum(orderForm.misc_charges),
        total_amount: toNum(orderForm.total_amount),
        updated_at: new Date().toISOString(),
      };

      let parcelId = editingId;

      if (editingId) {
        const { error: err } = await supabase
          .from("parcel")
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq("id", editingId);
        if (err) throw new Error(err.message);
        // Log the status change so it shows up in the package history
        const prev = parcels.find((p) => p.id === editingId);
        if (prev && prev.status_id !== statusId) {
          await supabase
            .from("parcel_history")
            .insert({ parcel_id: editingId, status_id: statusId });
        }
        setMessage("Order updated.");
      } else {
        const { data: created, error: err } = await supabase
          .from("parcel")
          .insert(payload)
          .select("id")
          .single();
        if (err) throw new Error(err.message);
        parcelId = created?.id ?? null;
        // First history entry: the booking itself
        if (created) {
          await supabase
            .from("parcel_history")
            .insert({ parcel_id: created.id, status_id: statusId });
        }
        setMessage("Order created.");
        // Notify the sender. Deliberately after the parcel is saved and
        // never allowed to throw — a messaging outage must not lose a booking.
        if (created) void notifySender(created.id);
      }

      if (parcelId) {
        await supabase
          .from("parcel_invoice")
          .upsert({ parcel_id: parcelId, ...invoicePayload }, { onConflict: "parcel_id" });
      }

      setShowForm(false);
      setOrderForm(EMPTY_ORDER);
      setEditingId(null);
      await loadOrdersData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save order");
    } finally {
      setLoading(false);
    }
  };

  const deleteOrder = async (id: string) => {
    if (!window.confirm("Delete this order?")) return;
    setLoading(true);
    setError("");
    try {
      const { error: err } = await supabase.from("parcel").delete().eq("id", id);
      if (err) throw new Error(err.message);
      setParcels((prev) => prev.filter((p) => p.id !== id));
      setMessage("Order deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete order");
    } finally {
      setLoading(false);
    }
  };

  // ── Parcel history ────────────────────────────────────────────────────────
  const loadHistory = async (parcelId: string): Promise<ParcelHistory[]> => {
    setHistoryLoading(true);
    try {
      const { data, error: err } = await supabase
        .from("parcel_history")
        .select("*, parcel_status(*)")
        .eq("parcel_id", parcelId)
        .order("event_time", { ascending: false });
      if (err) throw new Error(err.message);
      const rows = (data ?? []) as ParcelHistory[];
      setHistoryRows(rows);
      return rows;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
      return [];
    } finally {
      setHistoryLoading(false);
    }
  };

  // The parcel's current status always mirrors its newest history entry
  const syncStatusFromHistory = async (parcelId: string, rows: ParcelHistory[]) => {
    const newest = rows[0];
    if (!newest) return;
    const current = parcels.find((p) => p.id === parcelId);
    if (current && current.status_id === newest.status_id) return;
    await supabase
      .from("parcel")
      .update({ status_id: newest.status_id, updated_at: new Date().toISOString() })
      .eq("id", parcelId);
    setParcels((prev) =>
      prev.map((p) =>
        p.id === parcelId
          ? {
              ...p,
              status_id: newest.status_id,
              parcel_status: statuses.find((s) => s.id === newest.status_id),
            }
          : p,
      ),
    );
    setHistoryParcel((prev) =>
      prev && prev.id === parcelId ? { ...prev, status_id: newest.status_id } : prev,
    );
  };

  const resetHistoryForm = (p: Parcel | null) => {
    setEditingHistoryId(null);
    setHistoryForm({
      ...EMPTY_HISTORY,
      status_id: p ? String(p.status_id) : "",
      event_time: toDatetimeLocal(new Date()),
    });
  };

  const openHistory = (p: Parcel) => {
    setHistoryParcel(p);
    setHistoryRows([]);
    resetHistoryForm(p);
    setShowForm(false);
    setEditingId(null);
    setError("");
    setMessage("");
    void loadHistory(p.id);
  };

  const openEditHistory = (h: ParcelHistory) => {
    setEditingHistoryId(h.id);
    setHistoryForm({
      status_id: String(h.status_id),
      event_time: toDatetimeLocal(new Date(h.event_time)),
      location: h.location ?? "",
      note: h.note ?? "",
    });
    setError("");
  };

  const submitHistory = async (e: FormEvent) => {
    e.preventDefault();
    if (!historyParcel) return;
    if (!historyForm.status_id || !historyForm.event_time) return;
    setHistoryLoading(true);
    setError("");
    try {
      const entry = {
        status_id: Number(historyForm.status_id),
        event_time: new Date(historyForm.event_time).toISOString(),
        location: historyForm.location.trim() || null,
        note: historyForm.note.trim() || null,
      };
      if (editingHistoryId) {
        const { error: err } = await supabase
          .from("parcel_history")
          .update(entry)
          .eq("id", editingHistoryId);
        if (err) throw new Error(err.message);
        setMessage("History entry updated.");
      } else {
        const { error: err } = await supabase
          .from("parcel_history")
          .insert({ parcel_id: historyParcel.id, ...entry });
        if (err) throw new Error(err.message);
        setMessage("History entry added.");
      }
      resetHistoryForm(historyParcel);
      const rows = await loadHistory(historyParcel.id);
      await syncStatusFromHistory(historyParcel.id, rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save history entry");
    } finally {
      setHistoryLoading(false);
    }
  };

  const deleteHistory = async (id: number) => {
    if (!historyParcel) return;
    if (!window.confirm("Delete this history entry?")) return;
    setHistoryLoading(true);
    try {
      const { error: err } = await supabase.from("parcel_history").delete().eq("id", id);
      if (err) throw new Error(err.message);
      if (editingHistoryId === id) resetHistoryForm(historyParcel);
      const rows = await loadHistory(historyParcel.id);
      await syncStatusFromHistory(historyParcel.id, rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete history entry");
    } finally {
      setHistoryLoading(false);
    }
  };

  // Containers (LCL/FCL) are a sea/land-freight concept — air freight always
  // follows the plain LCL form, so the shipment-type choice only shows once
  // a freight type that supports it is selected.
  const selectedFreightType = freightTypes.find(
    (ft) => String(ft.id) === orderForm.freight_type_id,
  );
  const allowsContainer =
    selectedFreightType?.code === "by_sea" || selectedFreightType?.code === "by_land";

  // ── Live invoice math ─────────────────────────────────────────────────────
  // Advisory only: total_amount stays a manual entry, but the admin shouldn't
  // have to do the arithmetic in their head to know what it should be.
  // FCL is billed as a flat container rate, not per kg, so none of this
  // rate × weight math applies — it's LCL-only.
  const isFCL = allowsContainer && orderForm.shipment_type === "FCL";
  const money = (n: number) =>
    `₨${n.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;

  const parsedWeight = parseFloat(orderForm.weight);
  const weightIsNumeric = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const parsedRate = parseFloat(orderForm.rate_per_kg);
  const parsedMisc = parseFloat(orderForm.misc_charges);

  // Freight bills on the GREATER of actual vs dimensional weight, converted
  // to kg because the rate is per kilo.
  const weightUnit = isWeightUnit(orderForm.weight_unit)
    ? orderForm.weight_unit
    : DEFAULT_WEIGHT_UNIT;
  const parsedDim = parseFloat(orderForm.dim_weight);
  const chargeable = chargeableWeight(
    weightIsNumeric ? parsedWeight : null,
    Number.isFinite(parsedDim) ? parsedDim : null,
  );
  const billableKg = toKg(chargeable.value, weightUnit);

  const freightAmount =
    !isFCL && billableKg != null && Number.isFinite(parsedRate) ? billableKg * parsedRate : null;
  const suggestedTotal =
    freightAmount != null
      ? freightAmount + (Number.isFinite(parsedMisc) ? parsedMisc : 0)
      : null;
  const enteredTotal = parseFloat(orderForm.total_amount);
  const totalDiffers =
    suggestedTotal != null &&
    Number.isFinite(enteredTotal) &&
    Math.abs(enteredTotal - suggestedTotal) > 0.01;

  // ── Order form open/close with an unsaved-changes guard ───────────────────
  // ── Phone validation ─────────────────────────────────────────────────────
  // Sender books from Pakistan, so a local 03… can be assumed as +92.
  // Receiver is international, so it must carry its own country code.
  const senderPhone = normaliseForStorage(orderForm.sender_number, "92");
  const receiverPhone = normaliseForStorage(orderForm.receiver_number);

  const phoneHint = (check: ReturnType<typeof normaliseForStorage>, raw: string) => {
    if (!raw.trim()) return "Stored in international format, e.g. +92 300 1234567.";
    if (check.ok) {
      return (
        <span className="text-emerald-500">Will be saved as {check.value}</span>
      );
    }
    return <span className="text-destructive">{check.reason}</span>;
  };

  // rewrite the field to canonical form once the admin leaves it
  const normaliseOnBlur = (key: "sender_number" | "receiver_number", cc?: string) => () => {
    const check = normaliseForStorage(orderForm[key], cc);
    if (check.ok && check.value && check.value !== orderForm[key]) {
      setOrderForm((f) => ({ ...f, [key]: check.value as string }));
    }
  };

  /**
   * Fire the WhatsApp Business API notification for a freshly created parcel.
   * Silent when the integration isn't configured (501) so the admin isn't
   * nagged about a feature they haven't set up.
   */
  const notifySender = async (parcelId: string) => {
    try {
      const { data: p } = await supabase
        .from("parcel")
        .select("tracking_code, sender_name, sender_number")
        .eq("id", parcelId)
        .maybeSingle();
      if (!p) return;

      const { data: { session: s } } = await supabase.auth.getSession();
      if (!s) return;

      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${s.access_token}`,
        },
        body: JSON.stringify({
          to: p.sender_number,
          name: p.sender_name,
          trackingCode: p.tracking_code,
          link: `${getSiteUrl()}/track/${p.tracking_code}`,
        }),
      });

      if (res.status === 501) return; // not configured — stay quiet
      const out = await res.json().catch(() => ({}));
      setMessage(
        out?.ok
          ? `Order created. Invoice link sent to ${p.sender_name} on WhatsApp.`
          : `Order created, but the WhatsApp message failed: ${out?.error ?? "unknown error"}. Use the Share button to send it manually.`,
      );
    } catch {
      // network/unexpected — the order is already saved, Share remains available
    }
  };

  // ── Share the invoice link with the sender on WhatsApp ───────────────────
  // Click-to-chat: opens WhatsApp with the message pre-filled for the admin
  // to send. Sending automatically would need the WhatsApp Business API.
  const shareInvoiceUrl = (p: Parcel) => {
    const link = `${getSiteUrl()}/track/${p.tracking_code}`;
    const message =
      `Hello ${p.sender_name},\n\n` +
      `Your shipment with Dexter Logistics has been booked.\n\n` +
      `Tracking / Invoice #: ${p.tracking_code}\n` +
      `Status: ${p.parcel_status?.lable ?? "—"}\n\n` +
      `Track your parcel and download your invoice here:\n${link}`;
    return buildWhatsAppShareUrl(p.sender_number, message);
  };

  const closeOrderForm = () => {
    const dirty = JSON.stringify(orderForm) !== orderFormSnapshot;
    if (dirty && !window.confirm("Discard unsaved changes to this order?")) return;
    setShowForm(false);
    setEditingId(null);
    setOrderForm(EMPTY_ORDER);
  };

  // `span` sets the grid width of the whole field (the wrapper is the grid
  // child — putting col-span on the <input> itself does nothing).
  const field = (
    label: string,
    children: ReactNode,
    hint?: ReactNode,
    span = "md:col-span-1",
  ) => (
    <div className={span}>
      <label className="block text-sm font-medium mb-1">{label}</label>
      {children}
      {hint ? <div className="mt-1 text-xs text-foreground/60">{hint}</div> : null}
    </div>
  );

  // Group heading inside the order form, so 16 fields read as 4 short steps.
  const formSection = (step: string, title: string, subtitle?: string) => (
    <div className="md:col-span-4 flex items-baseline gap-3 pt-4 mt-2 border-t border-border first:mt-0 first:pt-0 first:border-0">
      <span className="text-xs font-mono font-semibold text-primary">{step}</span>
      <h3 className="text-sm font-semibold">{title}</h3>
      {subtitle ? (
        <span className="text-xs text-foreground/50">{subtitle}</span>
      ) : null}
    </div>
  );

  const controlBase = "h-10 rounded-md border border-input bg-background px-3 text-sm";
  const inputCls = `w-full ${controlBase}`;
  const selectCls = `w-full ${controlBase}`;
  // For controls sitting inside a flex row: no `w-full` (it fights the
  // sibling's fixed width, and which one wins depends on Tailwind's emit
  // order, not the class order here). `min-w-0` lets it shrink properly.
  const inputFlexCls = `flex-1 min-w-0 ${controlBase}`;
  const selectFixedCls = `w-[5.5rem] shrink-0 ${controlBase}`;

  // ── Render ────────────────────────────────────────────────────────────────
  if (sessionLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <p className="text-foreground/60">Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* wide + slim gutters so the orders grid fits without a horizontal
          scroller; the order form is capped separately below */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl md:text-4xl font-bold">Admin Panel</h1>

        {!session ? (
          <form
            onSubmit={onLogin}
            className="mt-8 max-w-md space-y-4 border border-border rounded-2xl p-6 bg-card"
          >
            <p className="text-foreground/70 text-sm">Enter your credentials to continue.</p>
            {field(
              "Email",
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                required
                autoComplete="email"
              />,
            )}
            {field(
              "Password",
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                required
                autoComplete="current-password"
              />,
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-md bg-primary text-primary-foreground font-medium disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Login"}
            </button>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </form>
        ) : (
          <div className="mt-6">
            {/* Tab nav + logout */}
            <div className="flex items-center justify-between border-b border-border mb-6">
              <div className="flex gap-1">
                {(["rates", "orders"] as Tab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setError("");
                      setMessage("");
                      setShowForm(false);
                    }}
                    className={`px-5 py-2.5 text-sm font-medium rounded-t-md transition-colors capitalize ${
                      activeTab === tab
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/60 hover:text-foreground"
                    }`}
                  >
                    {tab === "rates" ? "Country Rates" : "Orders"}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-1.5 text-sm text-foreground/60 hover:text-destructive transition-colors pb-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>

            {/* Feedback */}
            {message ? <p className="mb-4 text-sm text-emerald-600">{message}</p> : null}
            {error ? <p className="mb-4 text-sm text-destructive">{error}</p> : null}

            {/* ── Rates Tab ── */}
            {activeTab === "rates" && (
              <div>
                {/* Toolbar */}
                <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-4">
                  <input
                    type="text"
                    placeholder="Search country…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full md:max-w-sm h-10 rounded-md border border-input bg-background px-3 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddCountry((v) => !v);
                        setEditingCountry(null);
                        setError("");
                      }}
                      className="h-10 px-4 rounded-md border border-border text-sm font-medium hover:bg-muted"
                    >
                      {showAddCountry ? "Cancel" : "+ Add Country"}
                    </button>
                    <button
                      type="button"
                      onClick={saveAllRates}
                      disabled={loading}
                      className="h-10 px-6 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
                    >
                      {loading ? "Saving…" : "Save All Rates"}
                    </button>
                  </div>
                </div>

                {/* Add country form */}
                {showAddCountry && (
                  <form
                    onSubmit={addCountry}
                    className="grid grid-cols-1 md:grid-cols-[1fr_180px_160px_auto] gap-3 mb-4 p-4 border border-border rounded-xl bg-card"
                  >
                    <ReactFlagsSelect
                      selected={newCountry.country_name}
                      onSelect={(code) => setNewCountry((n) => ({ ...n, country_name: code }))}
                      searchable
                      searchPlaceholder="Search country…"
                      placeholder="Select country"
                      className="[&_button]:h-9 [&_button]:rounded-md [&_button]:border [&_button]:border-input [&_button]:bg-background [&_button]:text-sm"
                    />
                    <select
                      value={newCountry.freight_type_id}
                      onChange={(e) => setNewCountry((n) => ({ ...n, freight_type_id: e.target.value }))}
                      className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      required
                    >
                      <option value="">Freight type</option>
                      {freightTypes.map((ft) => (
                        <option key={ft.id} value={ft.id}>{ft.lable}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Rate / kg (₨)"
                      min="0"
                      step="0.01"
                      value={newCountry.rates}
                      onChange={(e) => setNewCountry((n) => ({ ...n, rates: e.target.value }))}
                      className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      required
                    />
                    <button
                      type="submit"
                      disabled={loading || !newCountry.country_name || !newCountry.freight_type_id}
                      className="h-9 px-5 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
                    >
                      Add
                    </button>
                  </form>
                )}

                {/* Edit country form */}
                {editingCountry && !showAddCountry && (
                  <form
                    onSubmit={submitEditCountry}
                    className="grid grid-cols-1 md:grid-cols-[1fr_180px_160px_auto_auto] gap-3 mb-4 p-4 border border-primary/30 rounded-xl bg-card"
                  >
                    <ReactFlagsSelect
                      selected={editForm.country_name}
                      onSelect={(code) => setEditForm((f) => ({ ...f, country_name: code }))}
                      searchable
                      searchPlaceholder="Search country…"
                      placeholder="Select country"
                      className="[&_button]:h-9 [&_button]:rounded-md [&_button]:border [&_button]:border-input [&_button]:bg-background [&_button]:text-sm"
                    />
                    <select
                      value={editForm.freight_type_id}
                      onChange={(e) => setEditForm((f) => ({ ...f, freight_type_id: e.target.value }))}
                      className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      required
                    >
                      <option value="">Freight type</option>
                      {freightTypes.map((ft) => (
                        <option key={ft.id} value={ft.id}>{ft.lable}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Rate / kg (₨)"
                      min="0"
                      step="0.01"
                      value={editForm.rates}
                      onChange={(e) => setEditForm((f) => ({ ...f, rates: e.target.value }))}
                      className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      required
                    />
                    <button
                      type="submit"
                      disabled={loading || !editForm.country_name || !editForm.freight_type_id}
                      className="h-9 px-5 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
                    >
                      {loading ? "Saving…" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setEditingCountry(null); setEditForm(EMPTY_COUNTRY); }}
                      className="h-9 px-4 rounded-md border border-border text-sm hover:bg-muted"
                    >
                      Cancel
                    </button>
                  </form>
                )}

                {/* Table */}
                <div className="rounded-2xl border border-border overflow-hidden">
                  <div className="max-h-[65vh] overflow-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          <th className="text-left px-4 py-3">Country</th>
                          <th className="text-left px-4 py-3">Freight Type</th>
                          <th className="text-left px-4 py-3">Rate / kg (₨)</th>
                          <th className="text-left px-4 py-3">Active</th>
                          <th className="px-4 py-3" />
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCountries.map((c) => (
                          <tr
                            key={c.id}
                            className={`border-t border-border transition-colors ${
                              editingCountry?.id === c.id ? "bg-primary/5" : ""
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 font-medium">
                                {c.country_name && c.country_name.length === 2 ? (
                                  <ReactCountryFlag
                                    countryCode={c.country_name}
                                    svg
                                    style={{ width: "1.4em", height: "1.4em", borderRadius: "3px" }}
                                  />
                                ) : (
                                  <span className="text-base">🌍</span>
                                )}
                                {getDisplayName(c.country_name ?? "")}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground/70">
                              {c.feight_type?.lable ?? "—"}
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={c.rates ?? 0}
                                onChange={(e) => updateCountryRate(c.id, e.target.value)}
                                className="w-36 h-9 rounded-md border border-input bg-background px-2 text-sm"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => void toggleActive(c.id, !c.is_active)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                                  c.is_active ? "bg-primary" : "bg-muted-foreground/30"
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    c.is_active ? "translate-x-6" : "translate-x-1"
                                  }`}
                                />
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditCountry(c)}
                                  className="text-xs px-3 py-1 rounded-md border border-border hover:bg-muted"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteCountry(c.id)}
                                  className="text-xs px-3 py-1 rounded-md border border-destructive/40 text-destructive hover:bg-destructive/10"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredCountries.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-foreground/50 text-sm">
                              {countries.length === 0 ? "No countries yet." : "No matches."}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ── Orders Tab ── */}
            {activeTab === "orders" && (
              <div>
                {/* Package history dialog */}
                <Dialog
                  open={!!historyParcel}
                  onOpenChange={(open) => {
                    if (!open) setHistoryParcel(null);
                  }}
                >
                  <DialogContent className="sm:max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Package History</DialogTitle>
                      <DialogDescription className="font-mono text-xs break-all">
                        {historyParcel?.tracking_code} · {historyParcel?.sender_name} →{" "}
                        {historyParcel?.receiver_name}
                      </DialogDescription>
                    </DialogHeader>

                    <form
                      onSubmit={submitHistory}
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 p-4 border rounded-xl bg-card ${
                        editingHistoryId ? "border-primary/40" : "border-border"
                      }`}
                    >
                      <p className="sm:col-span-2 text-xs font-medium text-foreground/60 uppercase tracking-wide">
                        {editingHistoryId ? "Edit entry" : "Add entry"}
                      </p>
                      {field(
                        "Status *",
                        <select
                          value={historyForm.status_id}
                          onChange={(e) =>
                            setHistoryForm((f) => ({ ...f, status_id: e.target.value }))
                          }
                          className={selectCls}
                          required
                        >
                          <option value="">Select status</option>
                          {statuses.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.lable}
                            </option>
                          ))}
                        </select>,
                      )}
                      {field(
                        "Date & Time *",
                        <input
                          type="datetime-local"
                          value={historyForm.event_time}
                          onChange={(e) =>
                            setHistoryForm((f) => ({ ...f, event_time: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                      )}
                      {field(
                        "Location",
                        <input
                          type="text"
                          placeholder="e.g. Karachi Port"
                          value={historyForm.location}
                          onChange={(e) =>
                            setHistoryForm((f) => ({ ...f, location: e.target.value }))
                          }
                          className={inputCls}
                        />,
                      )}
                      {field(
                        "Note",
                        <input
                          type="text"
                          placeholder="Optional"
                          value={historyForm.note}
                          onChange={(e) =>
                            setHistoryForm((f) => ({ ...f, note: e.target.value }))
                          }
                          className={inputCls}
                        />,
                      )}
                      <div className="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                        {editingHistoryId && (
                          <button
                            type="button"
                            onClick={() => resetHistoryForm(historyParcel)}
                            className="h-9 px-4 rounded-md border border-border text-sm hover:bg-muted"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={historyLoading}
                          className="h-9 px-5 rounded-md bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
                        >
                          {editingHistoryId ? "Save Entry" : "+ Add Entry"}
                        </button>
                      </div>
                    </form>

                    {historyLoading && historyRows.length === 0 ? (
                      <p className="text-sm text-foreground/60 py-6 text-center">
                        Loading history…
                      </p>
                    ) : historyRows.length === 0 ? (
                      <p className="text-sm text-foreground/60 py-6 text-center">
                        No history entries yet.
                      </p>
                    ) : (
                      <div className="rounded-xl border border-border overflow-hidden">
                        <div className="overflow-auto max-h-[50vh]">
                          <table className="w-full text-sm">
                            <thead className="bg-muted sticky top-0">
                              <tr>
                                <th className="text-left px-4 py-3 whitespace-nowrap">Date &amp; Time</th>
                                <th className="text-left px-4 py-3 whitespace-nowrap">Status</th>
                                <th className="text-left px-4 py-3 whitespace-nowrap">Location</th>
                                <th className="text-left px-4 py-3">Note</th>
                                <th className="px-4 py-3" />
                              </tr>
                            </thead>
                            <tbody>
                              {historyRows.map((h) => (
                                <tr
                                  key={h.id}
                                  className={`border-t border-border hover:bg-muted/30 ${
                                    editingHistoryId === h.id ? "bg-primary/5" : ""
                                  }`}
                                >
                                  <td className="px-4 py-3 whitespace-nowrap text-foreground/70">
                                    {new Date(h.event_time).toLocaleString("en-PK", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span className="inline-block rounded-full bg-primary/10 text-primary text-xs px-2 py-0.5">
                                      {h.parcel_status?.lable ?? h.status_id}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    {h.location ?? "—"}
                                  </td>
                                  <td className="px-4 py-3 text-foreground/70">
                                    {h.note ?? "—"}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex gap-2 justify-end">
                                      <button
                                        type="button"
                                        onClick={() => openEditHistory(h)}
                                        className="text-xs px-3 py-1 rounded-md border border-border hover:bg-muted"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void deleteHistory(h.id)}
                                        className="text-xs px-3 py-1 rounded-md border border-destructive/40 text-destructive hover:bg-destructive/10"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>

                {/* Invoice preview — iframes the real customer page rather
                    than re-rendering the invoice, so the two can never drift.
                    ?preview=1 strips the nav/footer/status column. */}
                <Dialog
                  open={!!previewParcel}
                  onOpenChange={(open) => {
                    if (!open) setPreviewParcel(null);
                  }}
                >
                  <DialogContent className="sm:max-w-4xl">
                    <DialogHeader>
                      <DialogTitle>Invoice Preview</DialogTitle>
                      <DialogDescription className="font-mono text-xs">
                        {previewParcel?.tracking_code} · {previewParcel?.sender_name} →{" "}
                        {previewParcel?.receiver_name}
                      </DialogDescription>
                    </DialogHeader>

                    {previewParcel && (
                      <>
                        {/* only the iframe scrolls — an overflow wrapper here
                            would produce a second scrollbar beside it */}
                        <div className="border border-border bg-white overflow-hidden">
                          <iframe
                            ref={previewFrame}
                            key={previewParcel.id}
                            src={`/track/${previewParcel.tracking_code}?preview=1`}
                            title={`Invoice ${previewParcel.tracking_code}`}
                            className="w-full h-[70vh] block"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <a
                            href={`/track/${previewParcel.tracking_code}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-foreground/60 hover:text-foreground underline"
                          >
                            Open the full customer page ↗
                          </a>
                          <div className="flex items-center gap-2">
                            {(() => {
                              const url = shareInvoiceUrl(previewParcel);
                              if (!url) return null;
                              return (
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="h-10 px-5 inline-flex items-center border border-emerald-500/50 text-emerald-500 text-sm font-medium hover:bg-emerald-500/10"
                                >
                                  Share on WhatsApp
                                </a>
                              );
                            })()}
                            <button
                              type="button"
                              onClick={() => previewFrame.current?.contentWindow?.print()}
                              className="h-10 px-6 bg-primary text-primary-foreground text-sm font-medium"
                            >
                              Download / Print
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </DialogContent>
                </Dialog>

                {/* New order form */}
                {showForm ? (
                  <div className="border border-border p-6 bg-card mb-6">
                    <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
                      <div>
                        <h2 className="text-lg font-semibold">
                          {editingId ? "Edit Order" : "New Order"}
                        </h2>
                        <p className="text-xs text-foreground/60 mt-0.5">
                          {editingId ? (
                            <>
                              Tracking ID{" "}
                              <span className="font-mono text-primary">
                                {parcels.find((p) => p.id === editingId)?.tracking_code ?? "—"}
                              </span>{" "}
                              · all fields required
                            </>
                          ) : (
                            "All fields are required. A tracking ID is generated automatically on save."
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {editingId && (
                          <button
                            type="button"
                            onClick={() => {
                              const p = parcels.find((x) => x.id === editingId);
                              if (p) setPreviewParcel(p);
                            }}
                            title="Preview the customer's invoice"
                            className="text-xs px-3 py-1.5 rounded-md border border-primary/40 text-primary hover:bg-primary/10"
                          >
                            Preview invoice
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={closeOrderForm}
                          className="text-sm text-foreground/60 hover:text-foreground"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    {/* 4-column grid: name ¼ · number ¼ · address 2/4 */}
                    <form
                      onSubmit={submitOrder}
                      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4"
                    >
                      {formSection("01", "Sender", "who is shipping")}
                      {field(
                        "Sender Name *",
                        <input
                          type="text"
                          placeholder="e.g. Ali Khan"
                          value={orderForm.sender_name}
                          onChange={(e) => setOrderForm((f) => ({ ...f, sender_name: e.target.value }))}
                          className={inputCls}
                          autoFocus
                          required
                        />,
                      )}
                      {field(
                        "Sender Number *",
                        <input
                          type="tel"
                          inputMode="tel"
                          placeholder="e.g. 0300 1234567 or +92 300 1234567"
                          value={orderForm.sender_number}
                          onChange={(e) => setOrderForm((f) => ({ ...f, sender_number: e.target.value }))}
                          onBlur={normaliseOnBlur("sender_number", "92")}
                          className={inputCls}
                          required
                        />,
                        phoneHint(senderPhone, orderForm.sender_number),
                      )}
                      {field(
                        "Sender Address *",
                        <input
                          type="text"
                          placeholder="e.g. House 12, Street 5, Model Town, Lahore"
                          value={orderForm.sender_address}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, sender_address: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                        undefined,
                        "md:col-span-2",
                      )}
                      {formSection("02", "Receiver", "where it's going")}
                      {field(
                        "Receiver Name *",
                        <input
                          type="text"
                          placeholder="e.g. John Smith"
                          value={orderForm.receiver_name}
                          onChange={(e) => setOrderForm((f) => ({ ...f, receiver_name: e.target.value }))}
                          className={inputCls}
                          required
                        />,
                      )}
                      {field(
                        "Receiver Number *",
                        <input
                          type="tel"
                          inputMode="tel"
                          placeholder="e.g. +44 7911 123456"
                          value={orderForm.receiver_number}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, receiver_number: e.target.value }))
                          }
                          onBlur={normaliseOnBlur("receiver_number")}
                          className={inputCls}
                          required
                        />,
                        phoneHint(receiverPhone, orderForm.receiver_number),
                      )}
                      {field(
                        "Receiver Address *",
                        <input
                          type="text"
                          placeholder="e.g. 221B Baker Street, London"
                          value={orderForm.receiver_address}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, receiver_address: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                        undefined,
                        "md:col-span-2",
                      )}
                      {formSection("03", "Shipment", "what's being moved")}
                      {field(
                        "Freight Type *",
                        <select
                          value={orderForm.freight_type_id}
                          onChange={(e) => {
                            const id = e.target.value;
                            const ft = freightTypes.find((f) => String(f.id) === id);
                            const stillAllowsContainer =
                              ft?.code === "by_sea" || ft?.code === "by_land";
                            setOrderForm((f) => ({
                              ...f,
                              freight_type_id: id,
                              ...(!stillAllowsContainer
                                ? {
                                    shipment_type: "LCL" as ShipmentType,
                                    container_size: "" as ContainerSize | "",
                                    cbm: "",
                                  }
                                : {}),
                            }));
                          }}
                          className={selectCls}
                          required
                        >
                          <option value="">Select freight type</option>
                          {freightTypes.map((ft) => (
                            <option key={ft.id} value={ft.id}>
                              {ft.lable}
                            </option>
                          ))}
                        </select>,
                        !selectedFreightType
                          ? "Sea and land freight can be booked as FCL; air always follows the standard form."
                          : undefined,
                      )}
                      {allowsContainer &&
                        field(
                          "Shipment Type *",
                          <div className="flex h-10 items-center gap-5 text-sm">
                            {(["LCL", "FCL"] as ShipmentType[]).map((t) => (
                              <label key={t} className="flex items-center gap-1.5">
                                <input
                                  type="radio"
                                  name="shipment_type"
                                  value={t}
                                  checked={orderForm.shipment_type === t}
                                  onChange={() =>
                                    setOrderForm((f) => ({ ...f, shipment_type: t }))
                                  }
                                  className="h-4 w-4"
                                />
                                {t}
                              </label>
                            ))}
                          </div>,
                          isFCL
                            ? "Full Container Load — billed as a flat container rate."
                            : "Less than Container Load — billed per kg.",
                          "md:col-span-4",
                        )}
                      {isFCL &&
                        field(
                          "Container Size *",
                          <select
                            value={orderForm.container_size}
                            onChange={(e) =>
                              setOrderForm((f) => ({
                                ...f,
                                container_size: e.target.value as ContainerSize | "",
                              }))
                            }
                            className={selectCls}
                            required
                          >
                            <option value="">Select container size</option>
                            <option value="20ft">20 ft</option>
                            <option value="40ft">40 ft</option>
                          </select>,
                        )}
                      {field(
                        isFCL ? "Weight (optional)" : "Weight *",
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="0"
                            step="0.001"
                            inputMode="decimal"
                            placeholder="e.g. 5"
                            value={orderForm.weight}
                            onChange={(e) =>
                              setOrderForm((f) => ({ ...f, weight: e.target.value }))
                            }
                            className={inputFlexCls}
                            required={!isFCL}
                          />
                          <select
                            value={orderForm.weight_unit}
                            onChange={(e) =>
                              setOrderForm((f) => ({ ...f, weight_unit: e.target.value }))
                            }
                            className={selectFixedCls}
                            aria-label="Weight unit"
                          >
                            {WEIGHT_UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>,
                        isFCL
                          ? "Optional for FCL — the container is billed flat, not by weight."
                          : weightUnit !== "kg" && billableKg != null ? (
                              <span className="text-amber-500">
                                Billed as {billableKg.toFixed(3)} kg (rate is per kg).
                              </span>
                            ) : (
                              "Unit applies to DIM weight too. Rates are quoted per kg."
                            ),
                      )}
                      {isFCL
                        ? field(
                            "CBM (optional)",
                            <input
                              type="number"
                              min="0"
                              step="0.001"
                              inputMode="decimal"
                              placeholder="e.g. 28"
                              value={orderForm.cbm}
                              onChange={(e) =>
                                setOrderForm((f) => ({ ...f, cbm: e.target.value }))
                              }
                              className={inputCls}
                            />,
                            "Cubic meters — the container's volume, if known.",
                          )
                        : field(
                            `DIM Weight (Total, ${weightUnit}) *`,
                            <input
                              type="number"
                              min="0"
                              step="0.001"
                              inputMode="decimal"
                              placeholder="e.g. 4.5"
                              value={orderForm.dim_weight}
                              onChange={(e) =>
                                setOrderForm((f) => ({ ...f, dim_weight: e.target.value }))
                              }
                              className={inputCls}
                              required
                            />,
                          )}
                      {field(
                        isFCL ? "No of Packages (optional)" : "No of Packages *",
                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="e.g. 3"
                          value={orderForm.no_of_boxes}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, no_of_boxes: e.target.value }))
                          }
                          className={inputCls}
                          required={!isFCL}
                        />,
                      )}
                      {field(
                        "Booking Location *",
                        <input
                          type="text"
                          placeholder="e.g. Lahore, Pakistan"
                          value={orderForm.booking_location}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, booking_location: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                      )}
                      {field(
                        "Status *",
                        <select
                          value={orderForm.status_id}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, status_id: e.target.value }))
                          }
                          className={selectCls}
                          required
                        >
                          <option value="">Select status</option>
                          {statuses.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.lable}
                            </option>
                          ))}
                        </select>,
                      )}
                      {formSection("04", "Invoice", "what the customer pays")}
                      {field(
                        "Customer view",
                        <label className="flex h-10 items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={orderForm.show_invoice ?? true}
                            onChange={(e) =>
                              setOrderForm((f) => ({ ...f, show_invoice: e.target.checked }))
                            }
                            className="h-4 w-4 rounded border-input"
                          />
                          Show invoice to customer
                        </label>,
                        orderForm.show_invoice
                          ? "The /track page shows tracking + the invoice document."
                          : "The /track page shows tracking only — no invoice document.",
                        "md:col-span-4",
                      )}
                      {!isFCL &&
                        field(
                          "Rate per kg (₨) *",
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            placeholder="e.g. 500"
                            value={orderForm.rate_per_kg}
                            onChange={(e) =>
                              setOrderForm((f) => ({ ...f, rate_per_kg: e.target.value }))
                            }
                            className={inputCls}
                            required
                          />,
                          freightAmount != null && billableKg != null ? (
                            <>
                              Freight: {billableKg.toFixed(3)} kg × {money(parsedRate)} ={" "}
                              <strong>{money(freightAmount)}</strong>
                              <span className="block text-foreground/50">
                                Billed on the greater of actual vs DIM —{" "}
                                {chargeable.basis === "dim" ? "dimensional" : "actual"} (
                                {chargeable.value} {weightUnit})
                              </span>
                            </>
                          ) : (
                            "Enter a weight above to see the freight subtotal."
                          ),
                        )}
                      {field(
                        "Customs / Packing / Misc. Charges (₨) *",
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          placeholder="e.g. 1000"
                          value={orderForm.misc_charges}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, misc_charges: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                        "Enter 0 if there are none.",
                      )}
                      {field(
                        "Total Amount (₨) *",
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          placeholder="e.g. 15000"
                          value={orderForm.total_amount}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, total_amount: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                        suggestedTotal != null ? (
                          <span className="flex flex-wrap items-center gap-2">
                            <span>
                              Freight + charges = <strong>{money(suggestedTotal)}</strong>
                            </span>
                            {orderForm.total_amount.trim() === "" || totalDiffers ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setOrderForm((f) => ({
                                    ...f,
                                    total_amount: String(
                                      Math.round(suggestedTotal * 100) / 100,
                                    ),
                                  }))
                                }
                                className="px-2 py-0.5 border border-primary/50 text-primary hover:bg-primary/10 transition-colors"
                              >
                                Use this
                              </button>
                            ) : (
                              <span className="text-emerald-500">✓ matches</span>
                            )}
                          </span>
                        ) : (
                          "Entered manually — you can charge whatever you agreed."
                        ),
                      )}
                      {field(
                        "Description of Goods *",
                        <input
                          type="text"
                          placeholder="e.g. Used clothing, 3 boxes"
                          value={orderForm.description_of_goods}
                          onChange={(e) =>
                            setOrderForm((f) => ({ ...f, description_of_goods: e.target.value }))
                          }
                          className={inputCls}
                          required
                        />,
                        "Appears as the line item on the customer's invoice.",
                        "md:col-span-4",
                      )}
                      {/* sticky so Save stays reachable without scrolling the
                          whole form back down */}
                      <div className="md:col-span-4 sticky bottom-0 -mx-6 -mb-6 mt-3 flex items-center justify-between gap-3 border-t border-border bg-card px-6 py-3">
                        <button
                          type="button"
                          onClick={closeOrderForm}
                          className="h-10 px-5 border border-border text-sm hover:bg-muted"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="h-10 px-8 bg-primary text-primary-foreground font-medium disabled:opacity-60"
                        >
                          {loading ? "Saving..." : editingId ? "Update Order" : "Create Order"}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="space-y-3 mb-4">
                    {/* Filter bar */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                      <input
                        type="text"
                        placeholder="Filter by tracking ID…"
                        value={filterTrackingCode}
                        onChange={(e) => setFilterTrackingCode(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Filter by name…"
                        value={filterName}
                        onChange={(e) => setFilterName(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Filter by number…"
                        value={filterNumber}
                        onChange={(e) => setFilterNumber(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      />
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">All statuses</option>
                        {statuses.map((s) => (
                          <option key={s.id} value={s.id}>{s.lable}</option>
                        ))}
                      </select>
                      <select
                        value={filterFreight}
                        onChange={(e) => setFilterFreight(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">All freight types</option>
                        {freightTypes.map((ft) => (
                          <option key={ft.id} value={ft.id}>{ft.lable}</option>
                        ))}
                      </select>
                    </div>

                    {/* Row count + clear + new order */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-foreground/50">
                          {filteredParcels.length} of {parcels.length} orders
                        </span>
                        {hasActiveFilter && (
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="text-xs text-destructive hover:underline"
                          >
                            Clear filters
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={openNewForm}
                        className="h-9 px-5 rounded-md bg-primary text-primary-foreground text-sm font-medium"
                      >
                        + New Order
                      </button>
                    </div>
                  </div>
                )}

                {/* Orders table */}
                {loading && parcels.length === 0 ? (
                  <p className="text-sm text-foreground/60 py-8 text-center">Loading orders…</p>
                ) : parcels.length === 0 ? (
                  <p className="text-sm text-foreground/60 py-8 text-center">No orders yet.</p>
                ) : filteredParcels.length === 0 ? (
                  <p className="text-sm text-foreground/60 py-8 text-center">No orders match the current filters.</p>
                ) : (
                  <div className="rounded-2xl border border-border overflow-hidden">
                    <div className="overflow-x-auto overflow-y-auto max-h-[60vh]">
                      <table className="w-full text-sm">
                        <thead className="bg-muted sticky top-0">
                          <tr>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Tracking ID</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Type</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Sender</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Receiver</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Weight</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Packages</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Freight</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Status</th>
                            <th className="text-left px-4 py-3 whitespace-nowrap">Created</th>
                            <th className="px-4 py-3" />
                          </tr>
                        </thead>
                        <tbody>
                          {filteredParcels.map((p) => (
                            <tr key={p.id} className="border-t border-border hover:bg-muted/30">
                              <td className="px-4 py-3 whitespace-nowrap">
                                <IdCell
                                  id={p.tracking_code}
                                  copied={copiedId === p.id}
                                  onCopy={() => {
                                    void navigator.clipboard.writeText(p.tracking_code).then(() => {
                                      setCopiedId(p.id);
                                      setTimeout(() => setCopiedId(null), 2000);
                                    });
                                  }}
                                />
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="inline-block rounded-full bg-muted text-foreground/70 text-xs px-2 py-0.5">
                                  {p.shipment_type === "FCL"
                                    ? `FCL${p.container_size ? ` · ${p.container_size}` : ""}`
                                    : "LCL"}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="font-medium">{p.sender_name}</div>
                                <div className="text-xs text-foreground/60">{p.sender_number}</div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="font-medium">{p.receiver_name}</div>
                                <div className="text-xs text-foreground/60">{p.receiver_number}</div>
                              </td>
                              <td className="px-4 py-3">{p.weight}</td>
                              <td className="px-4 py-3">{p.no_of_boxes ?? "—"}</td>
                              <td className="px-4 py-3">
                                {p.feight_type?.lable ?? p.freight_type_id}
                              </td>
                              <td className="px-4 py-3">
                                <span className="inline-block rounded-full bg-primary/10 text-primary text-xs px-2 py-0.5">
                                  {p.parcel_status?.lable ?? p.status_id}
                                </span>
                                {!p.show_invoice && (
                                  <span
                                    title="Customer sees tracking only — invoice is hidden"
                                    className="ml-1.5 inline-block rounded-full bg-muted text-foreground/60 text-xs px-2 py-0.5"
                                  >
                                    Tracking only
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-foreground/70">
                                {new Date(p.created_at).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openHistory(p)}
                                    className="text-xs px-3 py-1 rounded-md border border-border hover:bg-muted"
                                  >
                                    History
                                  </button>
                                  {/* Opens the real customer-facing page rather than a
                                      copy of the invoice, so what the admin previews is
                                      exactly what the customer gets — and the Download
                                      button already lives there. */}
                                  <button
                                    type="button"
                                    onClick={() => setPreviewParcel(p)}
                                    title="Preview the customer's invoice"
                                    className="text-xs px-3 py-1 rounded-md border border-primary/40 text-primary hover:bg-primary/10"
                                  >
                                    Preview
                                  </button>
                                  {(() => {
                                    const url = shareInvoiceUrl(p);
                                    const { confident } = toWhatsAppNumber(p.sender_number);
                                    if (!url) {
                                      return (
                                        <span
                                          title={`Can't build a WhatsApp link from "${p.sender_number}"`}
                                          className="text-xs px-3 py-1 rounded-md border border-border text-foreground/30 cursor-not-allowed"
                                        >
                                          Share
                                        </span>
                                      );
                                    }
                                    return (
                                      <a
                                        href={url}
                                        target="_blank"
                                        rel="noreferrer"
                                        title={
                                          confident
                                            ? `Send the invoice link to ${p.sender_name} on WhatsApp`
                                            : `Check the number first — "${p.sender_number}" has no country code, assuming it as-is`
                                        }
                                        className={`text-xs px-3 py-1 rounded-md border ${
                                          confident
                                            ? "border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10"
                                            : "border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
                                        }`}
                                      >
                                        {confident ? "Share" : "Share ⚠"}
                                      </a>
                                    );
                                  })()}
                                  <button
                                    type="button"
                                    onClick={() => void openEditForm(p)}
                                    className="text-xs px-3 py-1 rounded-md border border-border hover:bg-muted"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteOrder(p.id)}
                                    className="text-xs px-3 py-1 rounded-md border border-destructive/40 text-destructive hover:bg-destructive/10"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
