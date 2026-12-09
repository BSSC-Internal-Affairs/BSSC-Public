"use client"
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { API_CONFIGURED } from "@/lib/demo";
import { apiErrorMessage } from "@/lib/api-error";
import { validateEmail } from "@/lib/utils";
import { login } from "@/service/auth.service";
import { pingApi, API_RETRY_MS } from "@/lib/api-health";
import { ApiConnecting } from "@/components/api-connecting";

const input = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple focus:ring-2 focus:ring-bssc-purple/20";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [show, setShow] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const router = useRouter();
    const [apiUp, setApiUp] = useState(false);

    // Wait for the API before showing the form; keep retrying while it is unreachable.
    useEffect(() => {
        if (!API_CONFIGURED) return;
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const check = async () => {
            const ok = await pingApi();
            if (cancelled) return;
            if (ok) setApiUp(true); else timer = setTimeout(check, API_RETRY_MS);
        };
        void check();
        return () => { cancelled = true; if (timer) clearTimeout(timer); };
    }, []);

    // Shown after a password reset (the forgot-password page redirects here with ?reset=1).
    useEffect(() => {
        if (new URLSearchParams(window.location.search).get("reset") === "1") {
            setNotice("Password berhasil diubah. Silakan login dengan password baru.");
        }
    }, []);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setNotice("");
        if (!API_CONFIGURED) return;
        if (!validateEmail(email.trim()) || !password) {
            setError("Isi email dan password dengan benar.");
            return;
        }
        setSubmitting(true);
        try {
            // POST /api/auth/login sets the HttpOnly refresh cookie (the saved session) and returns the
            // access token; login() then loads the profile (role, division, permissions).
            await login(email.trim(), password);
            router.replace("/dashboard");
        } catch (err) {
            setError(apiErrorMessage(err, "Login gagal, coba lagi."));
            setSubmitting(false);
        }
    }

    if (API_CONFIGURED && !apiUp) return <ApiConnecting />;

    return (
        <div className="flex w-[420px] max-w-full flex-col items-center gap-5">
            <div
                className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white"
                style={{ boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06), 0 12px 32px rgba(15, 23, 42, 0.08)" }}
            >
                <div className="flex h-1.5 w-full">
                    <span className="flex-1 bg-bssc-yellow" /><span className="flex-1 bg-bssc-blue" />
                    <span className="flex-1 bg-bssc-green" /><span className="flex-1 bg-bssc-purple" />
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col p-8" noValidate>
                    <div className="flex flex-col items-center gap-1.5">
                        <div className="flex items-center gap-2.5">
                            <Image src="/images/Logo_BSSC-Puzzle_Transparent.png" alt="BSSC" width={48} height={48} className="size-12 object-contain" />
                            <span className="text-xl font-bold text-slate-900">BSSC</span>
                        </div>
                        <div className="h-2.5" />
                        <h1 className="text-2xl leading-[29px] font-semibold text-slate-900">Welcome back</h1>
                        <p className="text-sm text-slate-500">Log in with your BSSC account.</p>
                    </div>

                    <div className="mt-7 flex flex-col gap-1.5">
                        <label htmlFor="email" className="text-sm font-medium text-slate-700">Email</label>
                        <input id="email" name="email" type="email" autoComplete="username" className={input} placeholder="name@bssc.id" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="mt-4 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                            <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
                                <Link href="/forgot-password" className="text-xs font-medium text-bssc-purple hover:underline">Forgot password?</Link>
                        </div>
                        <div className="relative">
                            <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" className={`${input} pr-11`} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
                            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
                                className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-900">
                                {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                            </button>
                        </div>
                    </div>

                    {!API_CONFIGURED && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800" role="status">Login belum tersedia: server belum dikonfigurasi.</p>}
                    {notice && <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800" role="status">{notice}</p>}
                    {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

                    <button type="submit" disabled={submitting || !API_CONFIGURED}
                        className="mt-6 h-11 w-full rounded-xl bg-bssc-purple text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
                        {submitting ? "Logging in..." : "Login"}
                    </button>
                </form>
            </div>
            <p className="text-xs text-slate-400">BSSC internal dashboard</p>
        </div>
    )
}
