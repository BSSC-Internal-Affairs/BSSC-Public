"use client"
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { demoLogin } from "@/lib/demo";

// Login is switched off for now. Set NEXT_PUBLIC_LOGIN_ENABLED=true to turn it back on.
const LOGIN_ENABLED = process.env.NEXT_PUBLIC_LOGIN_ENABLED === "true";

const input = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple focus:ring-2 focus:ring-bssc-purple/20";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [show, setShow] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const router = useRouter();

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!LOGIN_ENABLED) return;
        setError("");
        setSubmitting(true);
        // Demo login: dummy accounts from data/demo/users.json (admin@bssc.dev, dina@bssc.dev,
        // alya@bssc.dev, reza@bssc.dev), any password. Replace with the real auth service later.
        const u = demoLogin(email);
        if (!u || !password) {
            setError("Email atau password salah.");
            setSubmitting(false);
            return;
        }
        router.replace("/dashboard");
    }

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
                <form onSubmit={handleSubmit} className="flex flex-col p-8">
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
                        <input id="email" name="email" type="email" disabled={!LOGIN_ENABLED} className={`${input} disabled:cursor-not-allowed disabled:bg-slate-50`} placeholder="name@bssc.id" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="mt-4 flex flex-col gap-1.5">
                        <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
                        <div className="relative">
                            <input id="password" name="password" type={show ? "text" : "password"} disabled={!LOGIN_ENABLED} className={`${input} pr-11 disabled:cursor-not-allowed disabled:bg-slate-50`} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
                            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
                                className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-900">
                                {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                            </button>
                        </div>
                    </div>

                    {!LOGIN_ENABLED && (
                        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800" role="status">
                            Login is temporarily unavailable. Please check back later.
                        </p>
                    )}
                    {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

                    <button type="submit" disabled={submitting || !LOGIN_ENABLED}
                        className="mt-6 h-11 w-full rounded-xl bg-bssc-purple text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
                        {submitting ? "Logging in..." : "Login"}
                    </button>
                    <p className="mt-5 text-center text-sm text-slate-500">Forgot your password? Contact the admin.</p>
                </form>
            </div>
            <p className="text-xs text-slate-400">BSSC internal dashboard</p>
        </div>
    )
}
