"use client";

import { useEffect, useState } from "react";
import DownloadResults from "./Certificate";

interface ResultsModalProps {
    wpm_gross: number;
    wpm_net: number;
    accuracy: number;
    mistakes: number;
    backspaces: number;
    fullContent: string;
    userInput: string;
    right: number;
    wrong: number;
    missed: number;
    extra: number;
    extraSpaces: number;
    wordAnalysis: any[];
    mode?: 'live' | 'history';
    onRestart?: () => void; // Added '?' to make it optional
    onSave?: () => void;    // Added '?' to make it optional
    onClose: () => void;
}

export default function ResultsModal({
    wpm_gross,
    wpm_net,
    accuracy,
    mistakes,
    backspaces,
    fullContent,
    userInput,
    right,
    wrong,
    missed,
    extra,
    extraSpaces,
    wordAnalysis = [], // Prevents .map() crash if data is missing
    mode = 'live',
    onRestart,
    onSave,
    onClose
}: ResultsModalProps) {
    const [fullName, setFullName] = useState("Guest Operator");
    const [isSaving, setIsSaving] = useState(false);

    // Logic to determine if we are in History Mode
    const isHistory = mode === 'history' || !onSave;

    const handleSaveClick = async () => {
        if (!onSave) return;
        setIsSaving(true);
        try {
            await onSave();
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        const syncUser = () => {
            const userData = localStorage.getItem('user');
            if (userData) {
                try {
                    const parsed = JSON.parse(userData);
                    setFullName(parsed.firstName && parsed.lastName
                        ? `${parsed.firstName} ${parsed.lastName}`
                        : (parsed.username || parsed.name || "Guest Operator")
                    );
                } catch (e) { console.error(e); }
            }
        };
        syncUser();

        const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleEsc);
        window.addEventListener('authChanged', syncUser);
        return () => {
            window.removeEventListener('authChanged', syncUser);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [onClose]);

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-[var(--surface)] p-8 rounded-none border-2 border-[var(--border-color)] max-w-4xl w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative">

                <button onClick={onClose} className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors text-2xl font-bold p-2">✕</button>

                <h2 className="text-3xl font-black mb-6 text-center text-[var(--primary)] uppercase italic tracking-tighter">
                    {isHistory ? "Test_Record_Archive" : "Test_Analysis_Complete"}
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mb-8 font-mono text-sm">
                    <StatBox label="Right" value={right} color="text-green-500" />
                    <StatBox label="Wrong" value={wrong} color="text-red-500" />
                    <StatBox label="Missed" value={missed} color="text-slate-400" />
                    <StatBox label="Extra Words" value={extra} color="text-blue-400" />
                    <StatBox label="Extra Spaces" value={extraSpaces} color="text-yellow-500" />
                    <StatBox label="Accuracy" value={`${Math.round(accuracy)}%`} />
                </div>

                <div className="mb-8 p-6 bg-black/40 border-2 border-white/10 font-mono text-lg leading-relaxed max-h-80 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                    <div className="flex flex-wrap gap-x-2 gap-y-1">
                        {wordAnalysis && wordAnalysis.length > 0 ? (
                            wordAnalysis.map((item, i) => {
                                const status = item.status?.toLowerCase();
                                let classNames = "px-1 transition-all rounded-sm ";

                                if (status === 'correct') classNames += "!text-white";
                                else if (status === 'wrong') classNames += "!text-red-500 !bg-red-500/10 border border-red-500/30";
                                else if (status === 'extra') classNames += "!text-blue-400 border-b-2 border-blue-400/50";
                                else if (status === 'missed') classNames += "!text-white/20 line-through decoration-white/40 italic";

                                return (
                                    <span key={i} className={classNames} title={item.expected ? `Expected: ${item.expected}` : ""}>
                                        {item.word || item.actual || ""}
                                    </span>
                                );
                            })
                        ) : (
                            <div className="w-full text-center py-4 text-white/20 italic select-none">DATA_LOG_EMPTY</div>
                        )}
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <DownloadResults
                        wpm_net={wpm_net}
                        wpm_gross={wpm_gross}
                        accuracy={accuracy}
                        mistakes={mistakes}
                        backspaces={backspaces}
                        userName={fullName}
                        wordAnalysis={wordAnalysis}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                        {/* ONLY SHOW SAVE BUTTON IF NOT IN HISTORY MODE */}
                        {!isHistory && Boolean(onSave) && (
                            <button
                                onClick={handleSaveClick}
                                disabled={isSaving}
                                className={`brutalist-button bg-(--primary) text-black hover:opacity-90 ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isSaving ? "[ SYNCHRONIZING... ]" : "[ SAVE TO DATABASE ]"}
                            </button>
                        )}

                        <button
                            onClick={onRestart || onClose}
                            className={`brutalist-button bg-black/20 hover:bg-black/40 text-(--foreground) ${(!isHistory && Boolean(onSave)) ? '' : 'md:col-span-2'}`}
                        >
                            {onRestart ? "[ NEW_TEST_SEQUENCE ]" : "[ CLOSE_VIEWER ]"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

const StatBox = ({ label, value, color = "text-(--foreground)" }: any) => (
    <div className="text-center p-3 bg-[var(--background)] border border-[var(--border-color)]">
        <p className="text-[10px] text-[var(--text-muted)] uppercase mb-1">{label}</p>
        <p className={`text-xl font-black ${color}`}>{value}</p>
    </div>
);