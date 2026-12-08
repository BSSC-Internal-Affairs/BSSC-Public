import { DemoShell } from "@/components/protected/demo/demo-shell";

// Demo shell: sidebar + session from the dummy data (see context/demo.context.tsx).
export default function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <DemoShell>{children}</DemoShell>;
}
