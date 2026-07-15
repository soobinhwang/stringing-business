import { requireAdmin } from "@/lib/auth";
import { getClient } from "@/lib/db";
import { ButtonLink, Card, EmptyState, Page, money } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { JobRow } from "@/components/JobRow";
import { ShareButtons } from "@/components/ShareButtons";

export const dynamic = "force-dynamic";

function InfoIcon({ path, circle }: { path: string; circle?: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="inline -mt-0.5 mr-1.5 text-ink-soft"
    >
      {circle && <circle cx="12" cy="12" r="9" />}
      <path d={path} />
    </svg>
  );
}

const icons = {
  // racquet: angled oval head + handle
  racquet: "M14.5 3a6.5 7.5 0 1 0 0 13 6.5 7.5 0 0 0 0-13 M10 15 L4 21",
  // calendar
  visits: "M4 5h16v16H4z M4 9h16 M8 3v4 M16 3v4",
  // dollar
  owing: "M12 7v10 M15 8.5c-.7-1-1.8-1.5-3-1.5-1.7 0-3 1-3 2.5s1.3 2 3 2.5 3 1 3 2.5-1.3 2.5-3 2.5c-1.2 0-2.3-.5-3-1.5",
};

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
      <Page>
        <h1 className="text-2xl font-bold pt-2">{client.name}</h1>

        <Card className="space-y-1.5">
          <p className="text-sm">
            <InfoIcon path={icons.racquet} />
            <span className="font-semibold">Racquets: </span>
            {racquets.length > 0 ? racquets.map((r) => r.label).join(", ") : "—"}
          </p>
          <p className="text-sm">
            <InfoIcon path={icons.visits} />
            <span className="font-semibold">
              {jobs.length} Visit{jobs.length === 1 ? "" : "s"}
              {visitFrequency(jobs.map((j) => j.job_date)) && ": "}
            </span>
            {visitFrequency(jobs.map((j) => j.job_date))}
          </p>
          <p className="text-sm">
            <InfoIcon path={icons.owing} circle />
            <span className="font-semibold">Owing: </span>
            {unpaidTotal > 0 ? (
              <span className="font-bold text-brand-dark">{money(unpaidTotal)}</span>
            ) : (
              <span className="text-ink-soft">$0</span>
            )}
          </p>
        </Card>

        <div className="grid grid-cols-3 gap-2">
          <ButtonLink href={`/jobs/new?client=${client.id}`} className="!px-2">
            + New job
          </ButtonLink>
          <ShareButtons token={client.share_token} name={client.name} jobs={jobs} />
        </div>

        <h2 className="font-bold">
          History{" "}
          <span className="font-medium text-ink-soft">
            ({jobs.length} job{jobs.length === 1 ? "" : "s"})
          </span>
        </h2>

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
