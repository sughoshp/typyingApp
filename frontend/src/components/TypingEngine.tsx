import React, { useRef, useEffect } from 'react';

type LayoutMode = 'horizontal' | 'vertical';

interface TypingEngineProps {
    layout: LayoutMode;
    content: string;
    userInput: string;
    onUserInputChange: (value: string) => void;
    onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    showHighlight: boolean;
    allowBackspace: boolean;
    blindMode: boolean;
}

const TypingEngine: React.FC<TypingEngineProps> = ({
    layout,
    content,
    userInput,
    onUserInputChange,
    onKeyDown,
    showHighlight,
    allowBackspace,
    blindMode
}) => {
    const isVertical = layout === 'vertical';
    const scrollRef = useRef<HTMLDivElement>(null);
    const cursorRef = useRef<HTMLSpanElement>(null);

    // Auto-scroll remains active regardless of highlight state
    useEffect(() => {
        if (cursorRef.current) {
            cursorRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [userInput]);

    return (
        <div className={`flex gap-4 md:gap-6 w-full transition-all duration-500 ${isVertical ? "flex-col md:flex-row h-auto md:h-[600px]" : "flex-col"}`}>

            {/* SECTION A: SOURCE CONTENT */}
            {!blindMode && (
                <div
                    ref={scrollRef}
                    className={`${isVertical ? "w-full md:w-1/2" : "w-full h-[200px] md:h-[250px]"} p-4 md:p-8 bg-(--surface) border-2 border-(--border-color) rounded-lg overflow-y-auto relative scroll-smooth custom-scrollbar`}
                >
                    <div className="font-mono text-xl md:text-2xl leading-relaxed whitespace-pre-wrap">
                        {(content || "").split('').map((char, index) => {
                            const isCurrent = index === userInput.length;

                            // Visual Logic
                            let colorClass = "text-(--foreground)"; // Standard text color
                            let cursorClass = "";

                            if (showHighlight) {
                                // If highlight is ON, apply colors
                                colorClass = "text-(--text-muted)"; // Default muted
                                if (index < userInput.length) {
                                    colorClass = userInput[index] === char ? "text-(--primary)" : "text-red-500";
                                }
                                if (isCurrent) {
                                    cursorClass = "bg-(--primary)/20 border-b-2 border-(--primary)";
                                }
                            } else {
                                colorClass = "text-(--text-muted)";
                                cursorClass = "";
                            }

                            return (
                                <span
                                    key={index}
                                    className={`${colorClass} ${cursorClass}`}
                                    // CRITICAL: Keep ref active even if highlight is false so auto-scroll works!
                                    ref={isCurrent ? cursorRef : null}
                                >
                                    {char}
                                </span>
                            );
                        })}
                        {/* Fallback cursor for end of text */}
                        {userInput.length >= content.length && <span ref={cursorRef} />}
                    </div>
                </div>
            )}

            {/* SECTION B: INPUT TERMINAL */}
            <div className={`${(isVertical && !blindMode) ? "w-full md:w-1/2" : "w-full"} flex flex-col gap-4`}>
                {blindMode && (
                    <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 text-xs md:text-sm mb-2 font-mono">
                        <strong>OFFLINE_PAPER_MODE:</strong> TYPE_FROM_SHEET.
                    </div>
                )}
                <textarea
                    autoFocus
                    value={userInput}
                    onChange={(e) => {
                        // Logic for Backspace blocking handled in parent or here
                        onUserInputChange(e.target.value);
                    }}
                    onKeyDown={onKeyDown}
                    placeholder={blindMode ? "Start typing from your paper..." : "Initialize typing sequence..."}
                    className={`w-full ${isVertical ? "h-[200px] md:h-full" : "h-[200px] md:h-[250px]"} p-4 md:p-8 bg-(--background) border-2 border-(--primary) rounded-lg font-mono text-xl md:text-2xl focus:outline-none shadow-[4px_4px_0px_var(--primary)] resize-none`}
                    spellCheck={false}
                />
            </div>
        </div>
    );
};

export default TypingEngine;