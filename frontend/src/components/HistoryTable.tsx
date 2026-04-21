"use client";
import { useEffect, useState } from 'react';
import { apiRequest } from '@/app/lib/api';
import ResultsModal from './ResultsModal';

// 1. Define the interface so TypeScript knows exactly what a "test" is
interface TestResult {
    created_at: string;
    wpm_net: number;
    accuracy: number;
    mistakes: number;
    backspaces: number;
    content: any;
    mistake_log?: any[];
    typed_text?: string;
    right?: number;
    wrong?: number;
    missed?: number;
    extra?: number;
    extraSpaces?: number;
}

interface HistoryTableProps {
    availableContents?: any[];
}

export default function HistoryTable({ availableContents }: HistoryTableProps) {
    // 2. Explicitly type the history state
    const [history, setHistory] = useState<TestResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewingTest, setViewingTest] = useState<any>(null);

    const getTrend = (current: number, previous: number | undefined) => {
        if (!previous) return "";
        return current > previous ? "↑" : "↓";
    };

    useEffect(() => {
        const fetchHistory = async () => {
            const res = await apiRequest('/auth/history', { method: 'GET' });
            if (res.ok) {
                const data = await res.json();
                setHistory(data);
            }
            setLoading(false);
        };
        fetchHistory();
    }, []);

    const openHistoricalAnalysis = (test: TestResult) => {
        let rawId = test.content;
        if (typeof test.content === 'object' && test.content !== null) {
            rawId = test.content.id || test.content._id || test.content.$id;
        }
        const targetId = String(rawId);

        // Optional chaining added here for safety
        const originalPassage = availableContents?.find(c => String(c._id || c.id) === targetId);

        if (!originalPassage) {
            alert("ANALYSIS_UNAVAILABLE: Passage data not found.");
            return;
        }

        const expectedWords = originalPassage.content.split(/\s+/).filter(Boolean);
        const mistakeLog = test.mistake_log || [];

        let mistakeIndex = 0;
        const fullAnalysis = expectedWords.map((expectedWord: string) => {
            const mistake = mistakeLog.find((m: any, idx: number) =>
                idx >= mistakeIndex && m.expected === expectedWord
            );

            if (mistake) {
                mistakeIndex++;
                return {
                    word: mistake.actual || expectedWord,
                    status: mistake.actual === "" ? 'missed' : 'wrong',
                    expected: expectedWord
                };
            }

            return {
                word: expectedWord,
                status: 'correct',
                expected: expectedWord
            };
        });

        setViewingTest({
            ...test,
            fullContent: originalPassage.content,
            userInput: test.typed_text || "",
            wordAnalysis: fullAnalysis,
            // Added explicit (w: any) to satisfy the filter compiler
            right: test.right || fullAnalysis.filter((w: any) => w.status === 'correct').length,
            wrong: test.wrong || fullAnalysis.filter((w: any) => w.status === 'wrong').length,
            missed: test.missed || fullAnalysis.filter((w: any) => w.status === 'missed').length,
            extra: test.extra || 0,
            extraSpaces: test.extraSpaces || 0,
            accuracy: test.accuracy,
            mode: 'history'
        });
    };

    if (loading) return <div className="font-mono animate-pulse">SYNCING_DATA...</div>;

    return (
        <div className="w-full overflow-x-auto custom-scrollbar border-2 border-(--foreground)">
            <div className="bg-(--foreground) text-(--background) px-3 py-2 md:px-4 md:py-2 font-mono text-[10px] md:text-xs font-bold uppercase flex justify-between items-center">
                <span>Recent Test Records</span>
                <span className="md:hidden opacity-50 text-[8px]">[ Swipe Left to See More ]</span>
            </div>
            <table className="w-full font-mono text-sm text-left min-w-[600px] md:min-w-full">
                <thead className="border-b-2 border-(--foreground)">
                    <tr>
                        <th className="p-4 uppercase">Date</th>
                        <th className="p-4 uppercase text-(--primary)">WPM (Net)</th>
                        <th className="p-4 uppercase">Acc%</th>
                        <th className="p-4 uppercase">Mistakes</th>
                        <th className="p-4 uppercase">Backspaces</th>
                    </tr>
                </thead>
                <tbody>
                    {history.map((test, i) => (
                        <tr key={i} onClick={() => openHistoricalAnalysis(test)} className="border-b border-(--border-color) hover:bg-(--surface-highlight) transition-colors cursor-pointer">
                            <td className="p-4 opacity-70">
                                {new Date(test.created_at).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                }).toUpperCase()}
                            </td>
                            <td className={`p-4 font-black text-xl ${test.wpm_net > 60 ? 'text-(--primary)' : 'text-(--foreground)'}`}>
                                {Math.round(test.wpm_net)}
                                <span className="text-xs ml-1 opacity-50">
                                    {/* No longer 'never' error because history is typed */}
                                    {getTrend(test.wpm_net, history[i + 1]?.wpm_net)}
                                </span>
                            </td>
                            <td className="p-4">{test.accuracy.toFixed(1)}%</td>
                            <td className="p-4 text-(--error)">{test.mistakes}</td>
                            <td className="p-4 text-(--error)">{test.backspaces}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {viewingTest && (
                <ResultsModal
                    {...viewingTest}
                    onRestart={undefined}
                    onSave={undefined}
                    onClose={() => setViewingTest(null)}
                />
            )}
        </div>
    );
}