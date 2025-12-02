import type { Metadata } from "next";
import { Inter, Playfair_Display, Gowun_Dodum, Nanum_Pen_Script } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const gowunDodum = Gowun_Dodum({ weight: "400", subsets: ["latin"], variable: "--font-gowun" });
const nanumPen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], variable: "--font-nanum" });

export const metadata: Metadata = {
  title: "New Year Greeting Card Generator",
  description: "Create personalized AI-powered New Year greeting cards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} ${gowunDodum.variable} ${nanumPen.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
