import React from "react";
import { memo } from "react";

// Use forwardRef so the Engine can track the current letter
const Letter = memo(React.forwardRef(({ char, status, isCurrent }: any, ref: any) => {
    let colorClass = "text-[var(--text-muted)] opacity-50";
    if (status === 'correct') colorClass = "text-[var(--foreground)] font-medium";
    if (status === 'wrong') colorClass = "text-[var(--error)] bg-[var(--error)]/10 border-b-2 border-[var(--error)]";

    return (
        <span
            ref={ref}
            className={`text-2xl lg:text-3xl font-mono leading-relaxed px-px 
                ${colorClass} 
                ${isCurrent ? 'bg-(--primary) text-white' : ''}`}
        >
            {char}
        </span>
    );
}));