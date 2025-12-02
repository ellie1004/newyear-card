"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SelectionStepProps {
    title: string;
    options: string[];
    selected: string;
    onSelect: (value: string) => void;
}

export function SelectionStep({ title, options, selected, onSelect }: SelectionStepProps) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#1a1a1a] font-playfair border-l-4 border-[#A51C30] pl-3">{title}</h3>
            <div className="flex flex-wrap gap-3">
                {options.map((option) => (
                    <button
                        key={option}
                        onClick={() => onSelect(option)}
                        className={cn(
                            "px-5 py-2.5 rounded-sm text-sm font-medium transition-all duration-300 border shadow-sm",
                            selected === option
                                ? "bg-[#A51C30] text-white border-[#A51C30] shadow-md transform -translate-y-0.5"
                                : "bg-white text-[#4a4a4a] border-[#e0e0e0] hover:border-[#A51C30]/50 hover:text-[#A51C30] hover:bg-[#f9f9f9]"
                        )}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
}
