import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/portal/actions";
import { History } from "@/components/portal/history";
import { IdleLogout } from "@/components/portal/idle-logout";
import { Overview } from "@/components/portal/overview";
import { PortalTabs, toPortalView, type PortalView } from "@/components/portal/portal-tabs";
import { RecordingForm } from "@/components/portal/recording-form";
import { RecordingRules } from "@/components/portal/recording-rules";
import { RecordingsTable } from "@/components/portal/recordings-table";
import { SampleDataForm } from "@/components/portal/sample-data-form";
import { WithdrawForm } from "@/components/portal/withdraw-form";
import { Button } from "@/components/ui/button";
import { requirePortalSession } from "@/lib/portal/auth";
import { getDashboard } from "@/lib/portal/service";
import { getPortalBackend } from "@/lib/portal/store";

export const metadata: Metadata = {
  title: "Portal Data Klinis",
  robots: { index: false },
};

function AddData() {
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_21rem] lg:gap-16">
      <RecordingForm />
      <aside className="space-y-10 max-lg:order-first">
        <SampleDataForm />
        <RecordingRules />
      </aside>
    </div>
  );
}

type PortalPageProps = { searchParams: Promise<{ bagian?: string | string[] }> };

export default async function PortalPage({ searchParams }: PortalPageProps) {
  const session = await requirePortalSession();
  const [{ bagian }, dashboard] = await Promise.all([searchParams, getDashboard()]);
  const view = toPortalView(bagian);
  const storageLabel = getPortalBackend() === "supabase" ? "Supabase" : "komputer ini (mode pengembangan)";

  const content: Record<PortalView, React.ReactNode> = {
    ringkasan: <Overview dashboard={dashboard} />,
    tambah: <AddData />,
    data: (
      <div className="space-y-12">
        <RecordingsTable recordings={dashboard.recordings} storageLabel={storageLabel} />
        <WithdrawForm />
      </div>
    ),
    riwayat: <History proposals={dashboard.proposals} versions={dashboard.versions} audit={dashboard.audit} />,
  };

  return (
    <div className="flex-1 bg-white">
      <IdleLogout />
      <div className="container-page py-8 sm:py-12">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-title">Portal Data Klinis</h1>
            <p className="mt-1 truncate text-muted">{session.email}</p>
          </div>
          <form action={signOutAction}>
            <Button type="submit" variant="secondary" size="sm">
              <LogOut />
              Keluar
            </Button>
          </form>
        </header>

        <div className="mt-7 sm:mt-9">
          <PortalTabs
            current={view}
            hasPendingProposal={dashboard.proposals.some((proposal) => proposal.status === "pending")}
          />
        </div>

        <div key={view} className="animate-rise pt-8 pb-10 sm:pt-12">
          {content[view]}
        </div>
      </div>
    </div>
  );
}
