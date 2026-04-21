"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Navbar() {
    const pathname = usePathname();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new Event('authChanged'));
        setIsLoggedIn(false);
        setUsername("");
        setIsMenuOpen(false);
        window.location.href = '/auth';
    };

    useEffect(() => {
        setMounted(true);
        const syncAuth = () => {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');
            setIsLoggedIn(!!token);
            if (user) {
                try {
                    const parsed = JSON.parse(user);
                    setUsername(parsed.username || parsed.name || '');
                } catch (e) { console.error(e); }
            }
        };
        syncAuth();
        window.addEventListener('authChanged', syncAuth);
        return () => window.removeEventListener('authChanged', syncAuth);
    }, []);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    // Close user menu when clicking outside
    useEffect(() => {
        const handleClose = () => setShowUserMenu(false);
        if (showUserMenu) {
            window.addEventListener('click', handleClose);
        }
        return () => window.removeEventListener('click', handleClose);
    }, [showUserMenu]);

    return (
        /* 1. OUTER WRAPPER: Handles the background color, border, and sticks to the top edges */
        <nav className="w-full border-b-2 border-white/10 bg-[#001b3a] sticky top-0 left-0 right-0 z-50 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">

            {/* 2. INNER CONTAINER: Handles the 1400px alignment and centering */}
            <div className="w-full max-w-[1400px] mx-auto px-6 md:px-16 py-4 flex justify-between items-center">

                {/* LOGO */}
                <Link href="/" className="flex items-center group z-50 mr-6 md:mr-12 shrink-0">
                    <div className="relative w-20 h-14 md:w-28 md:h-24 transition-transform duration-300 group-hover:scale-105">
                        <Image
                            src="/logo.png"
                            alt="myTypingWala"
                            fill
                            priority
                            className="object-contain"
                        />
                    </div>
                </Link>

                {/* DESKTOP NAV LINKS */}
                <div className="hidden md:flex gap-8 lg:gap-12 items-center flex-1 justify-center">
                    <NavLink href="/test" label="All Exam" active={pathname === '/test'} />
                    <NavLink href="/instant" label="Demo Exam" active={pathname === '/instant'} />
                </div>

                {/* AUTH / USER SECTION */}
                <div className="hidden md:flex items-center ml-auto">
                    {mounted && (
                        isLoggedIn ? (
                            <div className="relative flex gap-6 items-center border-l border-white/10 pl-6">
                                <span className="hidden lg:block text-white font-bold text-sm tracking-tighter">
                                    Hi, <span className="text-[var(--primary)]">{username ? username.split(' ')[0] : 'User'}</span>
                                </span>

                                <div className="relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowUserMenu(!showUserMenu);
                                        }}
                                        className="w-10 h-10 border-2 border-[var(--primary)] flex items-center justify-center text-[var(--primary)] font-black hover:bg-[var(--primary)] hover:text-black transition-all"
                                    >
                                        {username ? username[0].toUpperCase() : 'U'}
                                    </button>

                                    {showUserMenu && (
                                        <div className="absolute right-0 mt-4 w-48 bg-[#001b3a] border-2 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] z-50">
                                            <div className="flex flex-col font-mono text-xs">
                                                <Link href="/dashboard" className="px-4 py-3 text-white border-b border-white/10 hover:bg-white hover:text-[#001b3a] transition-colors">
                                                    Dashboard
                                                </Link>
                                                <button onClick={handleLogout} className="px-4 py-3 text-red-400 text-left hover:bg-red-500 hover:text-white transition-colors">
                                                    Logout
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <Link href="/auth" className="px-6 py-3 border-2 border-white/20 font-black text-xs tracking-[0.2em] uppercase hover:bg-white hover:text-[#001b3a] transition-all text-white shrink-0">
                                Login/SignUp
                            </Link>
                        )
                    )}
                </div>

                {/* MOBILE HAMBURGER ICON */}
                <button
                    className="md:hidden z-50 text-white p-2 ml-auto"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle Menu"
                >
                    <div className="w-6 h-5 flex flex-col justify-between">
                        <span className={`h-1 w-full bg-white transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                        <span className={`h-1 w-full bg-white transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`} />
                        <span className={`h-1 w-full bg-white transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                    </div>
                </button>

                {/* MOBILE MENU OVERLAY */}
                <div className={`fixed inset-0 bg-[#001b3a] transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out md:hidden flex flex-col items-center justify-center gap-10 z-40`}>
                    <Link href="/test" className="text-3xl font-black text-white uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>All Exam</Link>
                    <Link href="/instant" className="text-3xl font-black text-white uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Demo Exam</Link>
                    <Link href="/dashboard" className="text-3xl font-black text-white uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Dashboard</Link>

                    {mounted && (
                        isLoggedIn ? (
                            <div className="flex flex-col items-center gap-6 mt-4">
                                <span className="text-white text-xl">Hi, {username}</span>
                                <button onClick={handleLogout} className="text-red-400 font-bold uppercase underline tracking-tighter">Terminate Session</button>
                            </div>
                        ) : (
                            <Link href="/auth" className="px-8 py-4 border-2 border-[var(--primary)] text-white uppercase font-black" onClick={() => setIsMenuOpen(false)}>Get Started</Link>
                        )
                    )}
                </div>
            </div>
        </nav>
    );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
    return (
        <Link href={href} className={`transition-colors py-2 flex flex-col items-center ${active ? 'text-[var(--primary)]' : 'text-white/70 hover:text-white'}`}>
            <span className="text-xl font-black tracking-[0.2em] leading-none uppercase shrink-0">{label}</span>
            <div className={`h-1 w-full mt-1 ${active ? 'bg-[var(--primary)]' : 'bg-transparent'}`} />
        </Link>
    );
}