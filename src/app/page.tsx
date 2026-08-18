'use client';

import React from 'react';
import Link from 'next/link';
import { DEMO_PROJECT } from '@/lib/demo-data';
import { Film, Clapperboard, Play, Sparkles, ShieldCheck, BarChart3, ChevronRight, Zap, CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Section */}
      <div className="glass-panel-gold rounded-3xl p-8 sm:p-10 border border-gold-400/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>

        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-400/10 border border-gold-400/30 text-gold-400 text-xs font-bold font-mono">
            <Sparkles className="w-3.5 h-3.5" /> Agentic Cinema Hackathon Entry &bull; Partner Track: ClickHouse
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Gemini remembers what the camera forgets.
          </h1>

          <p className="text-base text-gray-300 leading-relaxed">
            Continuity AI is an intelligent assistant for script supervisors and filmmakers. It analyzes takes using a
            two-stage multimodal Gemini pipeline, cross-references screenplay actions, and detects visual, prop,
            wardrobe, and lighting inconsistencies across takes.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              href="/scene/scene_12_kitchen"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-gold-500 to-amber-600 text-black font-extrabold text-sm shadow-lg shadow-gold-500/20 hover:brightness-110 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
            >
              <Zap className="w-4 h-4 fill-black" />
              <span>Try Demo — 1-Click Judge Evaluation</span>
            </Link>

            <Link
              href="/insights"
              className="px-6 py-3.5 rounded-xl glass-panel text-white font-bold text-sm hover:bg-surface-hover transition-all flex items-center gap-2 border border-surface-border"
            >
              <BarChart3 className="w-4 h-4 text-amber-400" />
              <span>ClickHouse Production Insights</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Judging Highlights Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-1.5">
          <div className="flex items-center gap-2 text-gold-400 text-xs font-bold font-mono">
            <CheckCircle2 className="w-4 h-4 text-gold-400" />
            <span>Two-Stage Pipeline</span>
          </div>
          <h4 className="text-sm font-bold text-white">Gemini Multimodal Stage A + B</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Stage A extracts structured scene states. Stage B performs rule-based & Gemini-backed diffing.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold font-mono">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Script Awareness</span>
          </div>
          <h4 className="text-sm font-bold text-white">Narrative Transition Matching</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Cross-references screenplay actions to automatically eliminate false positive alerts.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-1.5">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold font-mono">
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
            <span>Partner Integration</span>
          </div>
          <h4 className="text-sm font-bold text-white">ClickHouse Event Streaming</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Streams observation data and human review decisions into ClickHouse for real-time production analytics.
          </p>
        </div>
      </div>

      {/* Projects & Demo Workspace Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
            <Film className="w-5 h-5 text-gold-400" />
            <span>Active Production Projects</span>
          </h2>
          <span className="text-xs text-gray-400 font-mono">1 Project Loaded</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Preloaded Demo Project Card */}
          <div className="glass-panel rounded-2xl p-6 border border-gold-400/40 relative group hover:border-gold-400 transition-all">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-gold-400/10 text-gold-400 border border-gold-400/30">
                  Preloaded Demo Workspace
                </span>
                <h3 className="text-lg font-bold text-white group-hover:text-gold-400 transition-colors">
                  {DEMO_PROJECT.name}
                </h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gold-400/10 border border-gold-400/30 flex items-center justify-center text-gold-400">
                <Clapperboard className="w-5 h-5" />
              </div>
            </div>

            <p className="text-xs text-gray-300 mt-3 leading-relaxed">{DEMO_PROJECT.description}</p>

            <div className="mt-4 pt-4 border-t border-surface-border grid grid-cols-2 gap-4 text-xs font-mono text-gray-400">
              <div>
                <span className="text-gray-500 block text-[10px]">DIRECTOR</span>
                <strong className="text-gray-200">{DEMO_PROJECT.director}</strong>
              </div>
              <div>
                <span className="text-gray-500 block text-[10px]">SCENES</span>
                <strong className="text-gray-200">{DEMO_PROJECT.scenes.length} Scene (3 Takes)</strong>
              </div>
            </div>

            <div className="mt-5 pt-3 flex items-center justify-between">
              <span className="text-xs text-amber-400 font-mono flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 4 Inconsistencies Pre-detected
              </span>
              <Link
                href={`/scene/${DEMO_PROJECT.scenes[0].id}`}
                className="text-xs font-bold text-gold-400 hover:text-amber-300 flex items-center gap-1"
              >
                <span>Enter Workspace</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live Custom Analysis Card */}
          <div className="glass-panel rounded-2xl p-6 border border-surface-border flex flex-col justify-between opacity-90 hover:opacity-100 transition-all">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Live Gemini Analysis
              </span>
              <h3 className="text-lg font-bold text-white mt-1">Upload New Custom Take</h3>
              <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                Test Gemini multimodal visual state extraction on your own image frames or short video clips in real time.
              </p>
            </div>

            <Link
              href="/scene/scene_12_kitchen"
              className="mt-6 px-4 py-2.5 rounded-xl bg-surface-border hover:bg-surface-hover text-white text-xs font-semibold flex items-center justify-center gap-2 border border-surface-border"
            >
              <span>Test Live Gemini Inference</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
