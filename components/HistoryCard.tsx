"use client";

import { forwardRef, useRef } from "react";
import { toPng } from "html-to-image";
import { Button, formatDate } from "@/components/ui";
import type { JobWithDetails } from "@/lib/types";

export async function saveHistoryPng(node: HTMLElement, name: string) {
  const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: "#fdfbf9" });
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${name.replace(/\s+/g, "-")}-stringing-history.png`;
  a.click();
}

export const HistoryCardView = forwardRef<HTMLDivElement, { name: string; jobs: JobWithDetails[] }>(
  function HistoryCardView({ name, jobs }, ref) {
    return (
      <div ref={ref} className="bg-white border border-line rounded-card overflow-hidden">
        <div className="bg-brand text-white px-5 py-4">
          <p className="text-xs uppercase tracking-wide text-white/80">Stringing history</p>
          <p className="text-xl font-bold">{name}</p>
        </div>

        {jobs.length === 0 ? (
          <p className="text-center text-ink-soft py-8">No stringings yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {jobs.map((j) => (
              <li key={j.id} className="px-5 py-3">
                <p className="font-semibold text-sm">{formatDate(j.job_date)}</p>
                <p className="text-sm text-ink-soft">
                  {[
                    j.racquet_label,
                    j.string_name && `${j.string_name} ${j.gauge ?? ""}`.trim(),
                    j.tension_cross ? `${j.tension_main}/${j.tension_cross} lbs` : `${j.tension_main} lbs`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="px-5 py-3 text-xs text-ink-soft text-center border-t border-line">
          @mins_racquet_stringing · +1 (778) 892-3606
        </div>
      </div>
    );
  }
);

export function HistoryCard({ name, jobs }: { name: string; jobs: JobWithDetails[] }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="space-y-3">
      <HistoryCardView ref={ref} name={name} jobs={jobs} />
      <Button
        variant="secondary"
        className="w-full"
        onClick={() => ref.current && saveHistoryPng(ref.current, name)}
      >
        Save as image
      </Button>
    </div>
  );
}
