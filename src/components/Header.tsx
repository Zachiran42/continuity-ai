'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Film, Clapperboard, BarChart3, Play, Sparkles } from 'lucide-react';
import { Language, translations } from '@/lib/i18n';

export default function Header() {
  const pathname = usePathname();
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('continuity-language') as Language | null;
    if (savedLanguage === 'fr' || savedLanguage === 'en') {
      setLanguage(savedLanguage);
    }
  }, []);

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('continuity-language', lang);
    window.dispatchEvent(new CustomEvent('continuity-language-change', { detail: lang }));
  };

  const t = translations[language];

  const navItems = [
    { name: t.demoSceneWorkspace, path: '/scene/scene_12_kitchen', icon: Clapperboard },
    { name: t.productionInsights, path: '/insights', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-surface-border bg-background/90 backdrop-blur-md px-6 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-600 via-gold-400 to-amber-200 flex items-center justify-center shadow-lg shadow-gold-500/20 group-hover:scale-105 transition-transform">
            <Film className="w-5.5 h-5.5 text-black" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gold-400">
                CONTINUITY AI
              </span>

              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-gold-400/10 text-gold-400 border border-gold-400/30 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                GEMINI 3.6 FLASH
              </span>
            </div>

            <p className="text-[11px] text-gray-400 tracking-wide font-medium">
              {t.tagline}
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gold-400/15 text-gold-400 border border-gold-400/30 shadow-sm'
                    : 'text-gray-300 hover:text-white hover:bg-surface-hover'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}

          <div className="ml-4 pl-4 border-l border-surface-border flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-surface-border overflow-hidden">
              <button
                onClick={() => changeLanguage('fr')}
                className={`px-2.5 py-1.5 text-xs font-bold ${
                  language === 'fr'
                    ? 'bg-gold-400 text-black'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                FR
              </button>

              <button
                onClick={() => changeLanguage('en')}
                className={`px-2.5 py-1.5 text-xs font-bold ${
                  language === 'en'
                    ? 'bg-gold-400 text-black'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <div className="px-2.5 py-1 rounded-md bg-yellow-950/40 border border-yellow-700/50 text-[11px] text-amber-300 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              {t.clickHouseConnected}
            </div>

            <Link
              href="/scene/scene_12_kitchen"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-gold-500 to-amber-600 text-black font-bold text-sm shadow-md hover:brightness-110 transition-all hover:scale-105 active:scale-95"
            >
              <Play className="w-4 h-4 fill-black" />
              {t.launchDemo}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}