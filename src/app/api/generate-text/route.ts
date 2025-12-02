
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { sender, receiver, relationship, tone, theme: textContext } = await req.json();
        const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                { error: "API key not configured" },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
      You are a professional poet and greeting card writer.
      Write 3 distinct, deeply emotional, and sophisticated New Year greeting messages for my ${relationship} '${receiver}' from '${sender}' in Korean (Hangul).
      Tone: ${tone}. 
      Context/Style: ${textContext} (Use this for the feeling/sentiment of the message, NOT for visual description).
      
      Guidelines:
      1. Use polite and respectful language (Honorifics/Keigo) appropriate for the relationship.
      2. Avoid generic or cliché phrases like "Happy New Year". Use metaphors, wishes for specific happiness, and warm sentiments.
      3. Make it sound like a heartfelt letter.
      4. Include the names naturally in the message.
      5. Keep each message under 40 words for better readability on a card.
      6. STRICTLY FORBIDDEN: Do not use technical visual terms like "Bokeh", "Watercolor", "Pixel Art", "3D", "Layered", "Texture", etc. The message should be about feelings and wishes, NOT about the card's design style.
      
      Return ONLY a JSON array of strings, e.g., ["message 1", "message 2", "message 3"].
      Do not include markdown formatting like \`\`\`json.
    `;

        const result = await model.generateContent(prompt);
        const text = result.response.text().trim().replace(/```json|```/g, "");

        let messages = [];
        try {
            messages = JSON.parse(text);
        } catch (e) {
            console.error("Failed to parse JSON:", text);
            // Fallback: split by newlines if JSON parsing fails
            messages = text.split("\n").filter(line => line.trim().length > 0).slice(0, 3);
        }

        return NextResponse.json({ messages });

    } catch (error: any) {
        console.error("Text generation error:", error);
        return NextResponse.json(
            { error: "Failed to generate text", details: error.message },
            { status: 500 }
        );
    }
}
