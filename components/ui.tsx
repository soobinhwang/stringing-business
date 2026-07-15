import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/* ── Buttons ── */

const buttonStyles = {
  primary:
    "bg-brand text-white font-semibold rounded-full px-5 py-3 active:bg-brand-dark disabled:opacity-50",
  secondary:
    "bg-peach text-brand-dark font-semibold rounded-full px-5 py-3 active:bg-peach-soft",
  ghost:
    "text-brand font-semibold rounded-full px-4 py-2 active:bg-peach-soft",
} as const;

type Variant = keyof typeof buttonStyles;

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={cx(buttonStyles[variant], "text-center", className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={cx(buttonStyles[variant], "inline-block text-center", className)} {...props} />;
}

/* ── Surfaces ── */

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cx("bg-white border border-line rounded-card p-4", className)}>{children}</div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="bg-brand text-white px-4 pt-6 pb-5">
      <div className="max-w-lg mx-auto flex items-center justify-between gap-3 min-h-16">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-sm text-white/85 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children && <div className="max-w-lg mx-auto mt-3">{children}</div>}
    </header>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main className="max-w-lg mx-auto w-full px-4 py-4 pb-28 space-y-4 flex-1">{children}</main>;
}

/* ── Badges ── */

const badgeStyles = {
  paid: "bg-paid/10 text-paid",
  unpaid: "bg-brand/10 text-brand-dark",
  warn: "bg-warn-bg text-warn",
  neutral: "bg-peach-soft text-ink-soft",
} as const;

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeStyles; children: ReactNode }) {
  return (
    <span className={cx("inline-block text-xs font-semibold rounded-full px-2.5 py-1", badgeStyles[tone])}>
      {children}
    </span>
  );
}

/* ── Form fields ── */

export function Field({ label, children }: { label: string; children: ReactNode }) {
  const match = label.match(/^(.*?)\s*(\(.+\))$/);
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">
        {match ? (
          <>
            {match[1]} <span className="font-medium text-ink-soft">{match[2]}</span>
          </>
        ) : (
          label
        )}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full bg-white border border-line rounded-xl px-4 py-3 text-base outline-none focus:border-brand";

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cx(inputClass, props.className)} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cx(inputClass, "appearance-none", props.className)} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={cx(inputClass, props.className)} />;
}

/* ── Misc ── */

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="text-center text-ink-soft py-8">{children}</p>;
}

export function money(n: number) {
  return `$${Number(n) % 1 === 0 ? Number(n) : Number(n).toFixed(2)}`;
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
