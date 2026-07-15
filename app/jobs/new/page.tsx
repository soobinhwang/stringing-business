import { requireAdmin } from "@/lib/auth";
import { listCatalog, listClients, listLastJobs, listRacquets, listReels } from "@/lib/db";
import { Page, PageHeader } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { JobForm } from "@/components/JobForm";

export const dynamic = "force-dynamic";

export default async function NewJobPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  await requireAdmin();
  const { client } = await searchParams;
  const [clients, reels, catalog, racquets, lastJobs] = await Promise.all([
    listClients(),
    listReels(),
    listCatalog(),
    listRacquets(),
    listLastJobs(),
  ]);

  return (
    <>
      <PageHeader title="New job" subtitle="Log a stringing in seconds" />
      <Page>
        <JobForm
          clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          racquets={racquets}
          reels={reels}
          catalog={catalog}
          lastJobs={lastJobs}
          presetClientId={client}
        />
      </Page>
      <BottomNav />
    </>
  );
}
