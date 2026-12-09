"use client"
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { API_CONFIGURED } from "@/lib/demo";
import { apiErrorMessage } from "@/lib/api-error";
import { passwordStrength, validateEmail } from "@/lib/utils";
import { requestOtp, resetPassword, submitOtp } from "@/service/auth.service";

const input = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-bssc-purple focus:ring-2 focus:ring-bssc-purple/20";
const primary = "mt-6 h-11 w-full rounded-xl bg-bssc-purple text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60";
const COOLDOWN = 60; // matches OTP_RESEND_COOLDOWN (60s) on the API
const STRENGTH = { weak: ["Lemah", "bg-red-500", "w-1/3"], medium: ["Sedang", "bg-bssc-yellow", "w-2/3"], strong: ["Kuat", "bg-bssc-green", "w-full"] } as const;

type Step = "email" | "otp" | "password";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [step, setStep] = useState<Step>("email");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [resetToken, setResetToken] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [busy, setBusy] = useState(false);
    const [wait, setWait] = useState(0);

    useEffect(() => {
        if (wait <= 0) return;
        const t = setTimeout(() => setWait((w) => w - 1), 1000);
        return () => clearTimeout(t);
    }, [wait]);

    async function run(fn: () => Promise<void>, fallback: string) {
        setError("");
        setInfo("");
        setBusy(true);
        try {
            await fn();
        } catch (err) {
            setError(apiErrorMessage(err, fallback));
        } finally {
            setBusy(false);
        }
    }

    const sendCode = () => run(async () => {
        if (!validateEmail(email.trim())) throw new Error("email");
        await requestOtp(email.trim());
        setStep("otp");
        setOtp("");
        setWait(COOLDOWN);
        setInfo("Kalau email terdaftar, kode OTP 6 digit sudah dikirim.");
    }, "Masukkan email yang valid.");

    const verifyCode = () => run(async () => {
        if (!/^\d{6}$/.test(otp)) throw new Error("otp");
        setResetToken(await submitOtp(email.trim(), otp));
        setStep("password");
    }, "Kode OTP harus 6 digit angka.");

    const savePassword = () => run(async () => {
        if (password.length < 8) throw new Error("short");
        if (password !== confirm) throw new Error("mismatch");
        await resetPassword(resetToken, password);
        router.replace("/login?reset=1");
    }, password.length < 8 ? "Password minimal 8 karakter." : "Konfirmasi password tidak sama.");

    const strength = STRENGTH[passwordStrength(password)];
    const title = { email: "Forgot password?", otp: "Enter the code", password: "New password" }[step];
    const subtitle = {
        email: "Enter your account email and we will send you a 6-digit code.",
        otp: `We sent a code to ${email.trim()}. It expires in a few minutes.`,
        password: "Choose a new password for your account.",
    }[step];

    return (
        <div className="flex w-[420px] max-w-full flex-col items-center gap-5">
            <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white" style={{ boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06), 0 12px 32px rgba(15, 23, 42, 0.08)" }}>
                <div className="flex h-1.5 w-full">
                    <span className="flex-1 bg-bssc-yellow" /><span className="flex-1 bg-bssc-blue" />
                    <span className="flex-1 bg-bssc-green" /><span className="flex-1 bg-bssc-purple" />
                </div>
                <div className="flex flex-col p-8">
                    <div className="flex flex-col items-center gap-1.5 text-center">
                        <div className="flex items-center gap-2.5">
                            <Image src="/images/Logo_BSSC-Puzzle_Transparent.png" alt="BSSC" width={48} height={48} className="size-12 object-contain" />
                            <span className="text-xl font-bold text-slate-900">BSSC</span>
                        </div>
                        <div className="h-2.5" />
                        <h1 className="text-2xl leading-[29px] font-semibold text-slate-900">{title}</h1>
                        <p className="text-sm text-slate-500">{subtitle}</p>
                    </div>

                    {!API_CONFIGURED ? (
                        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
                            Reset password belum tersedia: server belum dikonfigurasi.
                        </p>
                    ) : (
                        <form
                            noValidate
                            onSubmit={(e) => { e.preventDefault(); void (step === "email" ? sendCode() : step === "otp" ? verifyCode() : savePassword()); }}
                        >
                            {step === "email" && (
                                <div className="mt-7 flex flex-col gap-1.5">
                                    <label htmlFor="email" className="text-sm font-medium text-slate-700">Email</label>
                                    <input id="email" type="email" autoComplete="username" className={input} placeholder="name@bssc.id" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
                                </div>
                            )}

                            {step === "otp" && (
                                <div className="mt-7 flex flex-col gap-1.5">
                                    <label htmlFor="otp" className="text-sm font-medium text-slate-700">Kode OTP</label>
                                    <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={`${input} text-center text-lg font-semibold tracking-[0.5em]`} placeholder="••••••" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} autoFocus />
                                    <button type="button" disabled={busy || wait > 0} onClick={() => void sendCode()} className="mt-1 self-end text-xs font-medium text-bssc-purple hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline">
                                        {wait > 0 ? `Kirim ulang dalam ${wait}s` : "Kirim ulang kode"}
                                    </button>
                                </div>
                            )}

                            {step === "password" && (
                                <>
                                    <div className="mt-7 flex flex-col gap-1.5">
                                        <label htmlFor="new-password" className="text-sm font-medium text-slate-700">Password baru</label>
                                        <div className="relative">
                                            <input id="new-password" type={show ? "text" : "password"} autoComplete="new-password" className={`${input} pr-11`} placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
                                            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-900">
                                                {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                                            </button>
                                        </div>
                                        {password && (
                                            <div className="mt-1 flex items-center gap-2">
                                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${strength[1]} ${strength[2]}`} /></div>
                                                <span className="text-xs text-slate-500">{strength[0]}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-4 flex flex-col gap-1.5">
                                        <label htmlFor="confirm-password" className="text-sm font-medium text-slate-700">Konfirmasi password</label>
                                        <input id="confirm-password" type={show ? "text" : "password"} autoComplete="new-password" className={input} placeholder="Ulangi password baru" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                                    </div>
                                </>
                            )}

                            {info && !error && <p className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-sm text-sky-800" role="status">{info}</p>}
                            {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

                            <button type="submit" disabled={busy} className={primary}>
                                {busy ? "Please wait..." : step === "email" ? "Send code" : step === "otp" ? "Verify code" : "Save password"}
                            </button>
                        </form>
                    )}

                    <Link href="/login" className="mt-5 inline-flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
                        <ArrowLeft className="size-4" /> Back to login
                    </Link>
                </div>
            </div>
            <p className="text-xs text-slate-400">BSSC internal dashboard</p>
        </div>
    )
}
