import { requireAdmin } from "@/lib/auth";
import { listCatalog } from "@/lib/db";
import { Page, PageHeader } from "@/components/ui";
import { BottomNav } from "@/components/BottomNav";
import { AddReelForm } from "@/components/ReelControls";

export const dynamic = "force-dynamic";

export default async function NewReelPage() {
  await requireAdmin();
  const catalog = await listCatalog();
  return (
    <>
      <PageHeader title="Add reel" subtitle="New 200m reel" />
      <Page>
        <AddReelForm catalog={catalog} />
      </Page>
      <BottomNav />
    </>
  );
}
