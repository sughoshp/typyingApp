"use client";

import { useState, useEffect, Suspense } from 'react'; // Added Suspense
import { useSearchParams } from 'next/navigation';
import TypingEngine from '@/components/TypingEngine';
import ResultsModal from '@/components/ResultsModal';
import ProtectedRoute from '@/components/ProtectedRoute';
import HistoryTable from '@/components/HistoryTable';
import { apiRequest } from '@/app/lib/api';

// --- TYPING ANALYSIS LOGIC (Kept exactly as you provided) ---
type WordStatus = 'correct' | 'wrong' | 'missed' | 'extra';
export const analyzeTyping = (original: string, typed: string) => {
    const extraSpaceMatches = typed.match(/\s{2,}/g) || [];
    const extraSpaces = extraSpaceMatches.reduce((acc, match) => acc + (match.length - 1), 0);
    const fullExpected = original.split(/\s+/).filter(Boolean);
    const actual = typed.split(/\s+/).filter(Boolean);
    const lookAheadBuffer = 15;
    const expected = fullExpected.slice(0, actual.length + lookAheadBuffer);
    const n = expected.length;
    const m = actual.length;
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    const parent = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));

    for (let i = 0; i <= n; i++) { dp[i][0] = i; parent[i][0] = 'delete'; }
    for (let j = 0; j <= m; j++) { dp[0][j] = j; parent[0][j] = 'insert'; }

    for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
            if (expected[i - 1] === actual[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
                parent[i][j] = 'match';
            } else {
                const replace = dp[i - 1][j - 1] + 1;
                const insert = dp[i][j - 1] + 1;
                const del = dp[i - 1][j] + 1;
                const min = Math.min(replace, insert, del);
                dp[i][j] = min;
                if (min === replace) parent[i][j] = 'replace';
                else if (min === insert) parent[i][j] = 'insert';
                else parent[i][j] = 'delete';
            }
        }
    }

    let minScore = Infinity;
    let bestI = n;
    for (let i = 0; i <= n; i++) {
        if (dp[i][m] <= minScore) {
            minScore = dp[i][m];
            bestI = i;
        }
    }

    let i = bestI, j = m;
    const wordAnalysis: any[] = [];
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0) {
            const op = parent[i][j];
            if (op === 'match') { wordAnalysis.unshift({ word: actual[j - 1], status: 'correct' }); i--; j--; }
            else if (op === 'replace') { wordAnalysis.unshift({ word: actual[j - 1], status: 'wrong', expected: expected[i - 1] }); i--; j--; }
            else if (op === 'insert') { wordAnalysis.unshift({ word: actual[j - 1], status: 'extra' }); j--; }
            else { wordAnalysis.unshift({ word: expected[i - 1], status: 'missed' }); i--; }
        } else if (j > 0) { wordAnalysis.unshift({ word: actual[j - 1], status: 'extra' }); j--; }
        else if (i > 0) { wordAnalysis.unshift({ word: expected[i - 1], status: 'missed' }); i--; }
    }

    const remainingPassage = fullExpected.slice(bestI);
    const completeWordAnalysis = [...wordAnalysis, ...remainingPassage.map(word => ({ word, status: 'missed' as WordStatus }))];
    const right = wordAnalysis.filter(w => w.status === 'correct').length;
    const wrong = wordAnalysis.filter(w => w.status === 'wrong').length;
    const missedTotal = wordAnalysis.filter(w => w.status === 'missed').length + remainingPassage.length;
    const extra = wordAnalysis.filter(w => w.status === 'extra').length;
    const totalErrors = Math.round(wrong + missedTotal + extra + extraSpaces);
    const totalPossibleWords = fullExpected.length;
    const accuracyRaw = totalPossibleWords > 0 ? ((totalPossibleWords - totalErrors) / totalPossibleWords) * 100 : 0;

    return { wordAnalysis: completeWordAnalysis, right, wrong, missed: missedTotal, extra, extraSpaces, accuracy: Math.max(0, Math.round(accuracyRaw)) };
};

type Phase = 'instructions' | 'test';
type LayoutMode = 'horizontal' | 'vertical';

// --- NEW SUB-COMPONENT FOR THE CORE LOGIC ---
function TypingContent() {
    const searchParams = useSearchParams();
    const testId = searchParams.get('id');
    const [timeLeft, setTimeLeft] = useState(600);
    const [isActive, setIsActive] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [settings, setSettings] = useState({ orientation: 'horizontal', showHighlight: true });
    const [allowBackspace, setAllowBackspace] = useState(true);
    const [phase, setPhase] = useState<Phase>('instructions');
    const [userInput, setUserInput] = useState("");
    const [results, setResults] = useState<any>(null);
    const [contents, setContents] = useState<any[]>([]);
    const [selectedContent, setSelectedContent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [backspaces, setBackspaces] = useState(0);
    const [isPaperMode, setIsPaperMode] = useState(false);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Backspace') {
            if (!allowBackspace) { e.preventDefault(); return; }
            setBackspaces(prev => prev + 1);
        }
    };

    useEffect(() => {
        async function fetchContent() {
            try {
                const response = await apiRequest('/content/');
                if (response.ok) {
                    const data = await response.json();
                    setContents(data);
                    if (testId && data.length > 0) {
                        const matched = data.find((c: { _id: string; }) => c._id === testId);
                        if (matched) { setSelectedContent(matched); return; }
                    }
                    if (data.length > 0) setSelectedContent(data[0]);
                }
            } catch (err) { console.error("FAILED_TO_LOAD_CONTENT", err); } finally { setLoading(false); }
        }
        fetchContent();
    }, [testId]);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isActive && timeLeft > 0) {
            timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
        } else if (timeLeft === 0 && isActive) { handleFinishTest(); }
        return () => clearInterval(timer);
    }, [isActive, timeLeft]);

    const handleInputChange = (value: string) => {
        if (timeLeft === 0 || isFinished) return;
        if (!isActive && value.length > 0) setIsActive(true);
        setUserInput(value);
    };

    const handleFinishTest = () => {
        if (!selectedContent?.content) { setIsActive(false); return; }
        setIsActive(false);
        const timeElapsed = (600 - timeLeft) || 1;
        const analysis = analyzeTyping(selectedContent.content, userInput.trim() || "");
        const grossWpm = Math.round((userInput.trim().length / 5) / (timeElapsed / 60)) || 0;
        const totalMistakes = Math.round(analysis.wrong + analysis.missed + analysis.extra + (analysis.extraSpaces || 0));
        const netWpm = Math.max(0, grossWpm - (totalMistakes / (timeElapsed / 60)));

        setResults({ ...analysis, wpm_net: Math.round(netWpm), wpm_gross: grossWpm, duration_seconds: timeElapsed, typed_text: userInput, mistakes: totalMistakes, backspaces, mistake_log: [] });
        setIsFinished(true);
    };

    const handleSaveToDatabase = async () => {
        if (!results || !selectedContent) return;
        try {
            const mistakesOnly = (results.wordAnalysis || []).filter((item: any) => item.status !== 'correct').map((item: any, idx: number) => ({
                index: idx,
                expected: String(item.expected || item.word || "").replace(" ", " "),
                actual: String(item.status === 'missed' ? "" : item.word).replace(" ", " ")
            }));

            const payload = {
                wpm_net: Number(parseFloat(results.wpm_net || 0).toFixed(2)),
                wpm_gross: Number(parseFloat(results.wpm_gross || 0).toFixed(2)),
                accuracy: Number(parseFloat(results.accuracy || 0).toFixed(2)),
                mistakes: parseInt(results.mistakes || 0),
                backspaces: parseInt(results.backspaces || 0),
                duration_seconds: parseInt(results.duration_seconds || 0),
                content: selectedContent._id,
                typed_text: results.typed_text || "",
                mistake_log: mistakesOnly
            };

            const response = await apiRequest('/tests/submit', { method: 'POST', body: JSON.stringify(payload) });
            if (response.ok) { alert("RECORD_PERMANENTLY_STORED"); handleRestart(); }
        } catch (err) { console.error("UPLINK_CRITICAL_FAILURE", err); }
    };

    const handleRestart = () => { setResults(null); setUserInput(""); setTimeLeft(600); setIsActive(false); setIsFinished(false); setBackspaces(0); setPhase('instructions'); };
    const handleInitializeTest = () => { if (!selectedContent?.content) return; setUserInput(""); setTimeLeft(600); setIsFinished(false); setPhase('test'); };
    const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

    if (phase === 'instructions') {
        return (
            <ProtectedRoute>
                <div className="w-full max-h-screen grid lg:grid-cols-2 gap-px bg-(--border-color)">
                    <div className="bg-(--background) p-12 flex flex-col min-h-150">
                        <h2 className="text-5xl font-black uppercase tracking-tighter mb-8">Typing Tests</h2>
                        <div className="mb-6 border-l-2 border-[var(--primary)] pl-4">
                            <span className="text-[10px] font-bold text-black/40 uppercase">Selected Test:</span>
                            <h2 className="text-xl font-black uppercase italic">{selectedContent?.title || "PREPARING..."}</h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-10">
                            {/* Layout Buttons */}
                            <div className={`space-y-2 ${isPaperMode ? "opacity-30" : ""}`}>
                                <label className="text-xs text-(--primary) uppercase font-bold">[ Layout ]</label>
                                <div className="flex border-2 border-(--border-color)">
                                    <button onClick={() => setSettings({ ...settings, orientation: 'horizontal' })} className={`flex-1 p-3 ${settings.orientation === 'horizontal' ? 'bg-(--primary) text-black font-bold' : ''}`}>HORIZONTAL</button>
                                    <button onClick={() => setSettings({ ...settings, orientation: 'vertical' })} className={`flex-1 p-3 ${settings.orientation === 'vertical' ? 'bg-(--primary) text-black font-bold' : ''}`}>VERTICAL</button>
                                </div>
                            </div>
                            {/* Backspace Buttons */}
                            <div className="space-y-2">
                                <label className="text-xs text-(--primary) uppercase font-bold">[ Backspace ]</label>
                                <div className="flex border-2 border-(--border-color)">
                                    <button onClick={() => setAllowBackspace(true)} className={`flex-1 p-3 ${allowBackspace ? 'bg-(--primary) text-black font-bold' : ''}`}>ON</button>
                                    <button onClick={() => { setAllowBackspace(false); setSettings({ ...settings, showHighlight: false }); }} className={`flex-1 p-3 ${!allowBackspace ? 'bg-(--primary) text-black font-bold' : ''}`}>OFF</button>
                                </div>
                            </div>
                        </div>
                        <button onClick={handleInitializeTest} className="brutalist-button mt-4" disabled={!selectedContent}>Start Test</button>
                    </div>
                    <div className="bg-(--surface) p-12 overflow-y-auto">
                        <HistoryTable availableContents={contents} />
                    </div>
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <div className="min-h-screen w-full bg-(--background) p-12 flex flex-col">
                <div className="flex justify-between items-center mb-10 border-b-2 border-(--border-color) pb-6">
                    <div className="text-4xl font-black text-(--primary)">{formatTime(timeLeft)}</div>
                    <div className="flex gap-4">
                        <button onClick={handleRestart} className="text-red-500 border border-red-500 px-4 py-1 text-xs"> [ ABORT ] </button>
                        {!isFinished && <button onClick={handleFinishTest} className="text-(--primary) border border-(--primary) px-4 py-1 text-xs"> [ SUBMIT_NOW ] </button>}
                    </div>
                </div>
                <TypingEngine
                    layout={settings.orientation as LayoutMode}
                    content={selectedContent?.content || ""}
                    userInput={userInput}
                    onUserInputChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    blindMode={isPaperMode}
                    showHighlight={settings.showHighlight && !isPaperMode}
                    allowBackspace={allowBackspace}
                />
                {isFinished && results && (
                    <ResultsModal
                        {...results}
                        fullContent={selectedContent?.content || ""}
                        onRestart={handleRestart}
                        onSave={handleSaveToDatabase}
                        onClose={() => setResults(null)}
                    />
                )}
            </div>
        </ProtectedRoute>
    );
}

// --- MAIN PAGE EXPORT ---
export default function TypingPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-mono animate-pulse">INIT_TYPING_SEQUENCE...</div>}>
            <TypingContent />
        </Suspense>
    );
}