"use client";

import { useState, useEffect } from 'react';
import TypingEngine from '@/components/TypingEngine';
import ResultsModal from '@/components/ResultsModal';
import { apiRequest } from '@/app/lib/api';
// Import your helper function (Ensure it is exported from TypingPage or a shared /lib/utils.ts)
import { analyzeTyping } from '@/app/typing/page'

export default function InstantTypingPage() {
    const [timeLeft, setTimeLeft] = useState(60);
    const [isActive, setIsActive] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [userInput, setUserInput] = useState("");
    const [selectedContent, setSelectedContent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [backspaces, setBackspaces] = useState(0);
    const [results, setResults] = useState<any>(null);
    const [isBlindMode, setIsBlindMode] = useState(true);

    // 1. Fetch random test on load
    useEffect(() => {
        async function fetchInstantContent() {
            try {
                const response = await apiRequest('/content/');
                if (response.ok) {
                    const data = await response.json();
                    if (data.length > 0) {
                        const randomTest = data[Math.floor(Math.random() * data.length)];
                        setSelectedContent(randomTest);
                    }
                }
            } catch (err) {
                console.error("INSTANT_LOAD_FAILURE", err);
            } finally {
                setLoading(false);
            }
        }
        fetchInstantContent();
    }, []);

    // 2. Timer Logic
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isActive && timeLeft > 0) {
            timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        } else if (timeLeft === 0 && isActive) {
            handleFinishTest();
        }
        return () => clearInterval(timer);
    }, [isActive, timeLeft]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Backspace') {
            setBackspaces(prev => prev + 1);
        }
    };

    const handleInputChange = (value: string) => {
        if (!isActive && value.length > 0) setIsActive(true);
        setUserInput(value);
    };

    const handleFinishTest = () => {
        if (!selectedContent?.content) return;

        setIsActive(false);
        const timeElapsed = (60 - timeLeft) || 1;

        // --- POWERFUL ANALYSIS INSTEAD OF SIMPLE FILTER ---
        const analysis = analyzeTyping(selectedContent.content, userInput);

        // Professional WPM Calculation
        const grossWpm = Math.round((userInput.length / 5) / (timeElapsed / 60)) || 0;
        const totalMistakes = analysis.wrong + analysis.extra + analysis.missed;
        const netWpm = Math.max(0, grossWpm - (totalMistakes / (timeElapsed / 60)));

        setResults({
            ...analysis,
            wpm_net: Math.round(netWpm),
            wpm_gross: grossWpm,
            duration_seconds: timeElapsed,
            backspaces: backspaces,
            typed_text: userInput,
            mistakes: totalMistakes
        });

        setIsFinished(true);
    };

    const handleRestart = () => {
        window.location.reload(); // Quickest way for "Instant" mode to get a fresh random test
    };

    if (loading) return (
        <div className="min-h-screen bg-(--background) flex items-center justify-center font-mono text-(--primary) animate-pulse">
            [ INITIALIZING_RANDOM_DATA_STREAM... ]
        </div>
    );

    return (
        <div className="min-h-screen bg-(--background) p-12 flex flex-col">
            {/* Header Area */}
            <div className="flex justify-between items-center mb-10 border-b-2 border-(--border-color) pb-6">
                <div className="font-mono text-4xl font-black text-(--primary)">
                    00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                </div>

                {/* Optional Toggle for UX */}
                <button
                    onClick={() => setIsBlindMode(!isBlindMode)}
                    className="text-[10px] border border-(--primary) font-bold px-2 py-2 rounded hover:bg-(--primary) hover:text-black transition-colors"
                >
                    {isBlindMode ? "Highlights OFF" : "Highlights ON"}
                </button>

                <div className="text-right">
                    <span className="block text-[10px] font-bold text-(--primary) uppercase tracking-widest">Random Challenge</span>
                    <span className="font-mono text-xl text-white italic uppercase">
                        {selectedContent?.title || "UNNAMED_STREAM"}
                    </span>
                </div>
            </div>

            {/* Engine Area */}
            <TypingEngine
                layout="horizontal"
                content={selectedContent?.content || ""}
                userInput={userInput}
                onUserInputChange={handleInputChange}
                onKeyDown={handleKeyDown}

                // CRITICAL FIX: Use the state to drive the logic
                // If showHighlight is FALSE, the engine should trigger the uniform grey style
                showHighlight={!isBlindMode}
                allowBackspace={true}
                blindMode={false}
            />

            {/* Results Modal */}
            {isFinished && results && (
                <ResultsModal
                    {...results} // Spreads wpm, accuracy, wordAnalysis, etc.
                    fullContent={selectedContent?.content || ""}
                    userInput={results.typed_text}
                    onRestart={handleRestart}
                    onSave={null}
                    onClose={() => setIsFinished(false)}
                />
            )}
        </div>
    );
}