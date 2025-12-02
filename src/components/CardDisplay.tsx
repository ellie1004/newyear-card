"use client";

import { useRef, useState, useEffect } from "react";
import html2canvas from "html2canvas";
import { Download, Edit2, Check, X, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardDisplayProps {
    imageUrl: string;
    message: string;
    onDownload?: () => void;
}

export function CardDisplay({ imageUrl, message }: CardDisplayProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    // Editing State
    const [isEditing, setIsEditing] = useState(false);
    const [currentMessage, setCurrentMessage] = useState(message);
    const [lineHeight, setLineHeight] = useState(2.0); // Default relaxed line height

    // Update local state when prop changes (new generation)
    useEffect(() => {
        setCurrentMessage(message);
    }, [message]);

    const captureCard = async () => {
        if (!cardRef.current) return null;

        // Create a clone of the card to ensure it's captured straight (without parent rotation)
        const cardElement = cardRef.current;
        const clone = cardElement.cloneNode(true) as HTMLElement;

        // Style the clone to be fixed, off-screen, and straight
        clone.style.position = "fixed";
        clone.style.top = "0";
        clone.style.left = "0";
        clone.style.zIndex = "-9999";
        clone.style.transform = "none"; // Reset any transforms
        clone.style.margin = "0";
        clone.style.width = `${cardElement.offsetWidth}px`;
        clone.style.height = `${cardElement.offsetHeight}px`;

        // Aggressively reset transforms on all children of the clone
        const allElements = clone.getElementsByTagName("*");
        for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            el.style.transform = "none";
        }

        // Append to body
        document.body.appendChild(clone);

        try {
            const canvas = await html2canvas(clone, {
                useCORS: true,
                scale: 2, // Higher quality
                backgroundColor: null,
            });
            return canvas;
        } finally {
            // Remove clone
            document.body.removeChild(clone);
        }
    };

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            const canvas = await captureCard();
            if (!canvas) return;

            const link = document.createElement("a");
            link.download = "new-year-greeting.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
        } catch (error) {
            console.error("Download failed:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const handleShare = async () => {
        setIsDownloading(true);
        try {
            const canvas = await captureCard();
            if (!canvas) return;

            canvas.toBlob(async (blob) => {
                if (!blob) return;

                const file = new File([blob], "new-year-greeting.png", { type: "image/png" });

                if (navigator.share) {
                    try {
                        await navigator.share({
                            title: '품격 있는 새해 인사',
                            text: '당신을 위한 특별한 새해 연하장이 도착했습니다.',
                            files: [file],
                        });
                    } catch (err) {
                        console.error("Share failed:", err);
                    }
                } else {
                    // Fallback for desktop or unsupported browsers
                    try {
                        await navigator.clipboard.write([
                            new ClipboardItem({
                                [blob.type]: blob
                            })
                        ]);
                        alert("이미지가 클립보드에 복사되었습니다! 메시지 창에 붙여넣기(Ctrl+V) 하세요.");
                    } catch (err) {
                        alert("이 브라우저에서는 공유 기능을 지원하지 않습니다. '저장' 버튼을 이용해주세요.");
                    }
                }
            }, "image/png");

        } catch (error) {
            console.error("Share process failed:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto animate-in fade-in zoom-in duration-700">
            <div
                ref={cardRef}
                className="relative aspect-[3/4] w-full overflow-hidden shadow-2xl group"
                style={{ backgroundColor: "#ffffff" }}
            >
                {/* White Border Frame */}
                {/* White Border Frame */}
                <div
                    className="absolute inset-0 z-20 pointer-events-none"
                    style={{ border: "16px solid #ffffff" }}
                />

                {/* Inner Gold Border */}
                <div
                    className="absolute inset-4 z-20 pointer-events-none"
                    style={{ border: "1px solid rgba(165, 28, 48, 0.3)" }}
                />

                {/* Background Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={imageUrl}
                    alt="New Year Card Background"
                    className={cn(
                        "absolute inset-0 w-full h-full object-cover transform transition-transform duration-1000",
                        !isEditing && "group-hover:scale-105"
                    )}
                    crossOrigin="anonymous"
                />

                {/* Overlay - Gradient for better text readability */}
                <div
                    className="absolute inset-0 z-10"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)" }}
                />

                {/* Message Container */}
                <div className="absolute inset-0 z-30 flex flex-col justify-between p-12 text-center">
                    {/* Spacer for top alignment if needed, or just remove the top element */}
                    <div className="pt-4"></div>

                    <div className="space-y-6 flex-1 flex items-center justify-center">
                        {/* Text Container with Background for better integration */}
                        <div className="relative w-full p-6 rounded-lg" style={{ backgroundColor: "rgba(0,0,0,0.15)", backdropFilter: "blur(2px)" }}>
                            {isEditing ? (
                                <textarea
                                    value={currentMessage}
                                    onChange={(e) => setCurrentMessage(e.target.value)}
                                    className="w-full h-full bg-transparent text-xl md:text-2xl font-gowun font-medium text-center resize-none focus:outline-none rounded p-0 drop-shadow-lg"
                                    style={{
                                        lineHeight: lineHeight,
                                        color: "#ffffff",
                                        textShadow: "0 4px 6px rgba(0,0,0,0.3)" // Match drop-shadow-lg
                                    }}
                                />
                            ) : (
                                <p
                                    className="text-xl md:text-2xl font-gowun font-medium drop-shadow-lg word-keep-all whitespace-pre-wrap"
                                    style={{
                                        lineHeight: lineHeight,
                                        color: "#ffffff"
                                    }}
                                >
                                    {currentMessage}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="pb-4">
                        {/* Seal/Stamp Effect */}
                        <div
                            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center opacity-80"
                            style={{ border: "2px solid rgba(255,255,255,0.4)" }}
                        >
                            <span
                                className="font-playfair text-xs font-bold"
                                style={{ color: "#ffffff" }}
                            >H</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            < div className="w-full space-y-4" >
                {/* Edit Controls */}
                {
                    isEditing && (
                        <div className="bg-white p-4 rounded-sm border border-[#e0e0e0] shadow-sm space-y-3 animate-in fade-in slide-in-from-top-2">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider">줄간격 (Line Height)</label>
                                <span className="text-xs text-[#A51C30] font-mono">{lineHeight.toFixed(1)}</span>
                            </div>
                            <input
                                type="range"
                                min="1.2"
                                max="3.0"
                                step="0.1"
                                value={lineHeight}
                                onChange={(e) => setLineHeight(parseFloat(e.target.value))}
                                className="w-full accent-[#A51C30] h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    )
                }

                <div className="flex gap-4 justify-center">
                    {isEditing ? (
                        <button
                            onClick={() => setIsEditing(false)}
                            className="flex items-center gap-2 px-6 py-3 bg-[#1a1a1a] text-white rounded-sm font-bold hover:bg-[#333] transition-colors shadow-md uppercase tracking-widest text-xs"
                        >
                            <Check className="w-4 h-4" />
                            완료 (Done)
                        </button>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-white text-[#1a1a1a] border border-[#e0e0e0] rounded-sm font-bold hover:border-[#A51C30] hover:text-[#A51C30] transition-colors shadow-sm uppercase tracking-widest text-xs"
                        >
                            <Edit2 className="w-4 h-4" />
                            문구 수정 (Edit)
                        </button>
                    )}

                    <div className="flex gap-2">
                        <button
                            onClick={handleShare}
                            disabled={isDownloading || isEditing}
                            className="flex items-center gap-2 px-6 py-3 bg-[#16a34a] text-white rounded-sm font-bold hover:bg-[#15803d] transition-colors disabled:opacity-50 shadow-md hover:shadow-lg uppercase tracking-widest text-xs"
                        >
                            <Share2 className="w-4 h-4" />
                            공유 (Share)
                        </button>

                        <button
                            onClick={handleDownload}
                            disabled={isDownloading || isEditing}
                            className="flex items-center gap-2 px-6 py-3 bg-[#A51C30] text-white rounded-sm font-bold hover:bg-[#8a1628] transition-colors disabled:opacity-50 shadow-md hover:shadow-lg uppercase tracking-widest text-xs"
                        >
                            <Download className="w-4 h-4" />
                            저장 (Save)
                        </button>
                    </div>
                </div>
            </div >
        </div >
    );
}
