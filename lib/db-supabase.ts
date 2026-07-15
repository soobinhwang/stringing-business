import { db } from "./supabase";
import type {
  CatalogString,
  Client,
  Job,
  JobWithDetails,
  Racquet,
  Reel,
  ReelWithUsage,
} from "./types";

type JobRow = Job & {
  racquets: { label: string } | null;
  reels: { string_name: string; gauge: string | null } | null;
};

function withDetails(rows: JobRow[]): JobWithDetails[] {
  return rows.map(({ racquets, reels, ...job }) => ({
    ...job,
    racquet_label: racquets?.label ?? null,
    string_name: reels?.string_name ?? null,
    gauge: reels?.gauge ?? null,
  }));
}

const JOB_SELECT = "*, racquets(label), reels(string_name, gauge)";

export async function listClients(): Promise<
  (Client & { job_count: number; last_job: string | null; unpaid_total: number })[]
> {
  const { data, error } = await db()
    .from("clients")
    .select("*, jobs(job_date, price, paid)")
    .order("name");
  if (error) throw error;
  return (data as (Client & { jobs: { job_date: string; price: number; paid: boolean }[] })[]).map(
    ({ jobs, ...c }) => ({
      ...c,
      job_count: jobs.length,
      last_job: jobs.length ? jobs.map((j) => j.job_date).sort().at(-1)! : null,
      unpaid_total: jobs.filter((j) => !j.paid).reduce((s, j) => s + Number(j.price), 0),
    })
  );
}

export async function getClient(id: string) {
  const client = await db().from("clients").select("*").eq("id", id).single();
  if (client.error) throw client.error;
  const racquets = await db().from("racquets").select("*").eq("client_id", id).order("created_at");
  if (racquets.error) throw racquets.error;
  const jobs = await db()
    .from("jobs")
    .select(JOB_SELECT)
    .eq("client_id", id)
    .order("job_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (jobs.error) throw jobs.error;
  return {
    client: client.data as Client,
    racquets: racquets.data as Racquet[],
    jobs: withDetails(jobs.data as JobRow[]),
  };
}

export async function getClientByToken(token: string) {
  const client = await db().from("clients").select("*").eq("share_token", token).maybeSingle();
  if (client.error) throw client.error;
  if (!client.data) return null;
  const jobs = await db()
    .from("jobs")
    .select(JOB_SELECT)
    .eq("client_id", client.data.id)
    .order("job_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (jobs.error) throw jobs.error;
  return { client: client.data as Client, jobs: withDetails(jobs.data as JobRow[]) };
}

export async function listReels(): Promise<ReelWithUsage[]> {
  const { data, error } = await db()
    .from("reels")
    .select("*, jobs(count)")
    .order("retired")
    .order("purchase_date", { ascending: false });
  if (error) throw error;
  return (data as (Reel & { jobs: { count: number }[] })[]).map(({ jobs, ...r }) => ({
    ...r,
    jobs_used: jobs[0]?.count ?? 0,
  }));
}

export async function listRacquets(): Promise<Racquet[]> {
  const { data, error } = await db().from("racquets").select("*").order("created_at");
  if (error) throw error;
  return data as Racquet[];
}

export type LastJob = {
  racquet_id: string | null;
  reel_id: string | null;
  tension_main: number;
  tension_cross: number | null;
  price: number;
};

export async function listLastJobs(): Promise<Record<string, LastJob>> {
  const { data, error } = await db()
    .from("jobs")
    .select("client_id, racquet_id, reel_id, tension_main, tension_cross, price")
    .order("job_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  const out: Record<string, LastJob> = {};
  for (const row of data as (LastJob & { client_id: string })[]) {
    const { client_id, ...rest } = row;
    if (!out[client_id]) out[client_id] = { ...rest, price: Number(rest.price) };
  }
  return out;
}

export async function earnings(): Promise<{ total: number; month: number }> {
  const { data, error } = await db().from("jobs").select("price, job_date");
  if (error) throw error;
  const monthStart = new Date().toISOString().slice(0, 8) + "01";
  let total = 0;
  let month = 0;
  for (const j of data as { price: number; job_date: string }[]) {
    total += Number(j.price);
    if (j.job_date >= monthStart) month += Number(j.price);
  }
  return { total, month };
}

export async function listCatalog(): Promise<CatalogString[]> {
  const { data, error } = await db().from("string_catalog").select("*").order("name");
  if (error) throw error;
  return data as CatalogString[];
}

export async function listUnpaidJobs() {
  const { data, error } = await db()
    .from("jobs")
    .select("*, clients(name), racquets(label), reels(string_name, gauge)")
    .eq("paid", false)
    .order("job_date", { ascending: false });
  if (error) throw error;
  return (data as (JobRow & { clients: { name: string } })[]).map((row) => ({
    ...withDetails([row])[0],
    client_name: row.clients.name,
  }));
}

export async function createClient(fields: { name: string; phone?: string; notes?: string }) {
  const { data, error } = await db().from("clients").insert(fields).select("id").single();
  if (error) throw error;
  return data.id as string;
}

export async function createRacquet(client_id: string, label: string) {
  const { data, error } = await db().from("racquets").insert({ client_id, label }).select("id").single();
  if (error) throw error;
  return data.id as string;
}

export async function createReel(fields: {
  string_name: string;
  gauge?: string;
  cost: number;
  est_jobs: number;
  purchase_date?: string;
}) {
  const { error } = await db().from("reels").insert(fields);
  if (error) throw error;
}

export async function setReelRetired(id: string, retired: boolean) {
  const { error } = await db().from("reels").update({ retired }).eq("id", id);
  if (error) throw error;
}

export async function createJob(fields: {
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
}) {
  const { error } = await db().from("jobs").insert(fields);
  if (error) throw error;
}

export async function setJobPaid(id: string, paid: boolean, payment_method: string | null) {
  const { error } = await db().from("jobs").update({ paid, payment_method }).eq("id", id);
  if (error) throw error;
}

export async function setAllJobsPaid() {
  const { error } = await db().from("jobs").update({ paid: true }).eq("paid", false);
  if (error) throw error;
}

export async function deleteJob(id: string) {
  const { error } = await db().from("jobs").delete().eq("id", id);
  if (error) throw error;
}
