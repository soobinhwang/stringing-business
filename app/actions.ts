"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { checkPassword, makeSessionCookie, requireAdmin } from "@/lib/auth";
import * as dbx from "@/lib/db";

export async function loginAction(_prev: { error?: string }, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    return { error: "Wrong password" };
  }
  const c = makeSessionCookie();
  (await cookies()).set(c.name, c.value, c);
  redirect("/");
}

export async function addClientAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const phone = String(formData.get("phone") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const id = await dbx.createClient({
    name,
    phone: phone || undefined,
    notes: notes || undefined,
  });
  revalidatePath("/");
  redirect(`/clients/${id}`);
}

export async function addJobAction(formData: FormData) {
  await requireAdmin();
  let client_id = String(formData.get("client_id") ?? "");
  const newClientName = String(formData.get("new_client") ?? "").trim();
  if (!client_id && newClientName) {
    client_id = await dbx.createClient({ name: newClientName });
  }
  if (!client_id) return;
  let racquet_id = "";
  const racquetLabel = String(formData.get("racquet_label") ?? "").trim();
  if (racquetLabel) {
    const existing = (await dbx.listRacquets()).find(
      (r) => r.client_id === client_id && r.label.toLowerCase() === racquetLabel.toLowerCase()
    );
    racquet_id = existing ? existing.id : await dbx.createRacquet(client_id, racquetLabel);
  }
  const tension_main = Number(formData.get("tension_main"));
  const tensionCross = String(formData.get("tension_cross") ?? "");
  const paymentMethod = String(formData.get("payment_method") ?? "");
  await dbx.createJob({
    client_id,
    racquet_id: racquet_id || null,
    reel_id: String(formData.get("reel_id") ?? "") || null,
    job_date: String(formData.get("job_date")),
    tension_main,
    // same tension both ways is stored as null so history shows "52 lbs", not "52/52 lbs"
    tension_cross: tensionCross && Number(tensionCross) !== tension_main ? Number(tensionCross) : null,
    price: Number(formData.get("price") ?? 0),
    paid: formData.get("paid") === "on",
    payment_method: formData.get("paid") === "on" && paymentMethod ? paymentMethod : null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
  revalidatePath("/");
  revalidatePath(`/clients/${client_id}`);
  revalidatePath("/inventory");
  redirect(`/clients/${client_id}`);
}

export async function addReelAction(formData: FormData) {
  await requireAdmin();
  const string_name = String(formData.get("string_name") ?? "").trim();
  if (!string_name) return;
  await dbx.createReel({
    string_name,
    gauge: String(formData.get("gauge") ?? "").trim() || undefined,
    cost: Number(formData.get("cost") ?? 0),
    est_jobs: Number(formData.get("est_jobs") ?? 17),
  });
  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function setReelRetiredAction(id: string, retired: boolean) {
  await requireAdmin();
  await dbx.setReelRetired(id, retired);
  revalidatePath("/inventory");
}

export async function updateJobPaymentAction(id: string, clientId: string, method: string | null) {
  await requireAdmin();
  await dbx.setJobPaid(id, method !== null, method);
  revalidatePath("/");
  revalidatePath(`/clients/${clientId}`);
}

export async function markAllPaidAction() {
  await requireAdmin();
  await dbx.setAllJobsPaid();
  revalidatePath("/");
}

export async function deleteJobAction(id: string, clientId: string) {
  await requireAdmin();
  await dbx.deleteJob(id);
  revalidatePath("/");
  revalidatePath(`/clients/${clientId}`);
  revalidatePath("/inventory");
}
