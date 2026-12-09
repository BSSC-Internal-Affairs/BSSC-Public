"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DemoProvider, useDemo } from "@/context/demo.context";
import { DemoSidebar } from "./demo-sidebar";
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
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

export function DemoShell({ children }: { children: React.ReactNode }) {
  return <DemoProvider><Gate>{children}</Gate></DemoProvider>;
}
