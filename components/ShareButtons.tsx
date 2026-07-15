"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui";
import { HistoryCardView, saveHistoryPng } from "@/components/HistoryCard";
import type { JobWithDetails } from "@/lib/types";

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="inline -mt-0.5 mr-1.5">
      <path d="M12 3v12" />
      <path d="M8 7l4-4 4 4" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

export function ShareButtons({ token, name, jobs }: { token: string; name: string; jobs: JobWithDetails[] }) {
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  async function share() {
    const url = `${window.location.origin}/c/${token}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} — stringing history`, url });
      } catch {
        // user closed the share sheet
      }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function saveImage() {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      await saveHistoryPng(cardRef.current, name);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={share}>
          <ShareIcon />
          {copied ? "Link copied ✓" : "Share with client"}
        </Button>
        <Button variant="secondary" className="flex-1" onClick={saveImage} disabled={saving}>
          {saving ? "Saving…" : "Save image"}
        </Button>
      </div>
      {/* Rendered off-screen: source for the instant PNG download */}
      <div aria-hidden className="fixed -left-[9999px] top-0 w-96">
        <HistoryCardView ref={cardRef} name={name} jobs={jobs} />
      </div>
    </>
  );
}
