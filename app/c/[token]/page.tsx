import { notFound } from "next/navigation";
import { getClientByToken } from "@/lib/db";
import { HistoryCard } from "@/components/HistoryCard";

export const dynamic = "force-dynamic";

export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await getClientByToken(token);
  if (!data) notFound();

  return (
    <main className="max-w-lg mx-auto w-full px-4 py-6 flex-1">
      <HistoryCard name={data.client.name} jobs={data.jobs} />
      <p className="text-center text-xs text-ink-soft mt-4">
        This page always shows your latest stringing history.
      </p>
    </main>
  );
}
