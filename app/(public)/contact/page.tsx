"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { Loader2, CheckCircle2, AlertCircle, Mail, MapPin, Instagram } from "lucide-react";
import { validateEmail } from "@/lib/utils";
import { submitContactFeedback } from "@/service/feedback.service";
import DotField from "@/components/ui/dot-field";

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        feedback: "",
    });

    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
    const [isCardZoomed, setIsCardZoomed] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (status !== "idle") {
            setStatus("idle");
            setFeedbackMsg(null);
        }
    };

    const handleReset = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setFormData({
            name: "",
            email: "",
            phone: "",
            feedback: "",
        });
        setStatus("idle");
        setFeedbackMsg(null);
        setIsCardZoomed(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validasi input
        if (!formData.name.trim()) {
            setStatus("error");
            setFeedbackMsg("Name is required.");
            return;
        }

        if (!formData.email.trim() || !validateEmail(formData.email)) {
            setStatus("error");
            setFeedbackMsg("Please enter a valid email address.");
            return;
        }

        if (!formData.feedback.trim()) {
            setStatus("error");
            setFeedbackMsg("Feedback is required.");
            return;
        }

        try {
            setStatus("loading");
            setFeedbackMsg(null);

            await submitContactFeedback({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim() || undefined,
                feedback: formData.feedback.trim(),
            });

            setStatus("success");
            setFeedbackMsg("Thank you! Your feedback has been sent successfully.");
            setFormData({
                name: "",
                email: "",
                phone: "",
                feedback: "",
            });
        } catch (err) {
            setStatus("error");
            const msg = isAxiosError(err) ? (err.response?.data as { error?: string } | undefined)?.error : undefined;
            setFeedbackMsg(msg || "Failed to send feedback. Please try again later.");
        }
    };

    return (
        <main className="bg-white">
            {/* Hero & Contact Section matching Home & Event design */}
            <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC]/50 to-white py-12 sm:py-16 lg:py-20">
                {/* Interactive DotField Background */}
                <DotField
                    className="z-0"
                    dotSize={2.4}
                    gap={28}
                    hoverRadius={130}
                    repelStrength={22}
                    maxScale={2.5}
                    glow={true}
                    baseColor="rgba(203, 213, 225, 0.45)"
                    accentColors={["#63A4D9", "#7F5EA9", "#F4B344", "#ADD24B"]}
                    ambientWave={true}
                />

                {/* Decorative Ambient Radial Glow */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-sky-100/40 via-purple-100/30 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

                {/* Corner Decorative Dot Matrices */}
                <div className="absolute top-8 left-8 sm:left-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                    {Array.from({ length: 16 }).map((_, i) => (
                        <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-blue" />
                    ))}
                </div>
                <div className="absolute bottom-8 right-8 sm:right-14 grid grid-cols-4 gap-2 opacity-30 pointer-events-none select-none">
                    {Array.from({ length: 16 }).map((_, i) => (
                        <span key={i} className="w-1.5 h-1.5 rounded-full bg-bssc-purple" />
                    ))}
                </div>

                <div className="relative z-10 max-w-6xl mx-auto px-6 flex flex-col items-center">
                    {/* Eyebrow */}
                    <div className="inline-flex items-center mb-3">
                        <span className="text-[0.78rem] font-bold tracking-[0.4em] text-bssc-purple uppercase">
                            CONNECT WITH US
                        </span>
                    </div>

                    {/* Main Heading */}
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F172A] tracking-tight leading-tight text-center">
                        Get in{" "}
                        <span className="text-bssc-purple">
                            Touch
                        </span>
                    </h1>

                    {/* Clean BSSC 4-Color Stripe */}
                    <div className="flex h-1.5 w-full max-w-[280px] sm:max-w-[320px] rounded-full overflow-hidden shadow-xs my-4">
                        <div className="w-1/4 bg-bssc-yellow" />
                        <div className="w-1/4 bg-bssc-blue" />
                        <div className="w-1/4 bg-bssc-green" />
                        <div className="w-1/4 bg-bssc-purple" />
                    </div>

                    {/* Tagline in Caveat font */}
                    <div className="relative inline-block mb-2 text-center">
                        <p className="font-[family-name:var(--font-caveat)] text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-700 italic select-none">
                            We&apos;re here to listen, support, and collaborate!
                        </p>
                    </div>

                    {/* Subtitle description */}
                    <p className="max-w-xl text-slate-500 text-sm sm:text-base leading-relaxed text-center mb-10">
                        Have questions, feedback, or looking to partner with BSSC? Drop us a message below and our team will get back to you promptly.
                    </p>

                    {/* Contact Grid: Form & Channels */}
                    <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12">
                        {/* Modal / Card Form */}
                        <div
                            onClick={() => setIsCardZoomed(true)}
                            className={`w-full max-w-[460px] bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all duration-500 ease-out cursor-default ${
                                isCardZoomed
                                    ? "scale-[1.03] shadow-[0_25px_60px_rgba(15,23,42,0.15)] ring-2 ring-bssc-purple/30"
                                    : "hover:scale-[1.02] shadow-[0_10px_35px_rgba(15,23,42,0.08)] hover:shadow-[0_20px_45px_rgba(15,23,42,0.12)]"
                            }`}
                        >
                            {/* Purple Header Bar */}
                            <div className="bg-bssc-purple h-10 px-5 flex items-center justify-between">
                                <span className="text-[11px] font-bold text-white/90 tracking-wider uppercase">
                                    FEEDBACK FORM
                                </span>
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    aria-label="Reset form"
                                    title="Reset form"
                                    className="group flex items-center gap-2 cursor-pointer focus:outline-none p-1"
                                >
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#63A4D9] transition-all duration-300 ease-out group-hover:scale-135 group-hover:shadow-[0_0_8px_#63A4D9] delay-[0ms]" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#ADD24B] transition-all duration-300 ease-out group-hover:scale-135 group-hover:shadow-[0_0_8px_#ADD24B] delay-[100ms]" />
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#F4B344] transition-all duration-300 ease-out group-hover:scale-135 group-hover:shadow-[0_0_8px_#F4B344] delay-[200ms]" />
                                </button>
                            </div>

                            {/* Form Body */}
                            <div className="p-7 sm:p-8 bg-white">
                                {/* Status Alert */}
                                {status === "success" && (
                                    <div className="mb-5 bg-lime-50 border border-bssc-green text-stone-800 text-xs sm:text-sm rounded-xl p-3.5 flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                        <span className="flex-1 font-medium">{feedbackMsg}</span>
                                        <button
                                            type="button"
                                            onClick={() => setStatus("idle")}
                                            className="text-stone-600 hover:opacity-75 font-bold cursor-pointer"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}

                                {status === "error" && (
                                    <div className="mb-5 bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm rounded-xl p-3.5 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                                        <span className="flex-1 font-medium">{feedbackMsg}</span>
                                        <button
                                            type="button"
                                            onClick={() => setStatus("idle")}
                                            className="text-red-800 hover:opacity-75 font-bold cursor-pointer"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Name Field */}
                                    <div>
                                        <label
                                            htmlFor="contact-name"
                                            className="block text-slate-800 font-bold text-sm mb-1.5"
                                        >
                                            Name:*
                                        </label>
                                        <input
                                            id="contact-name"
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            disabled={status === "loading"}
                                            className="w-full bg-slate-100/90 h-9 rounded-lg px-3.5 text-slate-900 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 border border-slate-200/60 transition disabled:opacity-70"
                                        />
                                    </div>

                                    {/* Email Field */}
                                    <div>
                                        <label
                                            htmlFor="contact-email"
                                            className="block text-slate-800 font-bold text-sm mb-1.5"
                                        >
                                            Email:*
                                        </label>
                                        <input
                                            id="contact-email"
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            disabled={status === "loading"}
                                            className="w-full bg-slate-100/90 h-9 rounded-lg px-3.5 text-slate-900 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 border border-slate-200/60 transition disabled:opacity-70"
                                        />
                                    </div>

                                    {/* Phone Field */}
                                    <div>
                                        <label
                                            htmlFor="contact-phone"
                                            className="block text-slate-800 font-bold text-sm mb-1.5"
                                        >
                                            Phone: (Optional)
                                        </label>
                                        <input
                                            id="contact-phone"
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            disabled={status === "loading"}
                                            className="w-full bg-slate-100/90 h-9 rounded-lg px-3.5 text-slate-900 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 border border-slate-200/60 transition disabled:opacity-70"
                                        />
                                    </div>

                                    {/* Feedback Field */}
                                    <div>
                                        <label
                                            htmlFor="contact-feedback"
                                            className="block text-slate-800 font-bold text-sm mb-1.5"
                                        >
                                            Feedback:*
                                        </label>
                                        <input
                                            id="contact-feedback"
                                            type="text"
                                            name="feedback"
                                            value={formData.feedback}
                                            onChange={handleChange}
                                            required
                                            disabled={status === "loading"}
                                            className="w-full bg-slate-100/90 h-9 rounded-lg px-3.5 text-slate-900 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-bssc-purple/30 border border-slate-200/60 transition disabled:opacity-70"
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <div className="flex justify-center pt-6">
                                        <button
                                            type="submit"
                                            disabled={status === "loading"}
                                            className="w-56 bg-bssc-green text-slate-900 font-bold py-2.5 px-6 rounded-xl text-sm cursor-pointer flex items-center justify-center gap-2 transition-all duration-300 ease-out opacity-90 hover:opacity-100 hover:brightness-110 hover:scale-105 hover:shadow-[0_0_22px_rgba(173,210,75,0.75)] shadow-md disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
                                        >
                                            {status === "loading" ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    <span>Sending...</span>
                                                </>
                                            ) : (
                                                "Send"
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Side Info Cards */}
                        <div className="w-full max-w-[380px] flex flex-col gap-4">
                            <div className="bg-white/95 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-bssc-blue/10 flex items-center justify-center text-bssc-blue shrink-0">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm text-slate-800">Email Inquiries</h4>
                                        <p className="text-xs text-slate-500 mt-0.5">For formal partnerships &amp; official affairs</p>
                                        <a href="mailto:bssc@binus.edu" className="text-xs font-semibold text-bssc-blue hover:underline mt-1 inline-block">
                                            bssc@binus.edu
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/95 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-bssc-purple/10 flex items-center justify-center text-bssc-purple shrink-0">
                                        <MapPin className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm text-slate-800">Secretariat Office</h4>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            BINUS Square Hall of Residence, Jakarta Barat
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/95 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-bssc-green/15 flex items-center justify-center text-bssc-green shrink-0">
                                        <Instagram className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm text-slate-800">Social Community</h4>
                                        <p className="text-xs text-slate-500 mt-0.5">Catch our daily updates and events</p>
                                        <a
                                            href="https://instagram.com/bssc_binus"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-semibold text-bssc-purple hover:underline mt-1 inline-block"
                                        >
                                            @bssc_binus
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}