
"use client";
import { usePathname } from 'next/navigation';

export default function Footer() {
    const pathname = usePathname();

    // Only render on landing page
    if (pathname !== '/') return null;

    const socialLinks = [
        { name: 'Youtube', label: 'YT', url: 'https://www.youtube.com/channel/UCSJZ4hoprLcNBZI67p46k_g ' },
        { name: 'Instagram', label: 'IG', url: 'https://www.instagram.com/mytypingwala_' },
        { name: 'Facebook', label: 'FB', url: ' https://www.facebook.com/profile.php?id=61558184356059' },
        { name: 'LinkedIn', label: 'LI', url: 'https://www.linkedin.com/in/priyanka-santosh-choudhari-0268a5302' },
    ];

    return (
        /* The Outer Wrapper: Spans 100% width, adds the top border */
        <footer className="w-full border-t-2 border-(--foreground) bg-(--background) py-8 font-mono">

            {/* The Inner Wrapper: Centers the content and handles padding for mobile */}
            <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 flex flex-col gap-10">

                {/* Main Content Area */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">

                    {/* Brand & Status Section */}
                    <div className="flex flex-col space-y-2">
                        <span className="text-[10px] text-(--text-muted) uppercase font-bold tracking-[0.3em]">
                            Connect
                        </span>
                        <div className="flex items-center gap-3">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-(--primary) opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-(--primary)"></span>
                            </span>
                            <span className="text-sm font-black text-(--foreground) uppercase tracking-tighter">

                                <a href="https://wa.me/917058728975" target="_blank">WhatsApp</a>
                            </span>
                        </div>
                    </div>

                    {/* Social Links Section */}
                    <div className="flex flex-col items-start md:items-end gap-3 w-full md:w-auto">
                        <span className="text-[10px] text-(--text-muted) uppercase font-bold tracking-[0.3em]">
                            Socials
                        </span>
                        {/* flex-wrap ensures buttons stack on very small screens */}
                        <div className="flex flex-wrap gap-2">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 border border-(--foreground) text-xs font-bold uppercase hover:bg-(--foreground) hover:text-(--background) transition-all active:translate-y-1 active:shadow-none shadow-[2px_2px_0px_0px_rgba(var(--foreground-rgb),1)]"
                                >
                                    [{social.label}]
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Meta Bar */}
                <div className="pt-6 border-t border-(--foreground)/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-bold text-(--text-muted) uppercase tracking-tight">
                    <div className="flex items-center gap-4">
                        <p>© 2026_myTypingWala. All rights reserved</p>
                        <span className="hidden sm:inline opacity-20">|</span>
                        <p className="hidden sm:block">Env: Production</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <p>Latency: 0.002ms</p>
                        <p className="text-(--foreground)">Loc: IN_MUM_01</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}