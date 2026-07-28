import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "../components/layout/Header";
import { SideCart } from "../components/layout/SideCart";
import { GeminiChatbot } from "../components/chat/GeminiChatbot";
import { WhatsAppButton } from "../components/layout/WhatsAppButton";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "JIGOTT | Premium K-Beauty",
  description: "Auténtica cosmética coreana para una piel de cristal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <Header />
        <SideCart />
        {children}
        <WhatsAppButton />
        <GeminiChatbot />
      </body>
    </html>
  );
}
