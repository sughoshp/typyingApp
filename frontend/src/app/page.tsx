import Footer from '@/components/Footer';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center p-8 lg:p-16 w-full max-w-[1400px] mx-auto mt-16">

      {/* 1. HERO SECTION */}
      <main className="flex-1 w-full max-w-[1400px] flex flex-col items-start justify-center text-left">
        <div className="space-y-6 w-full mb-20">
          <h2 className="text-7xl md:text-9xl font-black tracking-tighter leading-[0.8] uppercase">
            Master your <br />
            <span className="text-[var(--primary)]">keystrokes.</span>
          </h2>
        </div>

        {/* 2. THE PROFESSIONAL STANDARD (The "Beautiful" Intro) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 py-20 border-y border-[var(--border-color)] relative overflow-hidden">
          {/* Subtle background watermark */}
          <div className="absolute top-0 right-0 text-[15rem] font-black opacity-[0.03] select-none pointer-events-none translate-x-20 translate-y-[-20%]">
            LEGAL
          </div>

          <div className="lg:col-span-4">
            <h4 className="text-4xl font-black uppercase leading-tight tracking-tighter">
              The Professional <br /> Standard
            </h4>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <p className="text-2xl md:text-3xl font-bold leading-snug tracking-tight text-black">
              Elevate Your Typing Career Through Precision.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <p className="text-[var(--text-muted)] font-mono text-sm leading-relaxed">
                myTypingWala is the definitive training platform for aspiring Civil Court Typists and Legal Stenographers.
                In the legal world, a single typo can change the meaning of a judgment.
              </p>
              <p className="text-[var(--text-muted)] font-mono text-sm leading-relaxed">
                We don't just teach you to type fast; we train you to handle the complex vocabulary of petitions, affidavits, and court orders with 100% accuracy.
                Master the skill sets required by High Courts across the nation.
              </p>
            </div>
            {/* CTA Container: Side-by-Side Alignment */}
            <div className="flex flex-row items-center gap-4 pt-10">

              {/* PRIMARY: ATTENTION-GRABBING BLINK */}
              <div className="animate-priority-blink">
                <Link
                  href="/test"
                  className="bg-[var(--primary)] text-black px-10 py-5 font-black uppercase text-sm md:text-base tracking-[0.2em] hover:bg-white transition-all inline-block border-2 border-[var(--primary)] shadow-[4px_4px_0px_0px_white]"
                >
                  Start Mock Test
                </Link>
              </div>

              {/* SECONDARY: STATIC HIGH-CONTRAST */}
              <div>
                <Link
                  href="/instant"
                  className="bg-white border-black text-black px-10 py-5 font-black uppercase text-sm md:text-base tracking-[0.2em] hover:bg-[var(--primary)] transition-all inline-block border-2 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]"
                >
                  Start Demo Test
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3. FUNCTIONAL GRID (The "Command Center") */}
        <div className="w-full mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--border-color)] border border-[var(--border-color)]">

          {/* 01: THE EDGE (Benefits) */}
          <div className="p-10 bg-[var(--background)] group relative min-h-[350px] flex flex-col">
            <div className="absolute top-0 right-0 p-4 opacity-30 font-mono text-xs tracking-widest text-[var(--primary)] group-hover:opacity-100 transition-opacity">01</div>
            <h4 className="text-xl font-bold uppercase tracking-widest mb-6">The Edge</h4>
            <div className="space-y-6 flex-1">
              <div className="space-y-1">
                <p className="text-black text-xs font-bold uppercase tracking-widest underline decoration-[var(--primary)] underline-offset-4">Court-Room Ready Passages</p>
                <p className="text-[var(--text-muted)] font-mono text-[11px]">Practice with Latin maxims and judicial terminology to eliminate unfamiliarity.</p>
              </div>
              <div className="space-y-1">
                <p className="text-black text-xs font-bold uppercase tracking-widest underline decoration-[var(--primary)] underline-offset-4">Govt Exam Simulation</p>
                <p className="text-[var(--text-muted)] font-mono text-[11px]">Replicates exact UI and time-pressure of official Government Trade Tests.</p>
              </div>
              <div className="space-y-1">
                <p className="text-black text-xs font-bold uppercase tracking-widest underline decoration-[var(--primary)] underline-offset-4">Instant Forensic Analysis</p>
                <p className="text-[var(--text-muted)] font-mono text-[11px]">Track "Net WPM" (the only court metric) and identify consistent mistake patterns.</p>
              </div>
            </div>
          </div>

          {/* 02: WHAT'S NEW (Live Updates) */}
          <div className="p-10 bg-[var(--surface)] group relative min-h-[350px] flex flex-col">
            <div className="absolute top-0 right-0 p-4 opacity-30 font-mono text-xs tracking-widest text-[var(--primary)] group-hover:opacity-100 transition-opacity">02</div>
            <h4 className="text-xl font-bold uppercase tracking-widest mb-6 text-[var(--primary)]">Live_Updates</h4>
            <div className="text-[var(--text-muted)] font-mono text-xs space-y-6 flex-1">
              <div className="border-l border-white/20 pl-4 py-1">
                <p className="text-black font-bold mb-1">[SYSTEM_LOG]: APRIL 2026</p>
                <p className="opacity-70">NEW: Legal Citation Mastery series added for case law formatting.</p>
              </div>
              <div className="border-l border-white/20 pl-4 py-1">
                <p className="text-black font-bold mb-1">FEATURE: Dual-Login</p>
                <p className="opacity-70">Access dashboard via Password or Mobile OTP for maximum security.</p>
              </div>
              <div className="border-l border-white/20 pl-4 py-1">
                <p className="text-black font-bold mb-1">CONTENT: Mock_Tests</p>
                <p className="opacity-70">20+ New Tests based on latest 2025-26 Civil Court patterns.</p>
              </div>
            </div>
          </div>

          {/* 03: MOCK TEST (Evaluation) */}
          <div className="p-10 bg-[var(--background)] group relative min-h-[350px] flex flex-col">
            <div className="absolute top-0 right-0 p-4 opacity-30 font-mono text-xs tracking-widest text-[var(--primary)] group-hover:opacity-100 transition-opacity">03</div>
            <h4 className="text-xl font-bold uppercase tracking-widest mb-6 underline underline-offset-8 decoration-[var(--primary)]">The 10-Min Verdict</h4>
            <p className="text-[var(--text-muted)] font-mono text-sm leading-relaxed mb-6">
              Our Mock Tests measure your ability to perform under the same pressure you'll face in a High Court examination room.
            </p>
            <ul className="text-[10px] font-mono uppercase text-black space-y-2 flex-1">
              <li className="flex justify-between"><span> Real-time ACCURACY Tracking</span> <span className="text-[var(--primary)]">OK</span></li>
              <li className="flex justify-between"><span> Strict Error Penalties</span> <span className="text-[var(--primary)]">OK</span></li>
              <li className="flex justify-between"><span> National Percentile Ranking</span> <span className="text-[var(--primary)]">OK</span></li>
            </ul>
            <br />
            <div className="animate-priority-blink">
              <Link
                href="/test"
                className="bg-[var(--primary)] text-black px-14 py-2 font-black uppercase text-sm md:text-base tracking-[0.2em] hover:bg-white transition-all inline-block border-2 border-[var(--primary)] shadow-[4px_4px_0px_0px_white]"
              >
                Mock Test
              </Link>
            </div>
          </div>

          {/* 04: ISM DOWNLOAD */}
          <div className="p-10 bg-[var(--background)] group relative min-h-[300px] flex flex-col border-t border-[var(--border-color)]">
            <h4 className="text-lg font-bold uppercase tracking-widest mb-4">ISM V6.3 ENGINE</h4>
            <p className="text-[var(--text-muted)] font-mono text-xs leading-relaxed flex-1">Official Marathi typing integration software. Essential for technical rounds.</p>
            <a href="https://www.mahalegislature.org.in/software/ISMV6.3.rar" className="text-[var(--primary)] font-mono text-[10px] uppercase hover:underline mt-4 inline-block">
              DOWNLOAD ISM.RAR
            </a>
          </div>

          {/* 05: ERGONOMICS */}
          <div className="p-10 bg-[var(--background)] group relative min-h-[300px] flex flex-col border-t border-[var(--border-color)]">
            <h4 className="text-lg font-bold uppercase tracking-widest mb-4">ERGONOMICS</h4>
            <p className="text-[var(--text-muted)] font-mono text-xs leading-relaxed flex-1">Analyze structural posture parameters to mitigate repetitive strain mechanics.</p>
            <div className="text-[var(--primary)] font-mono text-[10px] uppercase mt-4">Access Postural Data</div>
          </div>

          {/* 06: TOUCH PROTOCOL */}
          <div className="p-10 bg-[var(--background)] group relative min-h-[300px] flex flex-col border-t border-[var(--border-color)]">
            <h4 className="text-lg font-bold uppercase tracking-widest mb-4">TOUCH PROTOCOL</h4>
            <p className="text-[var(--text-muted)] font-mono text-xs leading-relaxed flex-1">Calibrate optimal finger placement to execute commands without visual reliance.</p>
            <div className="text-[var(--primary)] font-mono text-[10px] uppercase mt-4">Access Protocol</div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-[1400px] mt-32 pt-8 font-mono text-[var(--text-muted)] text-xs flex justify-between uppercase tracking-widest border-t border-[var(--border-color)]">
        <div className="flex gap-10">
          <Link href="/about" className="text-[10px] font-mono uppercase tracking-widest hover:text-[var(--primary)] transition-colors">
            About
          </Link>
          <Link href="/about#privacy" className="text-[10px] font-mono uppercase tracking-widest hover:text-[var(--primary)] transition-colors">
            Privacy
          </Link>
        </div>
        <span>myTypingWala // Civil_Court_Specialization</span>
        <span>Build_v.1.0.0</span>
      </footer>
      <Footer />
    </div>
  );
}