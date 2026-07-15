import { requireAdmin } from "@/lib/auth";
import { addClientAction } from "@/app/actions";
import { Button, Card, Field, Input, Page, PageHeader, Textarea } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";

export default async function NewClientPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add client" />
      <Page>
        <Card>
          <form action={addClientAction} className="space-y-4">
            <Field label="Name">
              <Input name="name" required autoFocus placeholder="e.g., Alex Kim" />
            </Field>
            <Field label="Phone (optional)">
              <Input name="phone" type="tel" placeholder="e.g., 604-555-0123" />
            </Field>
            <Field label="Notes (optional)">
              <Textarea name="notes" rows={2} placeholder="e.g., prefers 9pm pickup" />
            </Field>
            <Button type="submit" className="w-full">
              Save client
            </Button>
          </form>
        </Card>
      </Page>
      <BottomNav />
    </>
  );
}
