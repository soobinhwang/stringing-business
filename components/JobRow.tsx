"use client";

import { useTransition } from "react";
import { deleteJobAction, updateJobPaymentAction } from "@/app/actions";
import { Card, formatDate, money } from "@/components/ui";
import { PAYMENT_METHODS } from "@/lib/types";
import type { JobWithDetails } from "@/lib/types";

export function JobRow({ job }: { job: JobWithDetails }) {
  const [pending, start] = useTransition();

  const tension = job.tension_cross
    ? `${job.tension_main}/${job.tension_cross} lbs`
    : `${job.tension_main} lbs`;

  return (
    <Card className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{formatDate(job.job_date)}</p>
          <p className="text-sm text-ink-soft">
            {[job.racquet_label, job.string_name && `${job.string_name} ${job.gauge ?? ""}`.trim(), tension]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {job.notes && <p className="text-sm text-ink-soft italic mt-1">{job.notes}</p>}
        </div>
        <button
          aria-label="Delete job"
          className="text-ink-soft p-1 -m-1 shrink-0 disabled:opacity-50"
          disabled={pending}
          onClick={() => {
            if (confirm("Delete this job?")) start(() => deleteJobAction(job.id, job.client_id));
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            <path d="M10 11v6M14 11v6" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <p className="font-bold">{money(Number(job.price))}</p>
        <span className="relative inline-flex items-center">
          <select
            value={job.paid ? job.payment_method ?? PAYMENT_METHODS[0] : ""}
            disabled={pending}
            onChange={(e) => {
              const m = e.target.value;
              start(() => updateJobPaymentAction(job.id, job.client_id, m || null));
            }}
            className={`appearance-none text-xs font-semibold rounded-full pl-2.5 pr-6 py-1 disabled:opacity-50 ${
              job.paid ? "bg-paid/10 text-paid" : "bg-brand/10 text-brand-dark"
            }`}
          >
            <option value="">Unpaid</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`absolute right-2 pointer-events-none ${job.paid ? "text-paid" : "text-brand-dark"}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
    </Card>
  );
}
