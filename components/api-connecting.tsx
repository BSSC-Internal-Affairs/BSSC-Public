import { Loader2 } from "lucide-react";

// Shown instead of the page while the API cannot be reached. The caller keeps retrying in the background.
export function ApiConnecting({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div role="status" className={`flex w-full flex-col items-center justify-center gap-3 text-center ${fullScreen ? "min-h-screen bg-slate-50" : "py-16"}`}>
      <Loader2 className="size-7 animate-spin text-slate-400" aria-hidden />
      <p className="text-sm font-medium text-slate-700">Connecting to API…</p>
      <p className="max-w-xs text-xs text-slate-500">Server belum bisa dihubungi. Halaman akan terbuka otomatis begitu tersambung.</p>
    </div>
  );
}
