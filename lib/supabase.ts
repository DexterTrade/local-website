import { createClient } from "@supabase/supabase-js";
import type { WeightUnit } from "./weight";

export type { WeightUnit };

export type ShipmentType = "LCL" | "FCL";
export type ContainerSize = "20ft" | "40ft";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type FreightType = {
  id: number;
  code: string;
  lable: string;
  sort_order: number;
  created_at: string;
};

export type Country = {
  id: number;
  country_name: string | null;
  rates: number | null;
  is_active: boolean;
  created_at: string;
  freight_type_id: number;
  feight_type?: FreightType;
};

export type ParcelStatus = {
  id: number;
  code: string;
  lable: string;
  sort_order: number;
  created_at: string;
};

export type Parcel = {
  id: string;
  tracking_code: string;
  sender_name: string;
  sender_number: string;
  sender_address: string | null;
  receiver_name: string;
  receiver_number: string;
  receiver_address: string | null;
  weight: number | null;
  weight_unit: WeightUnit;
  no_of_boxes: number | null;
  dim_weight: number | null;
  booking_location: string | null;
  shipment_type: ShipmentType;
  container_size: ContainerSize | null;
  cbm: number | null;
  status_id: number;
  freight_type_id: number;
  estimated_delivery: string | null;
  created_at: string;
  updated_at: string | null;
  delivered_at: string | null;
  duty_added: boolean;
  show_invoice: boolean;
  parcel_status?: ParcelStatus;
  feight_type?: FreightType;
};

export type ParcelHistory = {
  id: number;
  parcel_id: string;
  status_id: number;
  location: string | null;
  note: string | null;
  event_time: string;
  created_at: string;
  parcel_status?: ParcelStatus;
};

export type ParcelInvoice = {
  id: number;
  parcel_id: string;
  rate_per_kg: number | null;
  description_of_goods: string | null;
  misc_charges: number | null;
  total_amount: number | null;
  created_at: string;
  updated_at: string;
};
