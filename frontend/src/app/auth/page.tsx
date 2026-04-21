"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '../lib/api';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [timer, setTimer] = useState(0);
    const router = useRouter();

    // Registration States
    const [title, setTitle] = useState('Mr');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [mobile, setMobile] = useState('');
    const [email, setEmail] = useState('');

    // Login / Shared States
    const [username, setUsername] = useState(''); // Used for Password login (Email)
    const [password, setPassword] = useState('');

    // Timer for Resend OTP cooldown
    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer((t) => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleSendOTP = async () => {
        if (!mobile) {
            setError("Please enter your mobile number first.");
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await apiRequest('/auth/login/otp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile: mobile.trim() })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || 'User not found or error sending OTP');
            }

            setOtpSent(true);
            setTimer(30);
            setError('OTP sent successfully!');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAuthSuccess = (data: any) => {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        window.dispatchEvent(new Event('authChanged'));
        router.push('/typing');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                if (loginMethod === 'password') {
                    // --- PASSWORD LOGIN LOGIC ---
                    const formData = new URLSearchParams();
                    formData.append('username', username);
                    formData.append('password', password);

                    const res = await apiRequest('/auth/login', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: formData.toString()
                    });

                    if (!res.ok) {
                        const data = await res.json();
                        throw new Error(data.detail || 'Login failed');
                    }

                    const data = await res.json();
                    handleAuthSuccess(data);
                } else {
                    // --- OTP VERIFY LOGIC ---
                    const res = await apiRequest('/auth/login/otp/verify', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ mobile: mobile.trim(), otp: otpCode })
                    });

                    if (!res.ok) {
                        const data = await res.json();
                        throw new Error(data.detail || 'Invalid OTP');
                    }

                    const data = await res.json();
                    handleAuthSuccess(data);
                }
            } else {
                // --- REGISTRATION LOGIC ---
                const registrationData = {
                    title: title,
                    name: `${firstName} ${lastName}`,
                    email: email,
                    mobile: mobile,
                    password: password,
                };

                const res = await apiRequest('/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(registrationData)
                });

                if (!res.ok) {
                    const data = await res.json();
                    throw new Error(data.detail || 'Registration failed');
                }

                setIsLogin(true);
                setLoginMethod('password');
                setError('Registration successful! Please login with your password.');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-[var(--background)]">
            <div className="w-full max-w-md p-8 bg-[var(--surface)] rounded-xl shadow-lg border border-[var(--surface-highlight)]">
                <h2 className="text-3xl font-mono font-bold mb-6 text-center text-[var(--primary)] tracking-tighter uppercase">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>

                {isLogin && (
                    <div className="flex bg-[var(--background)] p-1 rounded-md mb-6 border border-[var(--surface-highlight)]">
                        <button
                            type="button"
                            onClick={() => { setLoginMethod('password'); setOtpSent(false); setError(''); }}
                            className={`flex-1 py-1 text-[10px] uppercase tracking-widest rounded transition-all ${loginMethod === 'password' ? 'bg-[var(--primary)] text-black font-bold' : 'text-[var(--text-muted)]'}`}
                        >Password</button>
                        <button
                            type="button"
                            onClick={() => { setLoginMethod('otp'); setError(''); }}
                            className={`flex-1 py-1 text-[10px] uppercase tracking-widest rounded transition-all ${loginMethod === 'otp' ? 'bg-[var(--primary)] text-black font-bold' : 'text-[var(--text-muted)]'}`}
                        >OTP / Mobile</button>
                    </div>
                )}

                {error && (
                    <div className={`p-4 mb-6 rounded-md font-mono text-xs ${error.includes('successful') || error.includes('sent')
                        ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                        : 'bg-red-500/10 text-red-400 border border-red-500/30'
                        }`}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <>
                            <div className="grid grid-cols-4 gap-4">
                                <div className="col-span-1">
                                    <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Title</label>
                                    <select
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full px-3 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md text-[var(--foreground)] outline-none appearance-none"
                                    >
                                        <option value="Mr">Mr</option>
                                        <option value="Ms">Ms</option>
                                        <option value="Mrs">Mrs</option>
                                        <option value="Mx">Mx</option>
                                    </select>
                                </div>
                                <div className="col-span-3">
                                    <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">First Name</label>
                                    <input
                                        type="text" required
                                        className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md outline-none"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        placeholder="John"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Last Name</label>
                                <input
                                    type="text" required
                                    className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md outline-none"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Doe"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Mobile Number</label>
                                <input
                                    type="text" required
                                    className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md outline-none"
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                    placeholder="91XXXXXXXXXX"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Email Address</label>
                                <input
                                    type="email" required
                                    className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md outline-none"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="john@example.com"
                                />
                            </div>
                        </>
                    )}

                    {isLogin && loginMethod === 'password' && (
                        <div>
                            <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Email / Username</label>
                            <input
                                type="text" required
                                className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md focus:border-[var(--primary)] text-[var(--foreground)] outline-none"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your email"
                            />
                        </div>
                    )}

                    {isLogin && loginMethod === 'otp' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Registered Mobile</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text" required disabled={otpSent}
                                        className="flex-1 px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md outline-none disabled:opacity-50"
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        placeholder="XXXXXXXXXX"
                                    />
                                    {!otpSent && (
                                        <button
                                            type="button" onClick={handleSendOTP} disabled={loading}
                                            className="px-4 bg-[var(--primary)] text-black text-[10px] font-bold uppercase rounded-md"
                                        >Get OTP</button>
                                    )}
                                </div>
                            </div>
                            {otpSent && (
                                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                    <label className="block text-[10px] uppercase tracking-widest text-center text-[var(--text-muted)] mb-2">6-Digit Code</label>
                                    <input
                                        type="text" maxLength={6} required
                                        className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--primary)] rounded-md text-center text-2xl tracking-[0.5em] font-bold text-[var(--primary)] outline-none"
                                        value={otpCode}
                                        onChange={(e) => setOtpCode(e.target.value)}
                                        autoFocus
                                    />
                                    <div className="mt-3 text-center">
                                        <button
                                            type="button" disabled={timer > 0}
                                            onClick={handleSendOTP}
                                            className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--primary)] disabled:opacity-50"
                                        >
                                            {timer > 0 ? `Resend Code in ${timer}s` : '> Resend OTP'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {(!isLogin || (isLogin && loginMethod === 'password')) && (
                        <div>
                            <label className="block text-[10px] uppercase tracking-widest text-[var(--text-muted)] mb-1">Password</label>
                            <input
                                type="password" required
                                className="w-full px-4 py-2 bg-[var(--background)] border border-[var(--surface-highlight)] rounded-md outline-none"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                    )}

                    <button
                        type="submit" disabled={loading || (loginMethod === 'otp' && !otpSent)}
                        className="w-full py-3 mt-4 bg-[var(--primary)] text-black font-mono font-bold uppercase tracking-tighter rounded-md hover:bg-opacity-90 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Executing...' : (isLogin ? '[ Login ]' : '[ Register ]')}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <button
                        onClick={() => { setIsLogin(!isLogin); setError(''); setOtpSent(false); }}
                        className="text-xs font-mono uppercase tracking-widest text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
                    >
                        {isLogin ? '> new here Register?' : '> Return to Login'}
                    </button>
                </div>
            </div>
        </div>
    );
}