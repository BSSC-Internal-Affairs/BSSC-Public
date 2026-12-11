"use client";

import { notFound, useParams } from "next/navigation";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { GuidelineText, TemplateList } from "@/components/protected/library/library-ui";
import { MembersCard, RecentFeedbackCard } from "@/components/protected/library/unit-ui";
import { useUnits } from "@/components/protected/library/use-units";
import { useLibrary } from "@/components/protected/library/use-library";
import { BackCrumb, Badge, Card, CardHeadRow, ManagedChip, Page } from "@/components/protected/demo/ui";

export default function SubdivisionPage() {
  const { division, subdivision } = useParams<{ division: string; subdivision: string }>();
  const { canSubdivision, scopes } = useDemo();
  const library = useLibrary();
  const units = useUnits();
  const div = org.divisions.find((d) => d.slug === division);
  const sub = div?.subdivisions.find((s) => s.slug === subdivision);
  if (!div || !sub) notFound();
  if (!canSubdivision(div.slug, sub.slug)) return <Page><p className="text-sm text-slate-500">You do not have access to this sub-division.</p></Page>;
  const scope = scopes.find((s) => s.id === `${div.slug}/${sub.slug}`)!;
  const content = library.find(scope.id);
  const unit = units.find(scope.id);
  const stat = (v?: number) => (unit && v !== undefined ? v : "-");

  return (
    <Page>
      <BackCrumb items={[{ label: div.name, href: `/dashboard/${div.slug}` }, { label: sub.name }]} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[28px] sm:leading-[34px]">{sub.name}</h1>
            <Badge tone="slate" className="text-slate-600">Sub-division of {div.name}</Badge>
          </div>
          <p className="text-sm text-slate-500">Guideline and templates for this sub-division</p>
        </div>
        <ManagedChip />
      </div>
      {library.error && <p className="text-sm text-red-600" role="alert">{library.error}</p>}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {([["Members", unit?.memberCount], ["Guideline points", unit?.guidelinePoints], ["Templates", unit?.templates]] as const).map(([l, v]) => (
          <Card key={l} className="flex flex-col gap-1.5 px-5 py-[18px]">
            <span className="text-[13px] font-medium text-slate-500">{l}</span>
            <span className="text-[24px] leading-[30px] font-bold text-slate-900 sm:text-[28px] sm:leading-[34px]">{stat(v)}</span>
          </Card>
        ))}
      </div>
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <CardHeadRow title={scope.guidelineTitle} />
          <GuidelineText scope={content} loading={library.loading} />
        </Card>
        <div className="flex w-full shrink-0 flex-col gap-6 xl:w-[420px]">
        {sub.slug === "partnership" && <RecentFeedbackCard />}
        <MembersCard unit={unit} loading={units.loading} />
        <Card className="overflow-hidden">
          <CardHeadRow title={`${sub.name} templates`} />
          <TemplateList scopeId={scope.id} scope={content} loading={library.loading} />
        </Card>
        </div>
      </div>
    </Page>
  );
}
