import { requireAdmin } from "@/lib/auth";
import { listReels } from "@/lib/db";
import { LOW_REEL_THRESHOLD } from "@/lib/types";
import { Badge, ButtonLink, Card, EmptyState, Page, PageHeader, money } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { RetireReelButton } from "@/components/ReelControls";

export const dynamic = "force-dynamic";

function ReelCard({ reel: r, finished = false }: { reel: Awaited<ReturnType<typeof listReels>>[number]; finished?: boolean }) {
  const left = Math.max(r.est_jobs - r.jobs_used, 0);
  const pct = Math.min((r.jobs_used / r.est_jobs) * 100, 100);
  const low = !finished && left <= LOW_REEL_THRESHOLD;
  return (
    <Card className={`space-y-2 ${finished ? "opacity-55" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">
            {r.string_name} {r.gauge && <span className="text-ink-soft font-normal">{r.gauge}</span>}
          </p>
          <p className="text-sm text-ink-soft">
            {money(Number(r.cost))} reel · {money(Number(r.cost) / r.est_jobs)} per job
          </p>
        </div>
        {finished ? (
          <Badge>Finished</Badge>
        ) : low ? (
          <Badge tone="warn">{left} left</Badge>
        ) : (
          <Badge>{left} left</Badge>
        )}
      </div>
      <div className="h-2 rounded-full bg-peach-soft overflow-hidden">
        <div
          className={`h-full rounded-full ${finished ? "bg-ink-soft" : low ? "bg-warn" : "bg-brand"}`}
          style={{ width: `${finished ? 100 : pct}%` }}
        />
      </div>
      <div className="flex justify-between items-center text-sm text-ink-soft">
        <span>
          {r.jobs_used} of ~{r.est_jobs} jobs used
        </span>
        {!finished && <RetireReelButton id={r.id} />}
      </div>
    </Card>
  );
}

export default async function InventoryPage() {
  await requireAdmin();
  const reels = await listReels();
  const active = reels.filter((r) => !r.retired);
  const retired = reels.filter((r) => r.retired);

  return (
    <>
      <PageHeader
        title="Strings"
        subtitle="Reels & inventory"
        action={
          <ButtonLink href="/inventory/new" variant="secondary" className="shrink-0">
            + Add reel
          </ButtonLink>
        }
      />
      <Page>
        {active.length === 0 && <EmptyState>No reels yet — add your first reel.</EmptyState>}

        <div className="space-y-2">
          {active.map((r) => (
            <ReelCard key={r.id} reel={r} />
          ))}
        </div>

        {retired.length > 0 && (
          <>
            <h2 className="font-bold text-ink-soft pt-2">Finished reels</h2>
            <div className="space-y-2">
              {retired.map((r) => (
                <ReelCard key={r.id} reel={r} finished />
              ))}
            </div>
          </>
        )}
      </Page>
      <BottomNav />
    </>
  );
}
