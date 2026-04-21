"use client";

import Link from 'next/link';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-[var(--background)] p-6 md:p-12 lg:p-24 flex flex-col items-center">
            <div className="w-full max-w-4xl space-y-16">

                {/* SECTION 1: THE MISSION */}
                <section className="space-y-6">
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-black">
                        About_System
                    </h1>
                    <p className="text-xl md:text-2xl font-medium leading-relaxed text-black/80">
                        TypingApp is a minimalist performance arena built for engineers and keyboard enthusiasts.
                        We believe that speed is a byproduct of precision. Our system provides raw,
                        unfiltered execution data to help you master the art of the keystroke.
                    </p>
                    <div className="flex gap-4">
                        <div className="px-4 py-2 bg-black text-white font-mono text-xs uppercase">Built_in_Pune</div>
                        <div className="px-4 py-2 border border-black font-mono text-xs uppercase">Stack: FastAPI + Next.js</div>
                    </div>
                </section>

                <hr className="border-black/10" />

                {/* SECTION 2: PRIVACY PROTOCOL */}
                <section id="privacy" className="space-y-8 pb-20">
                    <div className="space-y-3">
                        <h2 className="text-3xl font-black uppercase tracking-tight">Privacy_Protocol</h2>
                        <p className="font-mono text-xs text-[var(--primary)] uppercase">Last Updated: April 2026 | Jurisdiction: India</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 font-mono text-sm text-black/70 leading-relaxed">
                        <div className="space-y-4">
                            <h3 className="font-bold text-black uppercase">01. Consent & Purpose</h3>
                            <p>By requesting an OTP, you provide explicit consent to process your mobile number for authentication. In accordance with DPDPA 2023, we collect data only to verify identity and maintain performance history.</p>
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-bold text-black uppercase">02. The No-Spam Guarantee</h3>
                            <p>We strictly do **not** use your mobile number for marketing, telecalling, or promotional SMS. Your number is used solely for transactional OTPs via MSG91.</p>
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-bold text-black uppercase">03. Execution Data</h3>
                            <p>Test results (WPM, Accuracy, Mistake Logs) are stored securely to provide personal history and global leaderboard rankings.</p>
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-bold text-black uppercase">04. Indian Residency</h3>
                            <p>All user profiles and performance data are stored on secure servers located within India (Bangalore region). We do not transfer personal data outside Indian borders.</p>
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-bold text-black uppercase">05. Data Rights</h3>
                            <p>You have the "Right to be Forgotten." You may request data erasure or withdraw consent at any time by contacting our grievance officer.</p>
                        </div>
                        <div className="space-y-4 border-l-2 border-[var(--primary)] pl-4">
                            <h3 className="font-bold text-black uppercase">For Grievances</h3>
                            <p className="text-black">Santosh Chaudhari</p>
                            <p>Support Email: priyasantu9028@gmail.com</p>
                            <p>Location: Pune, MH, India</p>
                        </div>
                    </div>
                </section>

                {/* RETURN TO HOME */}
                <div className="pt-10">
                    <Link href="/" className="font-mono text-xs uppercase underline decoration-[var(--primary)] underline-offset-4 hover:text-[var(--primary)]">
                        Return_to_Terminal
                    </Link>
                </div>
            </div>
        </div>
    );
}