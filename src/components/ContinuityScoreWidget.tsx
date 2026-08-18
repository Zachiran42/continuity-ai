'use client';

import React, { useState } from 'react';
import { ContinuityScoreBreakdown } from '@/types/continuity';
import { Info, Sparkles, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';

interface ContinuityScoreWidgetProps {
  score: number;
  breakdown: ContinuityScoreBreakdown;
  confirmedCount: number;
  totalIssuesCount: number;
}

export default function ContinuityScoreWidget({
  score,
  breakdown,
  confirmedCount,
  totalIssuesCount,
}: ContinuityScoreWidgetProps) {
  const [showFormula, setShowFormula] = useState(false);

  // Score color gradient logic
  let scoreColorClass = 'from-emerald-500 to-teal-400 text-emerald-400';
  let badgeText = 'EXCELLENT CONTINUITY';
  let borderClass = 'border-emerald-500/30';

  if (score < 60) {
    scoreColorClass = 'from-cinema-red to-rose-600 text-cinema-red';
    badgeText = 'CRITICAL DISCREPANCIES';
    borderClass = 'border-cinema-red/40';
  } else if (score < 80) {
    scoreColorClass = 'from-amber-400 to-cinema-orange text-amber-400';
    badgeText = 'NOTICEABLE INCONSISTENCIES';
    borderClass = 'border-amber-500/30';
  }

  return (
    <div className={`glass-panel rounded-2xl p-5 border ${borderClass} relative overflow-hidden`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Left: Score Gauge */}
        <div className="flex items-center gap-5">
          <div className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-surface/90 border border-surface-border shadow-inner">
            <span className={`text-4xl font-extrabold font-mono tracking-tight bg-clip-text text-transparent bg-gradient-to-br ${scoreColorClass}`}>
              {score}
            </span>
            <span className="absolute bottom-1 right-2 text-[10px] text-gray-500 font-mono">/ 100</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${borderClass} bg-surface`}>
                {badgeText}
              </span>
            </div>
            <h2 className="text-xl font-bold text-gray-100 mt-1">Continuity Index</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Calculated from {totalIssuesCount} observation points ({confirmedCount} confirmed)
            </p>
          </div>
        </div>

        {/* Right: Quick Actions & Formula Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFormula(!showFormula)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-hover hover:bg-surface-border text-xs font-semibold text-gray-300 transition-colors border border-surface-border"
          >
            <Info className="w-3.5 h-3.5 text-gold-400" />
            <span>Score Calculation Formula</span>
            {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Score Breakdown Formula */}
      {showFormula && (
        <div className="mt-5 pt-4 border-t border-surface-border/60 text-xs font-mono grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fadeIn">
          <div className="bg-surface/60 p-3 rounded-lg border border-surface-border">
            <span className="text-gray-400 block text-[10px] uppercase">Base Reference</span>
            <span className="text-emerald-400 font-bold text-base">100 Pts</span>
          </div>
          <div className="bg-surface/60 p-3 rounded-lg border border-surface-border">
            <span className="text-gray-400 block text-[10px] uppercase">Severity Deductions</span>
            <span className="text-cinema-red font-bold text-base">
              -{(breakdown.critical_penalty + breakdown.high_penalty + breakdown.medium_penalty + breakdown.low_penalty)} Pts
            </span>
            <span className="text-[10px] text-gray-500 block mt-0.5">Crit:-15 | High:-10 | Med:-5</span>
          </div>
          <div className="bg-surface/60 p-3 rounded-lg border border-surface-border">
            <span className="text-gray-400 block text-[10px] uppercase">Script Mitigation</span>
            <span className="text-gold-400 font-bold text-base">+{breakdown.script_mitigation_bonus} Pts</span>
            <span className="text-[10px] text-gray-500 block mt-0.5">Approved story actions</span>
          </div>
          <div className="bg-surface/60 p-3 rounded-lg border border-gold-400/30">
            <span className="text-gray-400 block text-[10px] uppercase">Final Adjusted Score</span>
            <span className="text-white font-bold text-base">{breakdown.final_score} / 100</span>
          </div>
        </div>
      )}
    </div>
  );
}
