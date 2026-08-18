'use client';

import React from 'react';
import { Take } from '@/types/continuity';
import { AlertTriangle, CheckCircle2, Clapperboard, ArrowRight } from 'lucide-react';

interface ContinuityTimelineProps {
  takes: Take[];
  currentTakeId: string;
  onSelectTake: (takeId: string) => void;
}

export default function ContinuityTimeline({ takes, currentTakeId, onSelectTake }: ContinuityTimelineProps) {
  // Pre-computed score mock for timeline node indicators
  const getTakeScore = (takeNum: number) => {
    if (takeNum === 1) return { score: 96, badge: 'Reference Master', color: 'emerald' };
    if (takeNum === 2) return { score: 72, badge: 'Inconsistencies ⚠️', color: 'amber' };
    return { score: 98, badge: 'Safety Matched 🟢', color: 'emerald' };
  };

  return (
    <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
            <Clapperboard className="w-4 h-4 text-gold-400" />
            <span>Continuity Take Timeline</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Sequential continuity score tracking across scene takes</p>
        </div>
        <span className="text-xs text-gray-400 font-mono">3 Takes Recorded</span>
      </div>

      {/* Timeline Steps */}
      <div className="flex items-center gap-4 overflow-x-auto py-2">
        {takes.map((take, idx) => {
          const info = getTakeScore(take.take_number);
          const isSelected = take.id === currentTakeId;

          return (
            <React.Fragment key={take.id}>
              {idx > 0 && (
                <div className="flex flex-col items-center justify-center text-gray-600 flex-shrink-0">
                  <div className="w-8 h-[2px] bg-surface-border"></div>
                  <span className="text-[10px] font-mono text-gray-500 my-1">vs</span>
                </div>
              )}

              <div
                onClick={() => onSelectTake(take.id)}
                className={`flex-1 min-w-[200px] p-3.5 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-surface-hover border-gold-400 shadow-md shadow-gold-500/10 scale-105'
                    : 'bg-surface/60 border-surface-border hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300">Take {take.take_number}</span>
                  <span
                    className={`text-xs font-extrabold font-mono px-2 py-0.5 rounded ${
                      info.color === 'emerald'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {info.score} / 100
                  </span>
                </div>

                <p className="text-xs text-gray-200 font-semibold mt-1 truncate">{take.title}</p>
                <span className="text-[10px] text-gray-400 mt-2 block font-mono">{info.badge}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
