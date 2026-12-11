"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BellRing, Cake, X } from "lucide-react";
import { GuidelineText, TemplateList } from "@/components/protected/library/library-ui";
import { MembersCard, RecentFeedbackCard } from "@/components/protected/library/unit-ui";
import { birthdaysFromUnit } from "@/components/protected/library/use-birthdays";
import { getOverview } from "@/service/request.service";
import { useUnits } from "@/components/protected/library/use-units";
import { useLibrary } from "@/components/protected/library/use-library";
import { useDemo } from "@/context/demo.context";
import { fmtDate, getUpcomingBirthdays, org } from "@/lib/demo";
import { Avatar, Badge, Card, CardHeadRow, ManagedChip, Page } from "@/components/protected/demo/ui";
import { DeadlineCalendar } from "@/components/protected/demo/deadline-calendar";
import { TopActions } from "@/components/protected/demo/top-actions";
import { DesignTeamCard } from "@/components/protected/ticket/design-team-card";
import { cn } from "@/lib/utils";

const BDAY_PAGE = 10;

export default function DivisionPage() {
  const { division } = useParams<{ division: string }>();
  const { canDivision, canSubdivision, scopes, has } = useDemo();
  const library = useLibrary();
  const units = useUnits();
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [bPage, setBPage] = useState(1);

  const isExternalDiv = division === "external-affairs";
  // Birthdays arrive with the External Affairs unit, the same call as sub-divisions and members.
  const { list: birthdayList, allowed: seeBirthdays } = birthdaysFromUnit(isExternalDiv ? units.find("external-affairs") : undefined);
  const birthdayError = isExternalDiv && units.failed ? "Could not load the birthdays." : "";
  const upcomingBirthdays = useMemo(() => (seeBirthdays ? getUpcomingBirthdays(birthdayList, 366) : []), [seeBirthdays, birthdayList]);
  const bPages = Math.max(1, Math.ceil(upcomingBirthdays.length / BDAY_PAGE));
  const soonBirthdays = useMemo(() => upcomingBirthdays.filter((b) => b.daysUntil <= 7), [upcomingBirthdays]);
  // Events and tickets belong on the home dashboard; here they only show for Team Design Revision.
  const [designMember, setDesignMember] = useState(false);
  useEffect(() => {
    if (!isExternalDiv) return;
    let live = true;
    getOverview().then((o) => { if (live) setDesignMember(o.design.member || o.design.canManage); }).catch(() => undefined);
    return () => { live = false; };
  }, [isExternalDiv]);

  const div = org.divisions.find((d) => d.slug === division);
  if (!div) notFound();
  if (!canDivision(div.slug)) return <Page><p className="text-sm text-slate-500">You do not have access to this division.</p></Page>;

  const isExternal = div.slug === "external-affairs";
  const scope = scopes.find((s) => s.id === div.slug)!;
  // Only the sub-divisions this member may open; the others are hidden.
  const subs = div.subdivisions.filter((s) => canSubdivision(div.slug, s.slug)).map((s) => ({ ...s, unit: units.find(`${div.slug}/${s.slug}`) }));
  const content = library.find(scope.id);
  const unit = units.find(scope.id);
  const num = (v?: number) => (unit && v !== undefined ? v : "-");
  const stats = [
    ["Sub-divisions", num(unit?.subdivisions)],
    ["Members", num(unit?.memberCount)],
    ["Guideline points", num(unit?.guidelinePoints)],
    ["Templates", num(unit?.templates)],
  ];


  const countdownLabel = (days: number) =>
    days === 0 ? "Hari ini!" : days === 1 ? "Besok" : `${days} hari lagi`;

  return (
    <Page>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] leading-7 font-bold break-words text-slate-900 sm:text-[28px] sm:leading-[34px]">{div.name}</h1>
            <Badge tone="violet">Division</Badge>
          </div>
          <p className="text-sm text-slate-500">
            {isExternal
              ? "Birthday alert, schedule, guidelines, templates, and sub-divisions of External Affairs"
              : "Guidelines, templates, and sub-divisions of this division"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ManagedChip />
          {isExternal && <TopActions />}
        </div>
      </div>

      {isExternal && seeBirthdays && soonBirthdays.length > 0 && !alertDismissed && (
        <div
          role="status"
          className="flex items-start gap-3.5 rounded-xl border border-[#CDBBE3] bg-[#F3EEF9] px-5 py-4"
        >
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E4DAF1] text-[#593883]">
            <BellRing className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#593883]">Birthday Alert</span>
              <span className="rounded-full bg-bssc-purple px-2 py-0.5 text-[11px] font-medium text-white">
                {soonBirthdays.length} dalam 7 hari
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-700">
              {soonBirthdays
                .map((b) => `${b.name} (${countdownLabel(b.daysUntil)}, ${fmtDate(b.nextDate, false)})`)
                .join(" · ")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAlertDismissed(true)}
            aria-label="Tutup notifikasi ulang tahun"
            className="text-[#7F5EA9] hover:text-[#593883]"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map(([l, v]) => (
          <Card key={l as string} className="flex flex-col gap-1.5 px-5 py-[18px]">
            <span className="text-[13px] font-medium text-slate-500">{l}</span>
            <span className="text-[24px] leading-[30px] font-bold text-slate-900 sm:text-[28px] sm:leading-[34px]">{v}</span>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {isExternal && seeBirthdays && (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-[18px] pb-3.5">
                <div className="flex items-center gap-2">
                  <Cake className="size-4 text-bssc-purple" />
                  <h2 className="text-base font-semibold text-slate-900">Birthday alert</h2>
                  {upcomingBirthdays.length > 0 && (
                    <span className="rounded-full bg-[#EDE7F6] px-2 py-0.5 text-[11px] leading-[13px] font-medium text-[#593883]">
                      {upcomingBirthdays.length} upcoming
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">Semua yang akan datang</span>
              </div>
              {upcomingBirthdays.slice((Math.min(bPage, bPages) - 1) * BDAY_PAGE, Math.min(bPage, bPages) * BDAY_PAGE).map((b) => {
                const isToday = b.daysUntil === 0;
                const isSoon = b.daysUntil <= 7;
                return (
                  <div key={b.id} className="flex items-center gap-3.5 border-t border-slate-200 px-5 py-3.5">
                    <Avatar name={b.name} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900">{b.name}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {b.subdivision || b.division}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {fmtDate(b.nextDate)} · {b.role}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                        isToday
                          ? "bg-[#EEF5D3] text-[#587012]"
                          : isSoon
                            ? "bg-[#FDF1D8] text-[#9A6410]"
                            : "bg-slate-100 text-slate-600",
                      )}
                    >
                      {countdownLabel(b.daysUntil)}
                    </span>
                  </div>
                );
              })}
              {birthdayError && <div className="border-t border-slate-200 px-5 py-4 text-center text-sm text-red-600" role="alert">{birthdayError}</div>}
              {!upcomingBirthdays.length && !birthdayError && (
                <div className="border-t border-slate-200 px-5 py-6 text-center text-sm text-slate-400">
                  Belum ada tanggal lahir anggota yang terisi.
                </div>
              )}
              {bPages > 1 && (
                <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-3 text-[13px] text-slate-600">
                  <button type="button" disabled={bPage <= 1} onClick={() => setBPage(Math.min(bPage, bPages) - 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Previous</button>
                  <span>Page {Math.min(bPage, bPages)} of {bPages}</span>
                  <button type="button" disabled={bPage >= bPages} onClick={() => setBPage(bPage + 1)} className="font-medium text-bssc-purple disabled:text-slate-300">Next</button>
                </div>
              )}
            </Card>
          )}

          <Card className="overflow-hidden">
            <CardHeadRow title="Division guidelines" />
            <GuidelineText scope={content} loading={library.loading} />
          </Card>
          <Card className="overflow-hidden">
            <CardHeadRow title="Division templates" />
            <TemplateList scopeId={scope.id} scope={content} loading={library.loading} />
          </Card>
          {isExternal && <RecentFeedbackCard />}
        </div>

        <div className="flex w-full shrink-0 xl:w-[400px] flex-col gap-6">
          {isExternal && (
            <DeadlineCalendar
              title="External Affairs schedule"
              showBirthdays
              work={designMember ? "design" : "none"}
            />
          )}
          {isExternal && <DesignTeamCard />}
          <MembersCard unit={unit} loading={units.loading} />
          <Card className="overflow-hidden">
            <CardHeadRow title="Sub-divisions" />
            {subs.map((s) => (
              <div key={s.slug} className="flex items-center gap-3 border-t border-slate-200 px-5 py-4">
                <div className="flex flex-1 flex-col gap-0.5">
                  <span className="text-[15px] leading-[18px] font-semibold text-slate-900">{s.name}</span>
                  <span className="text-xs text-slate-500">{s.unit?.memberCount ?? "-"} members, {s.unit?.guidelinePoints ?? "-"} guideline points, {s.unit?.templates ?? "-"} templates</span>
                </div>
                <Link href={`/dashboard/${div.slug}/${s.slug}`} className="flex items-center gap-1 text-[13px] font-medium text-bssc-purple">Open<ArrowRight className="size-3.5" /></Link>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </Page>
  );
}
