"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DemoProvider, useDemo } from "@/context/demo.context";
import { DemoSidebar } from "./demo-sidebar";
import { MobileNav } from "./mobile-nav";
import { inter } from "./font";
import { ApiConnecting } from "@/components/api-connecting";

function Gate({ children }: { children: React.ReactNode }) {
  const { ready, user, apiDown } = useDemo();
  const router = useRouter();
  useEffect(() => { if (ready && !user) router.replace("/login"); }, [ready, user, router]);
  if (apiDown) return <ApiConnecting fullScreen />;
  if (!ready || !user) return null;
  return (
    <div className={`${inter.className} flex min-h-screen bg-slate-50 text-slate-900`}>
      <DemoSidebar />
      <MobileNav />
      {/* Below lg the fixed top bar (56px) and bottom nav (64px) take space; keep both clear of the content, incl. iOS safe areas. */}
      <main className="min-w-0 flex-1 pt-[calc(3.5rem+env(safe-area-inset-top))] pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pt-0 lg:pb-0">{children}</main>
    </div>
  );
}

export function DemoShell({ children }: { children: React.ReactNode }) {
  return <DemoProvider><Gate>{children}</Gate></DemoProvider>;
}
