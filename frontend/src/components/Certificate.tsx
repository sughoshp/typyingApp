"use client";

import React, { useEffect, useRef, useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const CERT_COLORS = {
    NAVY: '#0f172a',
    OFF_WHITE: '#f8fafc',
    GOLD: '#a47e3c', // Keep this golden color
    BORDER_LIGHT: '#cbd5e1'
};

interface DownloadResultsProps {
    userName?: string;
    wpm_gross: number;
    wpm_net: number;
    accuracy: number;
    mistakes: number;
    backspaces: number;
    wordAnalysis: { word: string; status: 'correct' | 'wrong' | 'missed' | 'extra'; expected?: string }[];
}

export default function DownloadResults({
    wpm_net,
    accuracy,
    mistakes,
    backspaces,
    userName = "John Doe",
    wordAnalysis
}: DownloadResultsProps) {
    const certificateRef = useRef<HTMLDivElement>(null);
    const [origin, setOrigin] = useState("");

    useEffect(() => {
        setOrigin(window.location.origin);
    }, []);

    const downloadPDF = async () => {
        const element = certificateRef.current;
        if (!element) return;

        try {
            const canvas = await html2canvas(element, {
                scale: 3, // High-res
                backgroundColor: "#ffffff",
                useCORS: true,
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`MTW_Result_${userName.replace(/\s/g, '_')}.pdf`);
        } catch (err) {
            console.error("PDF_GEN_ERROR:", err);
        }
    };

    const totalWords = wordAnalysis?.length || 0;

    return (
        <>
            <button onClick={downloadPDF} className="brutalist-button w-full text-center">
                [ DOWNLOAD_SCORE_REPORT ]
            </button>

            {/* Hidden Certificate Template */}
            <div className="absolute left-[-9999px] top-0">
                <div ref={certificateRef} style={{
                    width: '800px', // Portrait
                    padding: '20px', // Outer padding for the frame
                    backgroundColor: 'white',
                    fontFamily: "'Inter', sans-serif",
                    color: '#334155',
                    position: 'relative',
                    border: `12px solid ${CERT_COLORS.NAVY}` // Navy Outer Border
                }}>

                    {/* RESTORED: Golden Inner Border */}
                    <div style={{
                        width: '100%',
                        height: '100%',
                        border: `2px solid ${CERT_COLORS.GOLD}`, // Golden Line
                        padding: '40px', // Actual content padding
                        position: 'relative',
                        boxSizing: 'border-box'
                    }}>

                        {/* Logo & Header */}
                        <div style={{ textAlign: 'center' }}>
                            {/* Logo: ENLARGED to 100px */}
                            <img src={`${origin}/logoNew.jpeg`} alt="Logo" style={{ height: '100px', marginBottom: '15px' }} />
                            <h1 style={{ fontSize: '38px', fontWeight: '900', color: CERT_COLORS.NAVY, margin: 0, fontFamily: 'serif' }}>Mock Exam Certificate</h1>
                        </div>

                        {/* Awarded To */}
                        <div style={{ textAlign: 'center', marginTop: '30px' }}>
                            <div style={{ backgroundColor: CERT_COLORS.NAVY, color: 'white', padding: '8px 40px', display: 'inline-block', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold' }}>AWARDED TO:</div>
                            <div style={{ marginTop: '15px' }}>
                                <p style={{ margin: 0, fontSize: '12px', opacity: 0.6 }}>[NAME]</p>
                                <h2 style={{ fontSize: '32px', margin: '5px 0 10px 0', borderBottom: '1px solid #cbd5e1', display: 'inline-block', minWidth: '300px', fontWeight: '800' }}>{userName}</h2>
                                <p style={{ margin: 0, fontSize: '12px', opacity: 0.6 }}>[USER ID]</p>
                                <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>MTW-{Math.floor(100000 + Math.random() * 900000)}</p>
                            </div>
                        </div>

                        {/* Test Meta Metadata */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1px', backgroundColor: CERT_COLORS.BORDER_LIGHT, border: `1px solid ${CERT_COLORS.BORDER_LIGHT}`, marginTop: '30px' }}>
                            <div style={{ backgroundColor: CERT_COLORS.OFF_WHITE, padding: '10px', textAlign: 'center' }}>
                                <p style={{ fontSize: '11px', fontWeight: 'bold', margin: 0 }}>[TEST NO.]</p>
                                <p style={{ fontSize: '16px', margin: 0 }}>#00{Math.floor(Math.random() * 99)}</p>
                            </div>
                            <div style={{ backgroundColor: CERT_COLORS.OFF_WHITE, padding: '10px', textAlign: 'center' }}>
                                <p style={{ fontSize: '11px', fontWeight: 'bold', margin: 0 }}>[DATE, TIME & SECOND]</p>
                                <p style={{ fontSize: '16px', margin: 0 }}>{new Date().toLocaleString()}</p>
                            </div>
                        </div>

                        {/* performance Summary (Streamlined) */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px', marginTop: '30px', padding: '15px 0', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>

                            {/* Speed Display */}
                            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                <p style={{ fontSize: '12px', fontWeight: 'bold', color: CERT_COLORS.NAVY }}>[SPEED]</p>
                                <p style={{ fontSize: '64px', fontWeight: '900', margin: 0, color: CERT_COLORS.NAVY, lineHeight: 1 }}>{wpm_net}</p>
                                <p style={{ fontSize: '16px', fontWeight: 'bold', marginTop: '5px' }}>WORDS PER MINUTE</p>
                            </div>

                            {/* Accuracy Graphic */}
                            <div style={{ textAlign: 'center' }}>
                                <p style={{ fontSize: '12px', fontWeight: 'bold', color: CERT_COLORS.NAVY }}>[ACCURACY]</p>
                                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '5px', height: '60px', margin: '10px 0' }}>
                                    {[20, 40, 60, 80, 100].map((h, i) => (
                                        <div key={i} style={{ width: '18px', height: `${h}%`, backgroundColor: accuracy >= h ? CERT_COLORS.NAVY : '#e2e8f0' }} />
                                    ))}
                                </div>
                                <p style={{ fontSize: '24px', fontWeight: '900', margin: 0 }}>{accuracy}%</p>
                            </div>
                        </div>

                        {/* Numeric Data Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '20px', textAlign: 'center', paddingBottom: '30px' }}>
                            <div style={{ borderRight: '1px solid #cbd5e1' }}>
                                <p style={{ fontSize: '10px', fontWeight: 'bold', opacity: 0.6 }}>[TOTAL WORD]</p>
                                <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{totalWords}</p>
                            </div>
                            <div style={{ borderRight: '1px solid #cbd5e1' }}>
                                <p style={{ fontSize: '10px', fontWeight: 'bold', opacity: 0.6 }}>[TYPED WORD]</p>
                                <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{totalWords - mistakes}</p>
                            </div>
                            <div style={{ borderRight: '1px solid #cbd5e1' }}>
                                <p style={{ fontSize: '10px', fontWeight: 'bold', opacity: 0.6 }}>[PENDING]</p>
                                <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>0</p>
                            </div>
                            <div>
                                <p style={{ fontSize: '10px', fontWeight: 'bold', opacity: 0.6 }}>[BACKSPACE]</p>
                                <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{backspaces}</p>
                            </div>
                        </div>

                        {/* Footer & Quote Section */}
                        <div style={{ marginTop: 'auto', textAlign: 'center', color: 'white', backgroundColor: CERT_COLORS.NAVY, padding: '30px', position: 'relative' }}>
                            <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', width: '30px', height: '30px', backgroundColor: CERT_COLORS.GOLD, borderRadius: '50%', border: '4px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>★</div>
                            <p style={{ fontStyle: 'italic', fontSize: '18px', fontFamily: 'serif', margin: '0 0 15px 0' }}>
                                "Precision and speed are built, not born. Keep practicing, and your fingers will find their perfect rhythm."
                            </p>
                            <p style={{ fontSize: '12px', opacity: 0.8, margin: 0 }}>Contact no. +91 7058728975</p>
                            <p style={{ fontSize: '14px', fontWeight: 'bold', margin: 0 }}>www.mytypingwala.com website</p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}