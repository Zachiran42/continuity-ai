import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Continuity AI — Your AI Continuity Supervisor',
  description: 'AI-powered script supervisor assistant detecting visual, prop, wardrobe, and lighting continuity errors between film takes using Gemini and ClickHouse analytics.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-background text-gray-100 min-h-screen flex flex-col antialiased">
        <Header />
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">{children}</main>
        <footer className="glass-panel border-t border-surface-border mt-12 py-6 text-center text-xs text-gray-500 font-mono">
          Continuity AI &bull; Agentic Cinema Hackathon Project &bull; Powered by Google Gemini & ClickHouse
        </footer>
      </body>
    </html>
  );
}
