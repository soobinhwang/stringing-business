// In-memory sample data used when SUPABASE_URL is not set (demo mode).
// Data resets when the dev server restarts.
import { randomUUID } from "crypto";
import type { CatalogString, Client, Job, Racquet, Reel } from "./types";

const clients: Client[] = [
  {
    id: "c1",
    name: "Alex Kim",
    phone: "604-555-0134",
    notes: "Prefers evening pickup",
    share_token: "demo-alex-kim-share-token",
    created_at: "2026-05-02",
  },
  { id: "c2", name: "Sarah Chen", phone: null, notes: null, share_token: "demo-sarah", created_at: "2026-05-20" },
  { id: "c3", name: "Daniel Park", phone: "778-555-0187", notes: null, share_token: "demo-daniel", created_at: "2026-06-11" },
  { id: "c4", name: "Mia Rodriguez", phone: null, notes: "New to tennis", share_token: "demo-mia", created_at: "2026-07-10" },
];

const racquets: Racquet[] = [
  { id: "r1", client_id: "c1", label: "Yonex EZONE 98", notes: null },
  { id: "r2", client_id: "c1", label: "Babolat Pure Aero", notes: null },
  { id: "r3", client_id: "c2", label: "Wilson Blade 98", notes: null },
  { id: "r4", client_id: "c3", label: "Head Speed MP", notes: null },
];

const reels: Reel[] = [
  { id: "s1", string_name: "Solinco Hyper-G", gauge: "1.25mm (16L)", cost: 165, purchase_date: "2026-05-01", est_jobs: 17, retired: false },
  { id: "s2", string_name: "Yonex Poly Tour Pro", gauge: "1.25mm (16L)", cost: 150, purchase_date: "2026-06-15", est_jobs: 17, retired: false },
  { id: "s3", string_name: "Babolat RPM Blast", gauge: "1.25mm (16L)", cost: 190, purchase_date: "2026-03-10", est_jobs: 17, retired: true },
];

const jobs: Job[] = [
  { id: "j1", client_id: "c1", racquet_id: "r1", reel_id: "s1", job_date: "2026-07-12", tension_main: 52, tension_cross: 50, price: 30, paid: false, payment_method: null, notes: null },
  { id: "j2", client_id: "c1", racquet_id: "r1", reel_id: "s1", job_date: "2026-06-20", tension_main: 52, tension_cross: 50, price: 30, paid: true, payment_method: "E-transfer", notes: null },
  { id: "j3", client_id: "c1", racquet_id: "r2", reel_id: "s2", job_date: "2026-05-30", tension_main: 54, tension_cross: null, price: 30, paid: true, payment_method: "Cash", notes: "Grommet worn at 3 o'clock" },
  { id: "j4", client_id: "c2", racquet_id: "r3", reel_id: "s1", job_date: "2026-07-08", tension_main: 48, tension_cross: null, price: 30, paid: true, payment_method: "Cash", notes: null },
  { id: "j5", client_id: "c3", racquet_id: "r4", reel_id: "s2", job_date: "2026-07-13", tension_main: 55, tension_cross: 53, price: 30, paid: false, payment_method: null, notes: null },
];

// Heavier usage on reel s1 so the low-reel warning is visible in the demo
for (let i = 0; i < 10; i++) {
  jobs.push({
    id: `jx${i}`,
    client_id: "c2",
    racquet_id: "r3",
    reel_id: "s1",
    job_date: "2026-06-01",
    tension_main: 48,
    tension_cross: null,
    price: 30,
    paid: true,
    payment_method: "Cash",
    notes: null,
  });
}

const catalog: CatalogString[] = [
  { id: "cat1", name: "Luxilon Alu Power", gauge: "1.25mm (16L)", price: 25 },
  { id: "cat2", name: "Babolat RPM Blast", gauge: "1.25mm (16L)", price: 20 },
  { id: "cat3", name: "Solinco Hyper-G", gauge: "1.25mm (16L)", price: 15 },
  { id: "cat4", name: "Solinco Hyper-G", gauge: "1.30mm (16)", price: 15 },
  { id: "cat5", name: "Solinco Mach-10", gauge: "1.25mm (16L)", price: 15 },
  { id: "cat6", name: "Solinco Confidential", gauge: "1.25mm (16L)", price: 20 },
  { id: "cat7", name: "Solinco Confidential Soft", gauge: "1.25mm (16L)", price: 20 },
  { id: "cat8", name: "Signum Pro Plasma HEXtreme", gauge: "1.30mm (16)", price: 10 },
  { id: "cat9", name: "Restring Zero", gauge: "1.23mm (17)", price: 20 },
  { id: "cat10", name: "Yonex Poly Tour Pro", gauge: "1.25mm (16L)", price: 15 },
  { id: "cat11", name: "Yonex Poly Tour Rev", gauge: "1.25mm (16L)", price: 20 },
  { id: "cat12", name: "Yonex Poly Tour Air", gauge: "1.25mm (16L)", price: 15 },
  { id: "cat13", name: "Yonex Poly Tour Spin", gauge: "1.25mm (16L)", price: 15 },
  { id: "cat14", name: "Kirschbaum Orange", gauge: "1.23mm (17)", price: 10 },
  { id: "cat15", name: "Toroline O-Toro", gauge: "1.23mm (17)", price: 25 },
  { id: "cat16", name: "Head Lynx Tour", gauge: "1.25mm (16L)", price: 15 },
  { id: "cat17", name: "Head Hawk Touch", gauge: "1.25mm (16L)", price: 20 },
  { id: "cat18", name: "Head Velocity MLT", gauge: "1.25mm (17)", price: 15 },
];

function jobDetails(j: Job) {
  const r = racquets.find((x) => x.id === j.racquet_id);
  const s = reels.find((x) => x.id === j.reel_id);
  return { ...j, racquet_label: r?.label ?? null, string_name: s?.string_name ?? null, gauge: s?.gauge ?? null };
}

function clientJobs(clientId: string) {
  return jobs
    .filter((j) => j.client_id === clientId)
    .sort((a, b) => b.job_date.localeCompare(a.job_date))
    .map(jobDetails);
}

export async function listClients() {
  return [...clients]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => {
      const js = jobs.filter((j) => j.client_id === c.id);
      return {
        ...c,
        job_count: js.length,
        last_job: js.length ? js.map((j) => j.job_date).sort().at(-1)! : null,
        unpaid_total: js.filter((j) => !j.paid).reduce((s, j) => s + Number(j.price), 0),
      };
    });
}

export async function getClient(id: string) {
  const client = clients.find((c) => c.id === id);
  if (!client) throw new Error("Client not found");
  return {
    client,
    racquets: racquets.filter((r) => r.client_id === id),
    jobs: clientJobs(id),
  };
}

export async function getClientByToken(token: string) {
  const client = clients.find((c) => c.share_token === token);
  if (!client) return null;
  return { client, jobs: clientJobs(client.id) };
}

export async function listReels() {
  return reels.map((r) => ({ ...r, jobs_used: jobs.filter((j) => j.reel_id === r.id).length }));
}

export async function listCatalog() {
  return catalog;
}

export async function earnings() {
  const monthStart = new Date().toISOString().slice(0, 8) + "01";
  let total = 0;
  let month = 0;
  for (const j of jobs) {
    total += Number(j.price);
    if (j.job_date >= monthStart) month += Number(j.price);
  }
  return { total, month };
}

export async function listRacquets() {
  return [...racquets];
}

export async function listLastJobs() {
  const out: Record<
    string,
    { racquet_id: string | null; reel_id: string | null; tension_main: number; tension_cross: number | null; price: number }
  > = {};
  const sorted = [...jobs].sort((a, b) => b.job_date.localeCompare(a.job_date));
  for (const j of sorted) {
    if (!out[j.client_id]) {
      out[j.client_id] = {
        racquet_id: j.racquet_id,
        reel_id: j.reel_id,
        tension_main: j.tension_main,
        tension_cross: j.tension_cross,
        price: Number(j.price),
      };
    }
  }
  return out;
}

export async function listUnpaidJobs() {
  return jobs
    .filter((j) => !j.paid)
    .map((j) => ({ ...jobDetails(j), client_name: clients.find((c) => c.id === j.client_id)?.name ?? "" }));
}

export async function createClient(fields: { name: string; phone?: string; notes?: string }) {
  const id = randomUUID();
  clients.push({
    id,
    name: fields.name,
    phone: fields.phone ?? null,
    notes: fields.notes ?? null,
    share_token: `demo-${randomUUID()}`,
    created_at: new Date().toISOString(),
  });
  return id;
}

export async function createRacquet(client_id: string, label: string) {
  const id = randomUUID();
  racquets.push({ id, client_id, label, notes: null });
  return id;
}

export async function createReel(fields: { string_name: string; gauge?: string; cost: number; est_jobs: number }) {
  reels.push({
    id: randomUUID(),
    string_name: fields.string_name,
    gauge: fields.gauge ?? null,
    cost: fields.cost,
    purchase_date: new Date().toISOString().slice(0, 10),
    est_jobs: fields.est_jobs,
    retired: false,
  });
}

export async function setReelRetired(id: string, retired: boolean) {
  const r = reels.find((x) => x.id === id);
  if (r) r.retired = retired;
}

export async function createJob(fields: Omit<Job, "id">) {
  jobs.push({ id: randomUUID(), ...fields });
}

export async function setAllJobsPaid() {
  for (const j of jobs) if (!j.paid) j.paid = true;
}

export async function setJobPaid(id: string, paid: boolean, payment_method: string | null) {
  const j = jobs.find((x) => x.id === id);
  if (j) {
    j.paid = paid;
    j.payment_method = payment_method;
  }
}

export async function deleteJob(id: string) {
  const i = jobs.findIndex((x) => x.id === id);
  if (i >= 0) jobs.splice(i, 1);
}
