"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiRequest } from '@/app/lib/api';

export default function TestsLobby() {
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContents = async () => {
            try {
                const res = await apiRequest('/content', { method: 'GET' });
                if (res.ok) {
                    const data = await res.json();
                    setContents(data);
                }
            } catch (err) {
                console.error("LOBBY_SYNC_ERROR", err);
            } finally {
                setLoading(false);
            }
        };
        fetchContents();
    }, []);

    if (loading) return (
        <div className="min-h-screen bg-(--background) flex items-center justify-center font-mono animate-pulse">
            LOADING_AVAILABLE_SEQUENCES...
        </div>
    );

    return (
        <div className="min-h-screen bg-(--background) p-6 md:p-12">
            {/* Header Section */}
            <div className="max-w-7xl mx-auto mb-12 border-l-4 border-(--primary) pl-6">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-(--foreground)">
                    Available Tests
                </h1>
            </div>

            {/* The Grid */}
            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {contents.map((test: any) => (
                    <div
                        key={test._id}
                        className="group relative bg-(--surface) border-2 border-(--foreground) p-6 transition-all hover:-translate-y-1 hover:-translate-x-1 hover:shadow-[8px_8px_0px_0px_var(--primary)]"
                    >
                        {/* Difficulty/Length Indicator */}
                        <div className="flex justify-between items-start mb-4">
                            <span className="text-[10px] font-bold px-2 py-1 bg-(--foreground) text-(--background) uppercase">
                                FREE
                            </span>
                            <span className="text-[10px] font-mono text-(--text-muted)">
                                LEN: {test.content.length}
                            </span>
                        </div>

                        <h3 className="text-xl font-black uppercase mb-2 truncate group-hover:text-(--primary) transition-colors">
                            {test.title || "Unnamed_Stream"}
                        </h3>

                        <p className="text-xs text-(--text-muted) font-mono mb-8 line-clamp-3 leading-relaxed">
                            {test.content.substring(0, 120)}...
                        </p>

                        <Link
                            href={`/typing?id=${test._id}`}
                            className="block w-full text-center py-3 border-2 border-(--foreground) font-black text-xs uppercase transition-all bg-(--background) hover:bg-(--foreground) hover:text-(--background)"
                        >
                            [ Initialize_Test ]
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}