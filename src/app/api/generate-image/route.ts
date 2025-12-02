import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { message, theme, tone } = await req.json();
        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: "API key not configured" },
                { status: 500 }
            );
        }

        // Generate Image Prompt based on the specific message and theme
        // Direct prompt construction for speed optimization
        const imagePrompt = `
          ${theme}
          Tone: ${tone}
          Context: ${message}
          Style: Masterpiece, 8k resolution, highly detailed, vertical aspect ratio (3:4), negative space for text.
        `.trim();

        // Use Pollinations.ai
        const encodedPrompt = encodeURIComponent(imagePrompt + " masterpiece, best quality, 8k, ultra detailed");
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=1066&nologo=true&seed=${Math.floor(Math.random() * 1000)}`;

        return NextResponse.json({ imageUrl });

    } catch (error: any) {
        console.error("Image generation error:", error);
        return NextResponse.json(
            { error: "Failed to generate image", details: error.message },
            { status: 500 }
        );
    }
}
