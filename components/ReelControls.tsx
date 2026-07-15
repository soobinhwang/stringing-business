"use client";

import { useState, useTransition } from "react";
import { addReelAction, setReelRetiredAction } from "@/app/actions";
import { Button, Card, Field, Input, Select } from "@/components/ui";
import type { CatalogString } from "@/lib/types";

export function AddReelForm({ catalog }: { catalog: CatalogString[] }) {
  const [pick, setPick] = useState("");
  const picked = catalog.find((c) => c.id === pick);

  return (
    <Card>
      <form action={addReelAction} className="space-y-4">
        <Field label="String">
          <Select value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Custom / not in list…</option>
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.gauge}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name">
            <Input name="string_name" required defaultValue={picked?.name ?? ""} key={`n-${pick}`} placeholder="String name" />
          </Field>
          <Field label="Gauge">
            <Input name="gauge" defaultValue={picked?.gauge ?? ""} key={`g-${pick}`} placeholder="1.25mm (16L)" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Reel cost ($)">
            <Input name="cost" type="number" inputMode="decimal" step="0.01" min="0" required placeholder="e.g., 180" />
          </Field>
          <Field label="Jobs per reel">
            <Input name="est_jobs" type="number" min="1" defaultValue={17} required />
          </Field>
        </div>
        <Button type="submit" className="w-full">
          Save reel
        </Button>
      </form>
    </Card>
  );
}

export function RetireReelButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      className="font-semibold text-brand disabled:opacity-50"
      disabled={pending}
      onClick={() => {
        if (confirm("Mark this reel as finished?")) start(() => setReelRetiredAction(id, true));
      }}
    >
      Mark finished
    </button>
  );
}
