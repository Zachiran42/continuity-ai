'use client';

import React, { useState } from 'react';
import { ScreenplayExpectation } from '@/types/continuity';
import { BookOpen, Sparkles, CheckCircle, RefreshCw } from 'lucide-react';

interface ScreenplayTabProps {
  screenplayText: string;
  expectations: ScreenplayExpectation[];
  onUpdateScreenplay: (text: string) => void;
  onAnalyzeScript: () => void;
  isAnalyzing: boolean;
}

export default function ScreenplayTab({
  screenplayText,
  expectations,
  onUpdateScreenplay,
  onAnalyzeScript,
  isAnalyzing,
}: ScreenplayTabProps) {
  const [text, setText] = useState(screenplayText);

  const handleSaveAndAnalyze = () => {
    onUpdateScreenplay(text);
    onAnalyzeScript();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Column: Screenplay Text Editor / Display */}
      <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-gold-400" />
            <span>Scene 12 — Screenplay Text</span>
          </h3>
          <button
            onClick={handleSaveAndAnalyze}
            disabled={isAnalyzing}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gold-400 text-black font-extrabold text-xs hover:bg-gold-500 transition-all disabled:opacity-50 shadow-sm"
          >
            {isAnalyzing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Analyze Screenplay with Gemini</span>
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          className="w-full bg-black/50 border border-surface-border rounded-xl p-4 font-mono text-xs text-amber-100 leading-relaxed focus:outline-none focus:border-gold-400 resize-none shadow-inner"
          placeholder="Paste scene screenplay here..."
        />
        <p className="text-[11px] text-gray-400 italic">
          Tip: Gemini reads action blocks to identify intended prop movements, character poses, and wardrobe changes.
        </p>
      </div>

      {/* Right Column: Extracted Script Expectations */}
      <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-4">
        <div className="flex items-center justify-between border-b border-surface-border pb-3">
          <div>
            <h3 className="font-bold text-sm text-gray-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>Extracted Narrative Transitions</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Gemini script supervisor intelligence</p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            {expectations.length} Approved Story Actions
          </span>
        </div>

        <div className="space-y-3">
          {expectations.map((exp) => (
            <div key={exp.id} className="bg-surface/80 rounded-xl p-4 border border-surface-border space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gold-400 font-mono">{exp.character || 'Scene Action'}</span>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Screenplay Approved
                </span>
              </div>
              <p className="text-xs text-gray-200 font-semibold">{exp.action_summary}</p>
              <div className="text-[11px] font-mono text-gray-400 bg-black/40 p-2 rounded border border-surface-border">
                Prop/Subject: <span className="text-amber-300">{exp.prop_affected}</span>
                <br />
                Transition: <span className="text-gray-200">{exp.expected_transition}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-xl bg-gold-400/5 border border-gold-400/20 text-xs text-gray-300">
          <strong className="text-gold-400 block mb-1">How Script Awareness Prevents False Alarms:</strong>
          When a visual difference between takes matches an extracted narrative transition (e.g. John buttoning his jacket), Continuity AI classifies it as an <span className="text-emerald-400 font-bold">Intentional Action</span> instead of flagging a continuity fault.
        </div>
      </div>
    </div>
  );
}
