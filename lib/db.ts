// Delegates to Supabase when configured, otherwise to in-memory demo data.
import * as real from "./db-supabase";
import * as mock from "./db-mock";

const impl: typeof real = process.env.SUPABASE_URL ? real : (mock as unknown as typeof real);

export const {
  listClients,
  listRacquets,
  listLastJobs,
  earnings,
  getClient,
  getClientByToken,
  listReels,
  listCatalog,
  listUnpaidJobs,
  createClient,
  createRacquet,
  createReel,
  setReelRetired,
  createJob,
  setJobPaid,
  setAllJobsPaid,
  deleteJob,
} = impl;
