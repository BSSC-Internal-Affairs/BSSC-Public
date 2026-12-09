import { inter } from "@/components/protected/demo/font";

// Login background matches the dashboard (slate-50), as in the Figma login screen.
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.className} flex min-h-screen w-full items-center justify-center bg-slate-50 p-4`}>{children}</div>;
}
