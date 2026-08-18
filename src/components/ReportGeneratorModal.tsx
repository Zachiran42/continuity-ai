'use client';

import React from 'react';
import { ContinuityComparisonResult, Scene, Project } from '@/types/continuity';
import { FileText, Download, Printer, CheckCircle, Sparkles, X, FileCode, FileSpreadsheet } from 'lucide-react';

interface ReportGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  comparison: ContinuityComparisonResult;
  scene: Scene;
  project: Project;
}

export default function ReportGeneratorModal({
  isOpen,
  onClose,
  comparison,
  scene,
  project,
}: ReportGeneratorModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(comparison, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `continuity_report_${scene.scene_number}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleDownloadCSV = () => {
    const headers = ['Issue ID', 'Category', 'Element', 'Severity', 'Take 1 Ref', 'Take 2 Observed', 'Status', 'Confidence', 'Supervisor Notes'];
    const rows = comparison.issues.map((i) => [
      i.id,
      i.category,
      `"${i.object}"`,
      i.severity,
      `"${i.take_a_val}"`,
      `"${i.take_b_val}"`,
      i.status,
      `${(i.confidence * 100).toFixed(0)}%`,
      `"${i.user_note || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodeURI(csvContent));
    downloadAnchor.setAttribute('download', `continuity_report_${scene.scene_number}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel max-w-3xl w-full rounded-2xl border border-surface-border overflow-hidden max-h-[90vh] flex flex-col animate-scaleUp">
        {/* Modal Header */}
        <div className="bg-surface/90 px-6 py-4 border-b border-surface-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gold-400" />
            <h3 className="font-bold text-base text-gray-100">Official Script Supervisor Continuity Report</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-border text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Report Content Sheet */}
        <div className="p-6 overflow-y-auto space-y-6 bg-white text-black font-sans print:p-0 select-text">
          {/* Header Banner */}
          <div className="border-b-2 border-black pb-4 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight">CONTINUITY SUPERVISOR LOG</h1>
              <p className="text-sm font-bold text-gray-700">{project.name}</p>
              <p className="text-xs text-gray-500">Director: {project.director} | Script Supervisor: {project.script_supervisor}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold px-3 py-1 bg-black text-white rounded">
                SCORE: {comparison.overall_score} / 100
              </span>
              <p className="text-[10px] text-gray-500 mt-1 font-mono">{new Date().toLocaleString()}</p>
            </div>
          </div>

          {/* Scene Metadata */}
          <div className="grid grid-cols-3 gap-4 text-xs bg-gray-100 p-3 rounded border border-gray-300 font-mono">
            <div>
              <span className="text-gray-500 block text-[10px]">SCENE NUMBER</span>
              <strong>Scene {scene.scene_number}</strong>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px]">SCENE TITLE</span>
              <strong>{scene.title}</strong>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px]">COMPARISON</span>
              <strong>Take {comparison.take_a_number} vs Take {comparison.take_b_number}</strong>
            </div>
          </div>

          {/* Summary */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-gray-600 mb-1">Executive Summary</h4>
            <p className="text-xs leading-relaxed border-l-2 border-amber-500 pl-3 italic">{comparison.summary}</p>
          </div>

          {/* Issues Table */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-gray-600 mb-2">Continuity Observations & Action Items</h4>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-gray-200 border-b border-gray-400 font-mono text-[10px] uppercase">
                  <th className="p-2">Severity</th>
                  <th className="p-2">Category</th>
                  <th className="p-2">Element</th>
                  <th className="p-2">Take 1 Ref</th>
                  <th className="p-2">Take 2 Observed</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Supervisor Notes</th>
                </tr>
              </thead>
              <tbody>
                {comparison.issues.map((issue) => (
                  <tr key={issue.id} className="border-b border-gray-300">
                    <td className="p-2 font-bold font-mono text-[10px]">{issue.severity}</td>
                    <td className="p-2 text-gray-700">{issue.category}</td>
                    <td className="p-2 font-bold">{issue.object}</td>
                    <td className="p-2 text-emerald-800">{issue.take_a_val}</td>
                    <td className="p-2 text-red-800">{issue.take_b_val}</td>
                    <td className="p-2 font-mono text-[10px] uppercase font-bold">{issue.status}</td>
                    <td className="p-2 italic text-gray-600 font-mono text-[10px]">{issue.user_note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sign-off */}
          <div className="pt-6 border-t border-gray-300 flex justify-between items-center text-xs text-gray-500 font-mono">
            <span>Verified by Continuity AI System (Gemini 3.6 Flash Multimodal + ClickHouse Audit)</span>
            <span>Signature: __________________________</span>
          </div>
        </div>

        {/* Multi-Format Export Footer */}
        <div className="bg-surface/90 px-6 py-3 border-t border-surface-border flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadJSON}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-border hover:bg-surface-hover text-gray-300 text-xs font-mono border border-surface-border transition-all"
            >
              <FileCode className="w-3.5 h-3.5 text-gold-400" /> Export JSON
            </button>
            <button
              onClick={handleDownloadCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-border hover:bg-surface-hover text-gray-300 text-xs font-mono border border-surface-border transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Export CSV
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-400 text-black font-bold text-xs hover:bg-gold-500 transition-all shadow-md"
          >
            <Printer className="w-4 h-4" /> Print / Export PDF Log
          </button>
        </div>
      </div>
    </div>
  );
}
