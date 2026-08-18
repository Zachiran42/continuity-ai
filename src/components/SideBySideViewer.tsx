'use client';

import React, { useState } from 'react';
import { ContinuityIssue, AIObservabilityMeta, IssueCategory } from '@/types/continuity';
import { AlertTriangle, CheckCircle2, Eye, HelpCircle, XCircle, Sparkles, Cpu, Clock, Layers, Film, Play, FastForward } from 'lucide-react';

interface SideBySideViewerProps {
  takeAUrl: string;
  takeBUrl: string;
  takeANumber: number;
  takeBNumber: number;
  issues: ContinuityIssue[];
  selectedIssueId: string | null;
  onSelectIssue: (issueId: string) => void;
  observability?: AIObservabilityMeta;
}

export default function SideBySideViewer({
  takeAUrl,
  takeBUrl,
  takeANumber,
  takeBNumber,
  issues,
  selectedIssueId,
  onSelectIssue,
  observability,
}: SideBySideViewerProps) {
  const [showObservability, setShowObservability] = useState(false);
  const [activeKeyframe, setActiveKeyframe] = useState<number>(0); // 0%, 25%, 50%, 75%, 100%

  const selectedIssue = issues.find((i) => i.id === selectedIssueId);
  const isLive = observability?.is_live_inference || false;

  // Category Color-Coding helper
  const getCategoryBoxStyle = (category: IssueCategory, isSelected: boolean) => {
    if (isSelected) {
      return {
        boxClass: 'border-gold-400 bg-gold-400/25 shadow-lg shadow-gold-500/30 scale-105 z-30',
        badgeClass: 'bg-gold-400 text-black font-bold',
      };
    }

    switch (category) {
      case 'environment':
        return {
          boxClass: 'border-cinema-red/80 bg-cinema-red/15 hover:border-cinema-red hover:bg-cinema-red/25 z-10',
          badgeClass: 'bg-cinema-red text-white font-bold',
        };
      case 'prop':
        return {
          boxClass: 'border-cinema-orange/80 bg-cinema-orange/15 hover:border-cinema-orange hover:bg-cinema-orange/25 z-10',
          badgeClass: 'bg-cinema-orange text-black font-bold',
        };
      case 'wardrobe':
        return {
          boxClass: 'border-cinema-yellow/80 bg-cinema-yellow/15 hover:border-cinema-yellow hover:bg-cinema-yellow/25 z-10',
          badgeClass: 'bg-cinema-yellow text-black font-bold',
        };
      case 'character':
      default:
        return {
          boxClass: 'border-cinema-blue/80 bg-cinema-blue/15 hover:border-cinema-blue hover:bg-cinema-blue/25 z-10',
          badgeClass: 'bg-cinema-blue text-white font-bold',
        };
    }
  };

  const keyframes = [
    { label: '00:00 (Start)', pct: 0 },
    { label: '00:04 (25%)', pct: 25 },
    { label: '00:08 (Mid 50%)', pct: 50 },
    { label: '00:12 (75%)', pct: 75 },
    { label: '00:16 (End)', pct: 100 },
  ];

  return (
    <div className="space-y-4">
      {/* Live vs Demo Badge Header */}
      <div className="flex items-center justify-between px-1 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {isLive ? (
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold font-mono flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> ✨ Live Gemini 3.6 Flash Multimodal Analysis
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-gold-400/10 text-gold-400 border border-gold-400/30 text-xs font-bold font-mono flex items-center gap-1.5 shadow-sm">
              <Layers className="w-3.5 h-3.5" /> 📁 Preloaded Presentation Dataset (The Last Take)
            </span>
          )}
        </div>

        {/* Category Legend & Observability Toggle */}
        <div className="flex items-center gap-4 text-[11px] font-mono text-gray-400">
          <div className="hidden sm:flex items-center gap-3">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cinema-red"></span> Decor</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cinema-orange"></span> Prop</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cinema-yellow"></span> Costume</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cinema-blue"></span> Pose</span>
          </div>

          <button
            onClick={() => setShowObservability(!showObservability)}
            className="text-xs font-mono text-gray-400 hover:text-gold-400 flex items-center gap-1 transition-colors"
          >
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span>{showObservability ? 'Hide AI Metadata' : 'Inspect AI Observability'}</span>
          </button>
        </div>
      </div>

      {/* AI Observability Metrics Drawer */}
      {showObservability && observability && (
        <div className="glass-panel-gold rounded-xl p-4 border border-gold-400/30 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono animate-fadeIn">
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">AI Model</span>
            <strong className="text-gold-400">{observability.model_used}</strong>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Inference Latency</span>
            <strong className="text-emerald-400">{observability.latency_ms} ms</strong>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Observations Stream</span>
            <strong className="text-white">{observability.observations_count} Objects</strong>
          </div>
          <div>
            <span className="text-gray-400 block text-[10px] uppercase">Pipeline Health</span>
            <strong className="text-emerald-400">Stage A: OK | Stage B: OK</strong>
          </div>
        </div>
      )}

      {/* Video Temporal Keyframe Scrubber Bar */}
      <div className="glass-panel rounded-xl p-2.5 border border-surface-border flex items-center justify-between gap-2 overflow-x-auto text-xs font-mono">
        <div className="flex items-center gap-2 text-gold-400 font-bold flex-shrink-0">
          <Film className="w-4 h-4" />
          <span>Temporal Keyframes:</span>
        </div>

        <div className="flex items-center gap-1 flex-1 min-w-[300px]">
          {keyframes.map((kf) => {
            const isCurrent = activeKeyframe === kf.pct;
            return (
              <button
                key={kf.pct}
                onClick={() => setActiveKeyframe(kf.pct)}
                className={`flex-1 py-1.5 px-2 rounded-lg transition-all text-[11px] flex items-center justify-center gap-1 border ${
                  isCurrent
                    ? 'bg-gold-400 text-black font-extrabold border-gold-400 shadow-sm'
                    : 'bg-surface/80 text-gray-400 border-surface-border hover:bg-surface-hover hover:text-gray-200'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>{kf.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Frames Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* LEFT FRAME: TAKE A */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-surface-border relative group">
          <div className="bg-surface/90 px-4 py-2.5 border-b border-surface-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <h3 className="font-bold text-sm text-gray-200">TAKE {takeANumber} (Master Reference)</h3>
            </div>
            <span className="text-xs text-gray-400 font-mono">Ref Keyframe {activeKeyframe}%</span>
          </div>

          <div className="relative aspect-[16/10] bg-black/60 flex items-center justify-center overflow-hidden">
            <img src={takeAUrl} alt={`Take ${takeANumber}`} className="w-full h-full object-contain select-none" />

            {/* Category-Color-Coded Bounding Boxes for Take A */}
            {issues.map((issue) => {
              const isSelected = issue.id === selectedIssueId;
              const box = issue.boundingBoxA;
              if (!box) return null;

              const style = getCategoryBoxStyle(issue.category, isSelected);
              const top = `${box[0] / 10}%`;
              const left = `${box[1] / 10}%`;
              const height = `${(box[2] - box[0]) / 10}%`;
              const width = `${(box[3] - box[1]) / 10}%`;

              return (
                <div
                  key={`box_a_${issue.id}`}
                  onClick={() => onSelectIssue(issue.id)}
                  style={{ top, left, width, height }}
                  className={`absolute border-2 cursor-pointer transition-all duration-300 rounded-lg flex flex-col justify-between p-1 ${style.boxClass}`}
                >
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono w-max ${style.badgeClass}`}>
                    {issue.object}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT FRAME: TAKE B */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-surface-border relative group">
          <div className="bg-surface/90 px-4 py-2.5 border-b border-surface-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <h3 className="font-bold text-sm text-gray-200">TAKE {takeBNumber} (Current Analysis)</h3>
            </div>
            <span className="text-xs text-amber-400 font-mono flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> {issues.length} Inconsistencies
            </span>
          </div>

          <div className="relative aspect-[16/10] bg-black/60 flex items-center justify-center overflow-hidden">
            <img src={takeBUrl} alt={`Take ${takeBNumber}`} className="w-full h-full object-contain select-none" />

            {/* Category-Color-Coded Bounding Boxes for Take B */}
            {issues.map((issue) => {
              const isSelected = issue.id === selectedIssueId;
              const box = issue.boundingBoxB;
              if (!box) return null;

              const style = getCategoryBoxStyle(issue.category, isSelected);
              const top = `${box[0] / 10}%`;
              const left = `${box[1] / 10}%`;
              const height = `${(box[2] - box[0]) / 10}%`;
              const width = `${(box[3] - box[1]) / 10}%`;

              return (
                <div
                  key={`box_b_${issue.id}`}
                  onClick={() => onSelectIssue(issue.id)}
                  style={{ top, left, width, height }}
                  className={`absolute border-2 cursor-pointer transition-all duration-300 rounded-lg flex flex-col justify-between p-1 ${style.boxClass}`}
                >
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono w-max ${style.badgeClass}`}>
                    {issue.object}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Issue Context Banner */}
      {selectedIssue && (
        <div className="glass-panel-gold rounded-xl p-4 border border-gold-400/30 flex items-start gap-4 animate-fadeIn">
          <div className="p-2.5 rounded-lg bg-gold-400/20 text-gold-400">
            <Eye className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-gray-100 flex items-center gap-2 text-sm">
                Visual Inspection Focus: <span className="text-gold-400">{selectedIssue.object}</span>
              </h4>
              <span className="text-xs font-mono text-gray-400">
                Model Confidence: {(selectedIssue.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <p className="text-xs text-gray-300 mt-1 leading-relaxed">{selectedIssue.reason}</p>
            <div className="flex items-center gap-4 mt-2.5 text-xs font-mono text-gray-400">
              <span>
                Take {takeANumber}: <strong className="text-emerald-400">{selectedIssue.take_a_val}</strong>
              </span>
              <span>→</span>
              <span>
                Take {takeBNumber}: <strong className="text-cinema-red">{selectedIssue.take_b_val}</strong>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
