"use client";

import { notFound, useParams } from "next/navigation";
import { useDemo } from "@/context/demo.context";
import { org } from "@/lib/demo";
import { BackCrumb, Badge, Card, CardHeadRow, DownloadLink, FileRow, ManagedChip, Page } from "@/components/protected/demo/ui";

export default function SubdivisionPage() {
  const { division, subdivision } = useParams<{ division: string; subdivision: string }>();
  const { canSubdivision, scopes } = useDemo();
  const div = org.divisions.find((d) => d.slug === division);
  const sub = div?.subdivisions.find((s) => s.slug === subdivision);
  if (!div || !sub) notFound();
  if (!canSubdivision(div.slug, sub.slug)) return <Page><p className="text-sm text-slate-500">You do not have access to this sub-division.</p></Page>;
  const scope = scopes.find((s) => s.id === `${div.slug}/${sub.slug}`)!;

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
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <Card className="min-w-0 flex-1 overflow-hidden">
          <CardHeadRow title={scope.guidelineTitle} />
          {scope.sections.map((s) => (
            <div key={s.title} className="flex flex-col gap-3 border-t border-slate-200 px-5 pt-4 pb-6">
              <h3 className="text-[15px] leading-[18px] font-semibold text-slate-900">{s.title}</h3>
              {s.lines.map((l) => (
                <div key={l} className="flex gap-2.5 text-sm leading-[17px]"><span className="text-slate-500">-</span><span className="text-slate-700">{l}</span></div>
              ))}
            </div>
          ))}
        </Card>
        <Card className="w-full shrink-0 xl:w-[420px] overflow-hidden">
          <CardHeadRow title={`${sub.name} templates`} />
          {scope.templates.map((t) => <FileRow key={t.name} name={t.name} updated={t.updated} action={<DownloadLink />} />)}
        </Card>
      </div>
    </Page>
  );
}
