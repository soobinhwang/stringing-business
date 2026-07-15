"use client";

import { useMemo, useState } from "react";
import { addJobAction } from "@/app/actions";
import { Button, Card, Field, Input, Select } from "@/components/ui";
import { LABOR_PRICE, PAYMENT_METHODS } from "@/lib/types";
import { RACQUET_CATALOG } from "@/lib/racquet-catalog";
import type { CatalogString, Racquet, ReelWithUsage } from "@/lib/types";

const TENSIONS = Array.from({ length: 31 }, (_, i) => 35 + i);

function SuggestionList({
  items,
  onPick,
  children,
}: {
  items: { key: string; label: string }[];
  onPick: (key: string, label: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="absolute z-10 inset-x-0 top-full mt-1 bg-white border border-line rounded-xl overflow-hidden shadow-lg max-h-64 overflow-y-auto">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className="block w-full text-left px-4 py-3 active:bg-peach-soft border-b border-line last:border-b-0"
          onClick={() => onPick(item.key, item.label)}
        >
          {item.label}
        </button>
      ))}
      {children}
    </div>
  );
}

export type LastJob = {
  racquet_id: string | null;
  reel_id: string | null;
  tension_main: number;
  tension_cross: number | null;
  price: number;
};

type Props = {
  clients: { id: string; name: string }[];
  racquets: Racquet[];
  reels: ReelWithUsage[];
  catalog: CatalogString[];
  lastJobs: Record<string, LastJob>;
  presetClientId?: string;
};

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function JobForm({ clients, racquets, reels, catalog, lastJobs, presetClientId }: Props) {
  const activeReels = reels.filter((r) => !r.retired);
  const [clientId, setClientId] = useState(presetClientId ?? "");
  const [query, setQuery] = useState(clients.find((c) => c.id === presetClientId)?.name ?? "");
  const [newClient, setNewClient] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const last = clientId ? lastJobs[clientId] : undefined;

  const [racquetLabel, setRacquetLabel] = useState(
    racquets.find((r) => r.id === last?.racquet_id)?.label ?? ""
  );
  const [reelId, setReelId] = useState(last?.reel_id ?? "");
  const [tension, setTension] = useState(last?.tension_main ?? 50);
  const [tensionCross, setTensionCross] = useState(last?.tension_cross ?? last?.tension_main ?? 48);
  const [price, setPrice] = useState<string>(last ? String(last.price) : "");
  const [paidMethod, setPaidMethod] = useState("");

  const clientRacquets = useMemo(
    () => racquets.filter((r) => r.client_id === clientId),
    [racquets, clientId]
  );

  const [racquetListOpen, setRacquetListOpen] = useState(false);
  const racquetSuggestions = useMemo(() => {
    const all = [...new Set([...clientRacquets.map((r) => r.label), ...RACQUET_CATALOG])];
    const q = racquetLabel.toLowerCase().trim();
    const filtered = q ? all.filter((l) => l.toLowerCase().includes(q)) : all;
    // hide the list when the typed value is already an exact pick
    if (filtered.length === 1 && filtered[0].toLowerCase() === q) return [];
    return filtered.slice(0, 30);
  }, [clientRacquets, racquetLabel]);

  function reelPrice(reel: ReelWithUsage | undefined): string {
    if (!reel) return "";
    const hit = catalog.find((c) => c.name === reel.string_name && c.gauge === (reel.gauge ?? ""));
    return hit ? String(Number(hit.price) + LABOR_PRICE) : "";
  }

  function onClientChange(id: string) {
    setClientId(id);
    const lj = lastJobs[id];
    setRacquetLabel(racquets.find((r) => r.id === lj?.racquet_id)?.label ?? "");
    if (lj) {
      setReelId(lj.reel_id && activeReels.some((r) => r.id === lj.reel_id) ? lj.reel_id : "");
      setTension(lj.tension_main);
      setTensionCross(lj.tension_cross ?? lj.tension_main);
      setPrice(String(lj.price));
    }
  }

  function onReelChange(id: string) {
    setReelId(id);
    const p = reelPrice(activeReels.find((r) => r.id === id));
    if (p) setPrice(p);
  }

  return (
    <Card>
      <form action={addJobAction} className="space-y-4">
        <Field label="Client">
          <div className="relative">
            <Input
              value={query}
              placeholder="Type a name…"
              autoComplete="off"
              onChange={(e) => {
                setQuery(e.target.value);
                setClientId("");
                setNewClient(false);
                setListOpen(true);
              }}
              onFocus={() => setListOpen(true)}
              onBlur={() => setTimeout(() => setListOpen(false), 150)}
            />
            <input type="hidden" name="client_id" value={clientId} />
            <input type="hidden" name="new_client" value={newClient ? query.trim() : ""} />
            {listOpen && !newClient && (
              <SuggestionList
                items={
                  clientId
                    ? clients.map((c) => ({ key: c.id, label: c.name }))
                    : clients
                        .filter((c) => c.name.toLowerCase().includes(query.toLowerCase().trim()))
                        .map((c) => ({ key: c.id, label: c.name }))
                }
                onPick={(key, label) => {
                  onClientChange(key);
                  setQuery(label);
                  setListOpen(false);
                }}
              >
                {query.trim() && !clientId && !clients.some((c) => c.name.toLowerCase() === query.toLowerCase().trim()) && (
                  <button
                    type="button"
                    className="block w-full text-left px-4 py-3 font-semibold text-brand active:bg-peach-soft"
                    onClick={() => {
                      setNewClient(true);
                      setListOpen(false);
                    }}
                  >
                    + Add “{query.trim()}” as new client
                  </button>
                )}
              </SuggestionList>
            )}
            {newClient && (
              <p className="text-sm text-paid font-semibold mt-1.5">
                “{query.trim()}” will be added as a new client
              </p>
            )}
          </div>
        </Field>

        <Field label="Racquet">
          <div className="relative">
            <Input
              name="racquet_label"
              value={racquetLabel}
              onChange={(e) => {
                setRacquetLabel(e.target.value);
                setRacquetListOpen(true);
              }}
              onFocus={() => setRacquetListOpen(true)}
              onBlur={() => setTimeout(() => setRacquetListOpen(false), 150)}
              placeholder="e.g., Yonex EZONE 98"
              autoComplete="off"
            />
            {racquetListOpen && racquetSuggestions.length > 0 && (
              <SuggestionList
                items={racquetSuggestions.map((label) => ({ key: label, label }))}
                onPick={(_key, label) => {
                  setRacquetLabel(label);
                  setRacquetListOpen(false);
                }}
              />
            )}
          </div>
        </Field>

        <Field label="String">
          <Select name="reel_id" required value={reelId} onChange={(e) => onReelChange(e.target.value)}>
            <option value="" disabled>
              Select string…
            </option>
            {activeReels.map((r) => (
              <option key={r.id} value={r.id}>
                {r.string_name} {r.gauge ?? ""} · {Math.max(r.est_jobs - r.jobs_used, 0)} left
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Mains (lbs)">
            <Select name="tension_main" value={tension} onChange={(e) => setTension(Number(e.target.value))}>
              {TENSIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Crosses (lbs)">
            <Select name="tension_cross" value={tensionCross} onChange={(e) => setTensionCross(Number(e.target.value))}>
              {TENSIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Price">
            <Input
              name="price"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder={`string + $${LABOR_PRICE} labour`}
            />
          </Field>
          <Field label="Date">
            <Input name="job_date" type="date" defaultValue={today()} required />
          </Field>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-semibold text-ink">Payment</span>
          <div className="grid grid-cols-4 gap-2">
            {["Unpaid", ...PAYMENT_METHODS].map((m) => {
              const selected = m === "Unpaid" ? paidMethod === "" : paidMethod === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaidMethod(m === "Unpaid" ? "" : m)}
                  className={`rounded-full py-2.5 text-sm font-semibold border ${
                    selected ? "bg-brand text-white border-brand" : "bg-white text-ink-soft border-line"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
          <input type="hidden" name="paid" value={paidMethod ? "on" : ""} />
          <input type="hidden" name="payment_method" value={paidMethod} />
        </div>

        <Field label="Notes (optional)">
          <Input name="notes" placeholder="e.g., grommet worn on 3 o'clock" />
        </Field>

        <Button type="submit" className="w-full" disabled={!clientId && !newClient}>
          Save job
        </Button>
      </form>
    </Card>
  );
}
