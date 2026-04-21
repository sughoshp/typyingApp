"use client";

import HistoryTable from '@/components/HistoryTable';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

export default function DashboardPage() {
    const [stats, setStats] = useState({ avgWpm: 0, avgAcc: 0, totalTests: 0 });
    // Keep your user state as is
    const [user, setUser] = useState<{ name?: string, email?: string } | null>(null);
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            const token = localStorage.getItem('token');

            // 1. Fetch History, Passages, AND the User Profile in parallel
            // Note: Added /auth/me (standard FastAPI practice) to get logged-in user details
            const [historyRes, contentRes, userRes] = await Promise.all([
                apiRequest('/auth/history', {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                apiRequest('/content', { method: 'GET' }),
                apiRequest('/auth/me', { // <--- Added this call
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (historyRes.ok && contentRes.ok) {
                const historyData = await historyRes.json();
                const contentData = await contentRes.json();

                // 2. Set User Data if the /me request was successful
                if (userRes && userRes.ok) {
                    const userData = await userRes.json();
                    setUser(userData);
                }

                setContents(contentData);

                if (historyData.length > 0) {
                    const totalWpm = historyData.reduce((acc: number, curr: any) => acc + curr.wpm_net, 0);
                    const totalAcc = historyData.reduce((acc: number, curr: any) => acc + curr.accuracy, 0);

                    setStats({
                        avgWpm: Math.round(totalWpm / historyData.length),
                        avgAcc: Math.round(totalAcc / historyData.length),
                        totalTests: historyData.length
                    });

                    // FALLBACK: If /auth/me doesn't exist, we can grab the name from 
                    // the first history record if it was fetched with links
                    if (!user && historyData[0].user?.name) {
                        setUser({
                            name: historyData[0].user.name,
                            email: historyData[0].user.email
                        });
                    }
                }
            }
            setLoading(false);
        };
        fetchDashboardData();
    }, []);

    if (loading) return <div className="min-h-screen flex items-center justify-center font-mono text-[var(--primary)] uppercase text-xs tracking-[0.2em] animate-pulse">[ SYNCING_SYSTEM_DATA... ]</div>;

    return (
        <div className="min-h-screen bg-[var(--background)] p-6 md:p-12 lg:p-16 flex flex-col items-center">
            <div className="w-full max-w-6xl space-y-12">

                {/* USER PROFILE HEADER */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-black/10 pb-8 gap-6">
                    <div className="space-y-2">
                        {/* Now renders the actual name or fallback */}
                        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-black">
                            {user?.name || "OPERATOR"}
                        </h1>
                        <p className="text-[var(--text-muted)] font-mono text-sm uppercase">
                            {user?.email || "ID_PENDING@SYSTEM.COM"}
                        </p>
                    </div>
                    <Link href="/test" className="px-6 py-3 bg-[var(--primary)] text-black font-mono font-bold uppercase text-xs tracking-widest hover:bg-blue-300 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                        Start_New_Session
                    </Link>
                </div>

                {/* ... METRICS GRID (Unchanged) ... */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-black/10 border border-black/10">
                    <div className="p-8 bg-[var(--surface)]">
                        <span className="text-[10px] text-[var(--primary)] uppercase font-mono tracking-widest">Avg_Speed</span>
                        <p className="text-5xl font-black text-black mt-2">
                            {stats.totalTests > 0 ? stats.avgWpm : "--"}
                            <span className="text-lg text-black/30 ml-2">WPM</span>
                        </p>
                    </div>
                    <div className="p-8 bg-[var(--surface)]">
                        <span className="text-[10px] text-[var(--primary)] uppercase font-mono tracking-widest">Accuracy</span>
                        <p className="text-5xl font-black text-black mt-2">{stats.totalTests > 0 ? stats.avgAcc : "--"}<span className="text-lg text-black/30">%</span></p>
                    </div>
                    <div className="p-8 bg-[var(--surface)]">
                        <span className="text-[10px] text-[var(--primary)] uppercase font-mono tracking-widest">Tests_Completed</span>
                        <p className="text-5xl font-black text-black mt-2">{stats.totalTests}</p>
                    </div>
                </div>

                {/* HISTORY SECTION (Unchanged) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-bold uppercase tracking-widest text-black">Execution_History</h2>
                        <div className="h-px flex-1 bg-black/10"></div>
                    </div>

                    <div className="bg-[var(--surface)] border border-black/10 rounded-sm overflow-hidden">
                        <HistoryTable availableContents={contents} />
                    </div>
                </div>

            </div>
        </div>
    );
}