"use client";

import { Clock } from "lucide-react";
import { useDemo } from "@/context/demo.context";
import { Card, Page, WebHeader } from "@/components/protected/demo/ui";

export default function AchievementsPage() {
  const { can } = useDemo();
  if (!can("content.manage")) {
    return (
      <Page web>
        <p className="text-sm text-slate-500">You do not have access to website content.</p>
      </Page>
    );
  }

  return (
    <Page web>
      <WebHeader title="Achievements" description="Achievements, badges and numbers shown on the public site" />
      <Card className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#F3EEF9] text-bssc-purple">
          <Clock className="size-6" />
        </span>
        <span className="rounded-full bg-[#F3EEF9] px-3 py-1 text-xs font-semibold text-bssc-purple">
          Coming Soon
        </span>
        <h2 className="text-lg font-semibold text-slate-900">Achievements management is coming soon</h2>
        <p className="max-w-sm text-sm text-slate-500">
          This page is currently under development and will be available in a future update.
        </p>
      </Card>
    </Page>
  );
}
