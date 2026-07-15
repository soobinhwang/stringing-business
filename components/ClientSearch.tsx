"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Card, EmptyState, Input, formatDate } from "@/components/ui";

type Row = {
  id: string;
  name: string;
  phone: string | null;
  job_count: number;
  last_job: string | null;
};

export function ClientSearch({ clients }: { clients: Row[] }) {
  const [q, setQ] = useState("");
  const filtered = clients.filter((c) =>
    `${c.name} ${c.phone ?? ""}`.toLowerCase().includes(q.toLowerCase().trim())
  );
  return (
    <div className="space-y-3">
      <p className="font-bold">
        {clients.length} client{clients.length === 1 ? "" : "s"}
      </p>
      <Input
        type="search"
        placeholder="Search clients…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="!rounded-full"
      />
      {filtered.length === 0 && (
        <EmptyState>{clients.length === 0 ? "No clients yet — add your first one." : "No match."}</EmptyState>
      )}
      <div className="space-y-2">
        {filtered.map((c) => (
          <Link key={c.id} href={`/clients/${c.id}`} className="block">
            <Card className="flex items-center justify-between gap-3 active:bg-peach-soft">
              <div>
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-ink-soft">
                  {c.job_count} job{c.job_count === 1 ? "" : "s"}
                  {c.last_job && ` · last ${formatDate(c.last_job)}`}
                </p>
              </div>
              {c.job_count === 0 && <Badge>new</Badge>}
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
