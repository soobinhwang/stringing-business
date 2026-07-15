export type Client = {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
  share_token: string;
  created_at: string;
};

export type Racquet = {
  id: string;
  client_id: string;
  label: string;
  notes: string | null;
};

export type Reel = {
  id: string;
  string_name: string;
  gauge: string | null;
  cost: number;
  purchase_date: string;
  est_jobs: number;
  retired: boolean;
};

export type ReelWithUsage = Reel & { jobs_used: number };

export type Job = {
  id: string;
  client_id: string;
  racquet_id: string | null;
  reel_id: string | null;
  job_date: string;
  tension_main: number;
  tension_cross: number | null;
  price: number;
  paid: boolean;
  payment_method: string | null;
  notes: string | null;
};

export type JobWithDetails = Job & {
  racquet_label: string | null;
  string_name: string | null;
  gauge: string | null;
};

export type CatalogString = {
  id: string;
  name: string;
  gauge: string;
  price: number;
};

export const LABOR_PRICE = 15;
export const LOW_REEL_THRESHOLD = 3;
export const PAYMENT_METHODS = ["Cash", "E-transfer", "Free"] as const;
