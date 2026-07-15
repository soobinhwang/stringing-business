"use client";

import { useTransition } from "react";
import { markAllPaidAction } from "@/app/actions";
import { Card, formatDate, money } from "@/components/ui";

type UnpaidJob = { id: string; client_name: string; job_date: string; price: number };

export function UnpaidSummary({ jobs }: { jobs: UnpaidJob[] }) {
  const [pending, start] = useTransition();
  const total = jobs.reduce((s, j) => s + Number(j.price), 0);

  return (
    <Card className="space-y-2 !border-brand/30 bg-peach-soft">
      <div className="flex items-center justify-between">
        <p className="font-bold text-sm">
          Unpaid <span className="font-medium text-ink-soft">({jobs.length})</span>
        </p>
        <p className="font-bold text-brand-dark">{money(total)}</p>
      </div>
      <ul className="space-y-1">
        {jobs.map((j) => (
          <li key={j.id} className="flex items-center justify-between text-sm text-ink-soft">
            <span>
              {j.client_name} · {formatDate(j.job_date)}
            </span>
            <span>{money(Number(j.price))}</span>
          </li>
        ))}
      </ul>
      <button
        className="w-full text-center font-semibold text-paid text-sm py-1.5 rounded-full bg-paid/10 disabled:opacity-50"
        disabled={pending}
        onClick={() => {
          if (confirm(`Mark all ${jobs.length} unpaid jobs as paid?`)) start(() => markAllPaidAction());
        }}
      >
        {pending ? "Resolving…" : "All resolved"}
      </button>
    </Card>
  );
}
