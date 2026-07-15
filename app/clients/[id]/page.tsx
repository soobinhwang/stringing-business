import { requireAdmin } from "@/lib/auth";
import { getClient } from "@/lib/db";
import { Badge, ButtonLink, Card, EmptyState, Page, PageHeader, money } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { JobRow } from "@/components/JobRow";
import { ShareButtons } from "@/components/ShareButtons";

export const dynamic = "force-dynamic";

// Needs 3+ visits — with fewer, the average gap is meaningless and confusing
function visitFrequency(dates: string[]): string {
  if (dates.length < 3) return "";
  const sorted = [...dates].sort();
  const spanDays = (Date.parse(sorted.at(-1)!) - Date.parse(sorted[0])) / 86_400_000;
  const avg = Math.round(spanDays / (dates.length - 1));
  if (avg < 10) return `usually every ~${Math.max(avg, 1)} days`;
  if (avg < 56) return `usually every ~${Math.round(avg / 7)} weeks`;
  return `usually every ~${Math.round(avg / 30)} months`;
}

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { client, racquets, jobs } = await getClient(id);
  const unpaid = jobs.filter((j) => !j.paid);
  const unpaidTotal = unpaid.reduce((s, j) => s + Number(j.price), 0);

  return (
    <>
      <PageHeader
        title={client.name}
        subtitle={client.phone ?? undefined}
        action={
          <ButtonLink href={`/jobs/new?client=${client.id}`} variant="secondary" className="shrink-0">
            + New job
          </ButtonLink>
        }
      />
      <Page>
        <ShareButtons token={client.share_token} name={client.name} jobs={jobs} />

        {(racquets.length > 0 || client.notes || jobs.length > 0) && (
          <Card className="space-y-1.5">
            {racquets.length > 0 && (
              <p className="text-sm">
                <span className="font-semibold">Racquets: </span>
                {racquets.map((r) => r.label).join(", ")}
              </p>
            )}
            {jobs.length > 0 && (
              <p className="text-sm">
                <span className="font-semibold">
                  {jobs.length} Visit{jobs.length === 1 ? "" : "s"}
                  {visitFrequency(jobs.map((j) => j.job_date)) && ": "}
                </span>
                {visitFrequency(jobs.map((j) => j.job_date))}
              </p>
            )}
            {client.notes && (
              <p className="text-sm text-ink-soft">
                <span className="font-semibold text-ink">Notes: </span>
                {client.notes}
              </p>
            )}
          </Card>
        )}

        <div className="flex items-center justify-between">
          <h2 className="font-bold">
            History ({jobs.length} job{jobs.length === 1 ? "" : "s"})
          </h2>
          {unpaid.length > 0 && <Badge tone="unpaid">{money(unpaidTotal)} owing</Badge>}
        </div>

        {jobs.length === 0 && <EmptyState>No jobs yet.</EmptyState>}
        <div className="space-y-2">
          {jobs.map((j) => (
            <JobRow key={j.id} job={j} />
          ))}
        </div>
      </Page>
      <BottomNav />
    </>
  );
}
