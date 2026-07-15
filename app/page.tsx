import { requireAdmin } from "@/lib/auth";
import { earnings, listClients, listReels, listUnpaidJobs } from "@/lib/db";
import { LOW_REEL_THRESHOLD } from "@/lib/types";
import { Badge, Page, PageHeader, money } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { ClientSearch } from "@/components/ClientSearch";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  await requireAdmin();
  const [clients, unpaid, reels, earned] = await Promise.all([
    listClients(),
    listUnpaidJobs(),
    listReels(),
    earnings(),
  ]);
  const lowReels = reels.filter((r) => !r.retired && r.est_jobs - r.jobs_used <= LOW_REEL_THRESHOLD);
  const unpaidTotal = unpaid.reduce((s, j) => s + Number(j.price), 0);

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle="Min's Racquet Stringing"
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
        {(unpaid.length > 0 || lowReels.length > 0) && (
          <div className="flex flex-wrap gap-2">
            {unpaid.length > 0 && (
              <Badge tone="unpaid">
                {unpaid.length} unpaid · {money(unpaidTotal)}
              </Badge>
            )}
            {lowReels.map((r) => (
              <Link key={r.id} href="/inventory">
                <Badge tone="warn">
                  {r.string_name}: {Math.max(r.est_jobs - r.jobs_used, 0)} left
                </Badge>
              </Link>
            ))}
          </div>
        )}
        <ClientSearch clients={clients} />
      </Page>
      <BottomNav />
    </>
  );
}
