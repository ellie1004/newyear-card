"use client";

import { useState } from "react";
import { SelectionStep } from "@/components/SelectionStep";
import { CardDisplay } from "@/components/CardDisplay";
import { Sparkles, ArrowRight, Check, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type Step = "input" | "text-selection" | "image-generation" | "result";

const THEMES = [
  {
    id: "vangogh",
    label: "Van Gogh Oil",
    emoji: "🎨",
    prompt: "Post-impressionist oil painting in the style of Van Gogh, thick impasto brushwork, swirling starry night sky with a bright golden sun, deep blues and vibrant yellows, museum quality texture.",
    textContext: "A deeply emotional and artistic message. Use poetic language, metaphors about stars, light, and passion. Focus on warmth and vibrant energy."
  },
  {
    id: "sumukhwa",
    label: "Elegant Ink (Sumukhwa)",
    emoji: "🖌️",
    prompt: "Traditional Korean ink wash painting (Sumukhwa), minimalist mountain landscape with a rising sun, elegant brushstrokes on aged rice paper, lots of negative space, subtle gold leaf accents, serene and balanced.",
    textContext: "A polite and elegant message in a traditional Korean tone. Focus on serenity, balance, and noble wishes. Use respectful honorifics."
  },
  {
    id: "stained-glass",
    label: "Sacred Stained Glass",
    emoji: "⛪",
    prompt: "Detailed stained glass window showing a sacred biblical scene like the nativity or angels, colorful light passing through glass pieces, thick lead lines, radiant and holy atmosphere, cathedral style.",
    textContext: "A warm Protestant Christian blessing. Focus on God's grace, guidance, and light for the New Year. Use phrases like 'May God's blessing be with you'. **Do NOT describe the stained glass or the artwork.**"
  },
  {
    id: "mystical-forest",
    label: "Mystical Forest",
    emoji: "🌲",
    prompt: "Mystical forest at sunrise, sunbeams filtering through fog and ancient trees, magical atmosphere, soft golden glow, cinematic lighting, deep greens and gold colors.",
    textContext: "A magical and hopeful message. Focus on new beginnings, growth, peace, and the mystery of the future. Use nature metaphors."
  },
  {
    id: "vintage-botanical",
    label: "Vintage Botanical",
    emoji: "🌿",
    prompt: "Vintage botanical illustration of festive winter flowers and holly, aged paper texture, muted greens and reds, detailed line drawings with gentle watercolor wash, antique style.",
    textContext: "A classic and nostalgic message. Focus on enduring friendship, natural beauty, and simple joys. Warm and cozy tone."
  },
  {
    id: "modern-minimalist",
    label: "Modern Minimalist",
    emoji: "🔷",
    prompt: "Modern minimalist abstract background, soft fluid organic shapes, pastel gradients (blue, purple, and mint), clean white space, trendy corporate art style, high resolution, professional.",
    textContext: "A smart, concise, and professional New Year greeting. Modern and hopeful tone. Suitable for business colleagues or friends. Do NOT describe the shapes."
  }
];

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>("input");
  const [selections, setSelections] = useState({
    sender: "",
    receiver: "",
    relationship: "",
    tone: "",
    theme: "",
  });
  const [generatedTexts, setGeneratedTexts] = useState<string[]>([]);
  const [selectedText, setSelectedText] = useState("");
  const [generatedImage, setGeneratedImage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Step 1: Generate Text Options
  const handleGenerateText = async () => {
    setIsLoading(true);
    try {
      const selectedTheme = THEMES.find(t => t.id === selections.theme);
      const response = await fetch("/api/generate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: selections.sender,
          receiver: selections.receiver,
          relationship: selections.relationship,
          tone: selections.tone,
          theme: selectedTheme?.textContext || selections.theme, // Send textContext
        }),
      });
      const data = await response.json();
      if (data.messages) {
        setGeneratedTexts(data.messages);
        setCurrentStep("text-selection");
      }
    } catch (error) {
      console.error(error);
      alert("메시지 생성 실패");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Generate Image based on selected text
  const handleGenerateImage = async (text: string) => {
    setSelectedText(text);
    setIsLoading(true);
    setCurrentStep("image-generation"); // Show loading state specifically for image
    try {
      const selectedTheme = THEMES.find(t => t.id === selections.theme);
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          theme: selectedTheme?.prompt || selections.theme, // Send visual prompt
          tone: selections.tone
        }),
      });
      const data = await response.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setCurrentStep("result");
      }
    } catch (error) {
      console.error(error);
      alert("이미지 생성 실패");
      setCurrentStep("text-selection"); // Go back if failed
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setCurrentStep("input");
    setSelections({ sender: "", receiver: "", relationship: "", tone: "", theme: "" });
    setGeneratedTexts([]);
    setSelectedText("");
    setGeneratedImage("");
  };

  const canGenerateText = selections.sender && selections.receiver && selections.relationship && selections.tone && selections.theme;

  return (
    <main className="min-h-screen bg-[#F4F1EA] text-[#1a1a1a] selection:bg-[#A51C30]/20 font-sans overflow-x-hidden">
      {/* Harvard Style Background - Subtle Paper Texture */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] mix-blend-multiply" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 max-w-5xl flex flex-col min-h-screen">
        {/* Header */}
        <header className="flex justify-between items-center mb-16 border-b-2 border-[#A51C30]/10 pb-6">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={reset}>
            <div className="w-12 h-12 bg-[#A51C30] flex items-center justify-center shadow-md rounded-sm transition-transform duration-300 group-hover:scale-105">
              <span className="font-playfair font-bold text-2xl text-white">H</span>
            </div>
            <div className="flex flex-col">
              <span className="font-playfair font-bold text-2xl tracking-tight text-[#1a1a1a] leading-none group-hover:text-[#A51C30] transition-colors duration-300">NewYear.AI</span>
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#A51C30] font-medium mt-1">Veritas Edition</span>
            </div>
          </div>
          {currentStep !== "input" && (
            <button onClick={reset} className="text-xs font-bold tracking-widest uppercase text-[#A51C30] hover:text-[#1a1a1a] transition-colors border-b border-transparent hover:border-[#1a1a1a] pb-0.5">
              처음으로
            </button>
          )}
        </header>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col items-center justify-center pb-20">
          <AnimatePresence mode="wait">

            {/* STEP 1: INPUTS */}
            {currentStep === "input" && (
              <motion.div
                key="input"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30, filter: "blur(10px)" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-3xl"
              >
                <div className="text-center mb-16 space-y-8">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-5 py-2 border border-[#A51C30] bg-white/50 backdrop-blur-sm text-[#A51C30] text-[11px] font-bold tracking-[0.2em] uppercase mb-4 shadow-sm"
                  >
                    <span className="w-1.5 h-1.5 bg-[#A51C30] rounded-full animate-pulse" />
                    AI GEN 시대 리더의 선택
                    <span className="w-1.5 h-1.5 bg-[#A51C30] rounded-full animate-pulse" />
                  </motion.div>

                  <h1 className="text-6xl md:text-8xl font-playfair font-black text-[#1a1a1a] tracking-tighter leading-none">
                    품격 있는 <br />
                    <span className="text-[#A51C30] inline-block mt-2 border-b-4 border-[#A51C30]/20 pb-2">새해 인사</span>
                  </h1>

                  <p className="text-xl text-[#4a4a4a] font-gowun font-medium max-w-lg mx-auto leading-relaxed pt-4">
                    "진심을 담은 말 한마디가 마음을 잇습니다." <br />
                    <span className="text-[#A51C30]/80 text-base mt-2 block">AI가 당신의 품격에 맞는 특별한 연하장을 디자인합니다.</span>
                  </p>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="bg-white p-10 md:p-12 rounded-sm shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-[#e0e0e0] relative"
                >
                  {/* Decorative Corner */}
                  <div className="absolute top-0 left-0 w-20 h-20 border-t-4 border-l-4 border-[#A51C30] -mt-2 -ml-2" />
                  <div className="absolute bottom-0 right-0 w-20 h-20 border-b-4 border-r-4 border-[#A51C30] -mb-2 -mr-2" />

                  <div className="space-y-12">

                    {/* Name Inputs */}
                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider ml-1">보내는 분 (From)</label>
                        <input
                          type="text"
                          placeholder="이름 입력"
                          value={selections.sender}
                          onChange={(e) => setSelections({ ...selections, sender: e.target.value })}
                          className="w-full bg-[#F9F9F9] border-b-2 border-[#e0e0e0] px-4 py-3 text-[#1a1a1a] placeholder:text-[#999] focus:outline-none focus:border-[#A51C30] focus:bg-white transition-all font-gowun text-lg"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wider ml-1">받는 분 (To)</label>
                        <input
                          type="text"
                          placeholder="이름 입력"
                          value={selections.receiver}
                          onChange={(e) => setSelections({ ...selections, receiver: e.target.value })}
                          className="w-full bg-[#F9F9F9] border-b-2 border-[#e0e0e0] px-4 py-3 text-[#1a1a1a] placeholder:text-[#999] focus:outline-none focus:border-[#A51C30] focus:bg-white transition-all font-gowun text-lg"
                        />
                      </div>
                    </div>

                    <div className="h-px bg-[#e0e0e0] w-full" />

                    <SelectionStep
                      title="관계"
                      options={["가족", "친구", "연인", "동료", "상사", "은사님"]}
                      selected={selections.relationship}
                      onSelect={(val) => setSelections({ ...selections, relationship: val })}
                    />
                    <SelectionStep
                      title="분위기"
                      options={["따뜻한", "정중한", "재치있는", "감동적인", "시적인"]}
                      selected={selections.tone}
                      onSelect={(val) => setSelections({ ...selections, tone: val })}
                    />

                    {/* Theme Selection - Custom UI */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-bold text-[#1a1a1a] uppercase tracking-wider ml-1">테마 (Theme)</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {THEMES.map((theme) => (
                          <div
                            key={theme.id}
                            onClick={() => setSelections({ ...selections, theme: theme.id })}
                            className={cn(
                              "relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 flex flex-col items-center gap-3 hover:-translate-y-1",
                              selections.theme === theme.id
                                ? "border-[#A51C30] bg-[#A51C30]/5 ring-1 ring-[#A51C30]"
                                : "border-[#e0e0e0] bg-white hover:border-[#A51C30]/50 hover:shadow-md"
                            )}
                          >
                            <span className="text-4xl filter drop-shadow-sm">{theme.emoji}</span>
                            <div className="text-center">
                              <div className="font-bold text-[#1a1a1a] text-sm">{theme.label}</div>
                            </div>

                            {selections.theme === theme.id && (
                              <div className="absolute top-2 right-2 w-5 h-5 bg-[#A51C30] rounded-full flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={handleGenerateText}
                      disabled={!canGenerateText || isLoading}
                      className="w-full py-5 bg-[#1a1a1a] text-white font-bold text-lg hover:bg-[#A51C30] transition-all duration-300 disabled:opacity-50 disabled:hover:bg-[#1a1a1a] flex items-center justify-center gap-3 shadow-lg uppercase tracking-widest mt-8 group"
                    >
                      {isLoading ? (
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          메시지 생성하기 <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* STEP 2: TEXT SELECTION */}
            {currentStep === "text-selection" && (
              <motion.div
                key="text-selection"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-4xl"
              >
                <div className="text-center mb-16">
                  <h2 className="text-4xl font-playfair font-bold text-[#1a1a1a] mb-4">메시지를 선택하세요</h2>
                  <div className="w-20 h-1 bg-[#A51C30] mx-auto mb-6" />
                  <p className="text-[#4a4a4a] font-gowun italic">가장 마음에 와닿는 문구를 골라주세요.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {generatedTexts.map((text, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      onClick={() => handleGenerateImage(text)}
                      className="group relative p-8 bg-white border border-[#e0e0e0] shadow-sm hover:shadow-xl hover:border-[#A51C30] cursor-pointer transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between min-h-[280px]"
                    >
                      <div className="absolute top-0 left-0 w-full h-1 bg-[#A51C30] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />

                      <div className="mb-6">
                        <span className="text-6xl font-playfair text-[#e0e0e0] group-hover:text-[#A51C30]/20 transition-colors">“</span>
                      </div>

                      <p className="text-lg leading-relaxed font-gowun text-[#1a1a1a] word-keep-all text-center">
                        {text}
                      </p>

                      <div className="mt-6 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                        <span className="text-xs font-bold text-[#A51C30] uppercase tracking-widest border-b border-[#A51C30]">선택하기</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 3: LOADING IMAGE */}
            {currentStep === "image-generation" && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <div className="relative w-24 h-24 mx-auto mb-8">
                  <div className="absolute inset-0 border-2 border-[#e0e0e0] rounded-full" />
                  <div className="absolute inset-0 border-2 border-t-[#A51C30] rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-playfair font-bold text-[#A51C30] text-2xl">H</span>
                  </div>
                </div>
                <h3 className="text-2xl font-playfair font-bold text-[#1a1a1a] mb-2">카드를 디자인하고 있습니다...</h3>
                <p className="text-[#4a4a4a] font-gowun italic">AI가 당신만을 위한 작품을 그리고 있습니다.</p>
              </motion.div>
            )}

            {/* STEP 4: RESULT */}
            {currentStep === "result" && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-md"
              >
                <div className="bg-white p-4 shadow-2xl border border-[#e0e0e0] rotate-1 transform transition-transform hover:rotate-0 duration-500">
                  <CardDisplay imageUrl={generatedImage} message={selectedText} />
                </div>

                <div className="mt-12 flex justify-center gap-6">
                  <button
                    onClick={() => setCurrentStep("text-selection")}
                    className="px-8 py-3 bg-white border border-[#e0e0e0] text-[#1a1a1a] hover:border-[#A51C30] hover:text-[#A51C30] transition-all text-xs font-bold uppercase tracking-widest shadow-sm"
                  >
                    다른 문구 선택
                  </button>
                  <button
                    onClick={reset}
                    className="px-8 py-3 bg-[#1a1a1a] text-white hover:bg-[#A51C30] transition-all text-xs font-bold uppercase tracking-widest shadow-lg"
                  >
                    처음부터 다시하기
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="py-6 text-center text-gray-400 text-xs tracking-widest">
          <span className="font-medium text-gray-500">NuGuNaAi</span> <span className="font-light">by. Ellie</span>
        </footer>
      </div>
    </main>
  );
}
