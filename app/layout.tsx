import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "Analise Inspire — AI Agentka pro Funnel Prodej",
  description: "Analise Inspire — AI agentka programu Funnel.in(ovace) od Vladi Vavrouškové.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className={`${montserrat.variable} h-full`}>
      <body className="h-full font-[family-name:var(--font-montserrat)]">
        {children}
      </body>
    </html>
  );
}
