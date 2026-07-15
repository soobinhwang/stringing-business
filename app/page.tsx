import { requireAdmin } from "@/lib/auth";
import { earnings, listClients, listUnpaidJobs } from "@/lib/db";
import { Page, PageHeader, money } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { ClientSearch } from "@/components/ClientSearch";
import { UnpaidSummary } from "@/components/UnpaidSummary";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireAdmin();
  const [clients, unpaid, earned] = await Promise.all([listClients(), listUnpaidJobs(), earnings()]);

  return (
    <>
      <PageHeader
        title={`Clients (${clients.length})`}
        action={
          <div className="bg-white/10 rounded-xl px-4 py-2 space-y-1 shrink-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[0.65rem] font-semibold text-white/75 uppercase tracking-wide">Month</span>
              <span className="text-sm font-bold">{money(earned.month)}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[0.65rem] font-semibold text-white/75 uppercase tracking-wide">All time</span>
              <span className="text-sm font-bold">{money(earned.total)}</span>
            </div>
          </div>
        }
      />
      <Page>
        <ClientSearch clients={clients}>
          {unpaid.length > 0 && <UnpaidSummary jobs={unpaid} />}
        </ClientSearch>
      </Page>
      <BottomNav />
    </>
  );
}
