"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            // No token? Boot them back to login
            router.push('/auth');
        } else {
            // Token exists! (In a real app, you'd validate the JWT here too)
            setIsAuthorized(true);
        }
    }, [router]);

    // Show nothing (or a loading spinner) while checking
    if (!isAuthorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
                <div className="font-mono text-[var(--primary)] animate-pulse">
                    VERIFYING_SESSION...
                </div>
            </div>
        );
    }

    return <>{children}</>;
}