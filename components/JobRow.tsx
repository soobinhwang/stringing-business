"use client";

import { useState, useTransition } from "react";
import { deleteJobAction, markJobPaidAction } from "@/app/actions";
import { Badge, Card, Select, formatDate, money } from "@/components/ui";
import { PAYMENT_METHODS } from "@/lib/types";
import type { JobWithDetails } from "@/lib/types";

export function JobRow({ job }: { job: JobWithDetails }) {
  const [pending, start] = useTransition();
  const [marking, setMarking] = useState(false);
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0]);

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

      <div className="flex items-center gap-2 text-sm">
        <p className="font-bold text-base">{money(Number(job.price))}</p>
        <Badge tone={job.paid ? "paid" : "unpaid"}>
          {job.paid ? job.payment_method ?? "Paid" : "Unpaid"}
        </Badge>
        <span className="flex-1" />
        {!job.paid &&
          (marking ? (
            <span className="flex items-center gap-2">
              <Select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="!py-1.5 !px-3 !w-auto text-sm"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </Select>
              <button
                className="font-semibold text-paid disabled:opacity-50"
                disabled={pending}
                onClick={() => start(() => markJobPaidAction(job.id, job.client_id, method))}
              >
                Confirm
              </button>
              <button className="text-ink-soft" onClick={() => setMarking(false)}>
                Cancel
              </button>
            </span>
          ) : (
            <button className="font-semibold text-paid" onClick={() => setMarking(true)}>
              Mark paid
            </button>
          ))}
      </div>
    </Card>
  );
}
