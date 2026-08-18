'use client';

import React from 'react';
import { ContinuityIssue, IssueStatus, SeverityLevel } from '@/types/continuity';
import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle, XCircle, Sparkles, BookOpen, MessageSquare, Edit3 } from 'lucide-react';

interface IssueListProps {
  issues: ContinuityIssue[];
  selectedIssueId: string | null;
  onSelectIssue: (id: string) => void;
  onUpdateStatus: (id: string, status: IssueStatus) => void;
  onUpdateNote?: (id: string, note: string) => void;
}

export default function IssueList({
  issues,
  selectedIssueId,
  onSelectIssue,
  onUpdateStatus,
  onUpdateNote,
}: IssueListProps) {
  const getSeverityBadge = (severity: SeverityLevel) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          label: 'CRITICAL',
          color: 'bg-cinema-red/10 text-cinema-red border-cinema-red/30',
          icon: '🔴',
        };
      case 'HIGH':
        return {
          label: 'HIGH',
          color: 'bg-cinema-orange/10 text-cinema-orange border-cinema-orange/30',
          icon: '🟠',
        };
      case 'MEDIUM':
        return {
          label: 'MEDIUM',
          color: 'bg-cinema-yellow/10 text-cinema-yellow border-cinema-yellow/30',
          icon: '🟡',
        };
      case 'LOW':
        return {
          label: 'LOW',
          color: 'bg-cinema-blue/10 text-cinema-blue border-cinema-blue/30',
          icon: '🔵',
        };
    }
  };

  const getStatusBadge = (status: IssueStatus) => {
    switch (status) {
      case 'confirmed':
        return { label: 'CONFIRMED ERROR', cls: 'bg-red-500/20 text-red-400 border-red-500/40' };
      case 'intentional':
        return { label: 'INTENTIONAL STORY ACTION', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
      case 'ignored':
        return { label: 'IGNORED', cls: 'bg-gray-500/20 text-gray-400 border-gray-500/40' };
      case 'unsure':
        return { label: 'UNDER REVIEW', cls: 'bg-amber-500/20 text-amber-400 border-amber-500/40' };
      default:
        return { label: 'PENDING HUMAN REVIEW', cls: 'bg-gold-400/10 text-gold-400 border-gold-400/30' };
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-bold text-base text-gray-100 flex items-center gap-2">
          <span>Detected Potential Issues</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-surface-border text-gray-300">
            {issues.length} Items
          </span>
        </h3>
        <span className="text-xs text-gray-400 italic">Click issue to highlight visual bounding box</span>
      </div>

      <div className="space-y-3">
        {issues.map((issue) => {
          const isSelected = issue.id === selectedIssueId;
          const sev = getSeverityBadge(issue.severity);
          const stat = getStatusBadge(issue.status);

          return (
            <div
              key={issue.id}
              onClick={() => onSelectIssue(issue.id)}
              className={`glass-panel rounded-xl p-4 transition-all cursor-pointer border ${
                isSelected
                  ? 'border-gold-400/80 bg-surface-hover shadow-lg shadow-gold-500/10 scale-[1.01]'
                  : 'border-surface-border hover:border-gray-600 hover:bg-surface-hover'
              }`}
            >
              {/* Header Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${sev.color} flex items-center gap-1`}>
                    <span>{sev.icon}</span> {sev.label}
                  </span>
                  <span className="font-bold text-sm text-gray-100">{issue.object}</span>
                  <span className="text-xs text-gray-400 font-mono">({issue.category})</span>
                </div>

                <span className={`text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded border uppercase ${stat.cls}`}>
                  {stat.label}
                </span>
              </div>

              {/* Take A vs Take B difference description */}
              <div className="mt-2.5 bg-surface/70 rounded-lg p-2.5 border border-surface-border text-xs flex items-center justify-between gap-4 font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Take 1:</span>
                  <span className="font-bold text-emerald-400">{issue.take_a_val}</span>
                </div>
                <span className="text-gray-600 font-bold">VS</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Take 2:</span>
                  <span className="font-bold text-cinema-red">{issue.take_b_val}</span>
                </div>
              </div>

              {/* Detailed Reasoning */}
              <p className="text-xs text-gray-300 mt-2.5 leading-relaxed">{issue.reason}</p>

              {/* Script-Awareness Explanation Tag */}
              {issue.script_expected_change && (
                <div className="mt-2 bg-emerald-950/30 border border-emerald-700/40 rounded-lg p-2 text-xs text-emerald-300 flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>
                    <strong>Screenplay Context:</strong> {issue.script_explanation || 'Expected transition identified in screenplay text.'}
                  </span>
                </div>
              )}

              {/* Script Supervisor Annotation Note Input */}
              <div className="mt-3 pt-2.5 border-t border-surface-border/40" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-1.5 text-xs text-amber-300 font-mono mb-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Script Supervisor Note (Appears on PDF Report):</span>
                </div>
                <input
                  type="text"
                  value={issue.user_note || ''}
                  onChange={(e) => onUpdateNote && onUpdateNote(issue.id, e.target.value)}
                  placeholder="e.g. Director requested camera B angle adjustment..."
                  className="w-full bg-black/50 border border-surface-border rounded-lg px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-gold-400 font-mono"
                />
              </div>

              {/* Human Review Action Bar */}
              <div className="mt-3 pt-3 border-t border-surface-border/60 flex items-center justify-between flex-wrap gap-2">
                <span className="text-[11px] text-gray-400 font-mono">
                  Model Confidence: {(issue.confidence * 100).toFixed(0)}%
                </span>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onUpdateStatus(issue.id, 'confirmed')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                      issue.status === 'confirmed'
                        ? 'bg-red-500 text-white shadow-md'
                        : 'bg-surface-border hover:bg-red-500/20 text-gray-300 hover:text-red-300'
                    }`}
                  >
                    <XCircle className="w-3 h-3" /> Confirm Error
                  </button>

                  <button
                    onClick={() => onUpdateStatus(issue.id, 'intentional')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                      issue.status === 'intentional'
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'bg-surface-border hover:bg-emerald-500/20 text-gray-300 hover:text-emerald-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" /> Intentional
                  </button>

                  <button
                    onClick={() => onUpdateStatus(issue.id, 'ignored')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                      issue.status === 'ignored'
                        ? 'bg-gray-600 text-white shadow-md'
                        : 'bg-surface-border hover:bg-gray-600/30 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    Ignore
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
