"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions";
import { Button, Card, Input } from "@/components/ui";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, { error: undefined } as { error?: string });
  return (
    <main className="flex-1 flex items-center justify-center px-4 bg-peach-soft">
      <Card className="w-full max-w-sm space-y-4 text-center">
        <div>
          <h1 className="text-xl font-bold">Min&apos;s Racquet Stringing</h1>
          <p className="text-sm text-ink-soft mt-1">Enter the admin password once — this device stays signed in.</p>
        </div>
        <form action={action} className="space-y-3">
          <Input type="password" name="password" placeholder="Password" autoFocus required />
          {state.error && <p className="text-sm font-semibold text-brand">{state.error}</p>}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Checking…" : "Sign in"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
