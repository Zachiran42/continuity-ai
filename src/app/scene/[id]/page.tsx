'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  DEMO_PROJECT,
  INITIAL_DEMO_COMPARISON,
  DEMO_SCREENPLAY_EXPECTATIONS,
  TAKE_1_STATE,
  TAKE_2_STATE,
} from '@/lib/demo-data';
import {
  ContinuityComparisonResult,
  ContinuityIssue,
  IssueStatus,
  ScreenplayExpectation,
} from '@/types/continuity';
import SideBySideViewer from '@/components/SideBySideViewer';
import ContinuityScoreWidget from '@/components/ContinuityScoreWidget';
import IssueList from '@/components/IssueList';
import ScreenplayTab from '@/components/ScreenplayTab';
import ContinuityTimeline from '@/components/ContinuityTimeline';
import ReportGeneratorModal from '@/components/ReportGeneratorModal';
import { calculateContinuityScore } from '@/lib/ai/comparison-agent';
import {
  Clapperboard,
  BookOpen,
  Sliders,
  FileText,
  Upload,
  Sparkles,
  RefreshCw,
  Code2,
  Lock,
} from 'lucide-react';

// Dynamic confetti trigger for client-side execution
const triggerConfetti = (opts?: any) => {
  if (typeof window !== 'undefined') {
    import('canvas-confetti')
      .then((m) => m.default(opts))
      .catch(() => {});
  }
};

export default function SceneWorkspacePage() {
  const params = useParams();

  const [comparison, setComparison] = useState<ContinuityComparisonResult>(INITIAL_DEMO_COMPARISON);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(INITIAL_DEMO_COMPARISON.issues[0]?.id || null);
  const [activeTab, setActiveTab] = useState<'compare' | 'script' | 'timeline' | 'upload' | 'inspector'>('compare');
  const [screenplayText, setScreenplayText] = useState(DEMO_PROJECT.scenes[0].screenplay_text || '');
  const [scriptExpectations, setScriptExpectations] = useState<ScreenplayExpectation[]>(DEMO_SCREENPLAY_EXPECTATIONS);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAnalyzingScript, setIsAnalyzingScript] = useState(false);
  const [isUploadingTake, setIsUploadingTake] = useState(false);

  // Custom upload state
  const [customTakeNumber, setCustomTakeNumber] = useState(4);
  const [customImageBase64, setCustomImageBase64] = useState<string | null>(null);

  // Update human review status on issue
  const handleUpdateIssueStatus = (issueId: string, newStatus: IssueStatus) => {
    const updatedIssues: ContinuityIssue[] = comparison.issues.map((issue) => {
      if (issue.id === issueId) {
        return { ...issue, status: newStatus };
      }
      return issue;
    });

    const newBreakdown = calculateContinuityScore(updatedIssues);

    setComparison((prev) => ({
      ...prev,
      issues: updatedIssues,
      overall_score: newBreakdown.final_score,
      score_breakdown: newBreakdown,
    }));

    if (newStatus === 'intentional' || newStatus === 'ignored') {
      triggerConfetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    }
  };

  // Update custom supervisor note on issue
  const handleUpdateIssueNote = (issueId: string, note: string) => {
    const updatedIssues: ContinuityIssue[] = comparison.issues.map((issue) => {
      if (issue.id === issueId) {
        return { ...issue, user_note: note };
      }
      return issue;
    });

    setComparison((prev) => ({
      ...prev,
      issues: updatedIssues,
    }));
  };

  // Reset Demo State
  const handleResetDemoState = () => {
    setComparison(INITIAL_DEMO_COMPARISON);
    setSelectedIssueId(INITIAL_DEMO_COMPARISON.issues[0]?.id || null);
    triggerConfetti({ particleCount: 30, spread: 40 });
  };

  // Trigger Gemini script analysis
  const handleAnalyzeScript = async () => {
    setIsAnalyzingScript(true);
    try {
      const res = await fetch('/api/compare-takes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          takeAState: TAKE_1_STATE,
          takeBState: TAKE_2_STATE,
          screenplayText,
          sceneId: 'scene_12_kitchen',
        }),
      });
      const data = await res.json();
      if (data.success && data.comparison) {
        setComparison(data.comparison);
      }
    } catch (e) {
      console.warn('Script analysis fallback:', e);
    } finally {
      setIsAnalyzingScript(false);
    }
  };

  // Handle image upload for custom take
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const [customTakeAUrl, setCustomTakeAUrl] = useState<string | null>(null);
  const [customTakeBUrl, setCustomTakeBUrl] = useState<string | null>(null);
  const [customTake1State, setCustomTake1State] = useState<any>(TAKE_1_STATE);

  const handleRunCustomAnalysis = async () => {
    if (!customImageBase64) return;
    setIsUploadingTake(true);

    try {
      const res = await fetch('/api/analyze-take', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageMimeType: 'image/jpeg',
          base64Data: customImageBase64.split(',')[1] || customImageBase64,
          sceneId: 'scene_12_kitchen',
          takeId: `take_${customTakeNumber}`,
        }),
      });
      const data = await res.json();
      if (data.success && data.state) {
        if (customTakeNumber === 1) {
          setCustomTakeAUrl(customImageBase64);
          setCustomTake1State(data.state);
        } else {
          setCustomTakeBUrl(customImageBase64);
        }

        const refTake1State = customTakeNumber === 1 ? data.state : customTake1State;

        // Run comparison with Take 1
        const compRes = await fetch('/api/compare-takes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            takeAState: refTake1State,
            takeBState: customTakeNumber === 1 ? TAKE_2_STATE : data.state,
            screenplayText,
            sceneId: 'scene_12_kitchen',
          }),
        });
        const compData = await compRes.json();
        if (compData.success && compData.comparison) {
          setComparison({
            ...compData.comparison,
            observability: {
              ...compData.comparison.observability,
              is_live_inference: true,
              model_used: 'gemini-3.6-flash (Live Model)',
            },
          });
        }
        setActiveTab('compare');
        triggerConfetti({ particleCount: 70, spread: 80 });
      }
    } catch (err) {
      console.error('Custom analyze error:', err);
    } finally {
      setIsUploadingTake(false);
    }
  };

  const confirmedCount = comparison.issues.filter((i) => i.status === 'confirmed').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Scene Workspace Header */}
      <div className="glass-panel rounded-2xl p-6 border border-surface-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-gold-400">
            <span>Project: The Last Take</span>
            <span>&bull;</span>
            <span>Scene 12 (Kitchen)</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-1 flex items-center gap-3">
            <Clapperboard className="w-6 h-6 text-gold-400" />
            <span>Scene 12 — Kitchen Confrontation</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Comparing Master Take 1 against Take 2. Script supervisor active monitoring.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleResetDemoState}
            className="px-3 py-2 rounded-xl bg-surface-hover hover:bg-surface-border text-gray-300 font-mono text-xs border border-surface-border flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gold-400 hover:bg-gold-500 text-black font-extrabold text-xs shadow-md transition-all hover:scale-105"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Continuity Report</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="flex items-center gap-2 border-b border-surface-border pb-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('compare')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-bold text-xs transition-all border-t border-x ${
            activeTab === 'compare'
              ? 'bg-surface text-gold-400 border-gold-400/40 border-b-transparent shadow-sm'
              : 'text-gray-400 hover:text-gray-200 border-transparent'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Side-by-Side Take Comparison</span>
        </button>

        <button
          onClick={() => setActiveTab('script')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-bold text-xs transition-all border-t border-x ${
            activeTab === 'script'
              ? 'bg-surface text-gold-400 border-gold-400/40 border-b-transparent shadow-sm'
              : 'text-gray-400 hover:text-gray-200 border-transparent'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Screenplay & Expectations</span>
        </button>

        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-bold text-xs transition-all border-t border-x ${
            activeTab === 'timeline'
              ? 'bg-surface text-gold-400 border-gold-400/40 border-b-transparent shadow-sm'
              : 'text-gray-400 hover:text-gray-200 border-transparent'
          }`}
        >
          <Clapperboard className="w-4 h-4" />
          <span>Continuity Take Timeline</span>
        </button>

        <button
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-bold text-xs transition-all border-t border-x ${
            activeTab === 'upload'
              ? 'bg-surface text-gold-400 border-gold-400/40 border-b-transparent shadow-sm'
              : 'text-gray-400 hover:text-gray-200 border-transparent'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload Custom Take (Live AI)</span>
        </button>

        <button
          onClick={() => setActiveTab('inspector')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-bold text-xs transition-all border-t border-x ${
            activeTab === 'inspector'
              ? 'bg-surface text-gold-400 border-gold-400/40 border-b-transparent shadow-sm'
              : 'text-gray-400 hover:text-gray-200 border-transparent'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Structured State Inspector</span>
        </button>
      </div>

      {/* TAB CONTENT: 1. TAKE COMPARISON */}
      {activeTab === 'compare' && (
        <div className="space-y-6">
          <ContinuityScoreWidget
            score={comparison.overall_score}
            breakdown={comparison.score_breakdown}
            confirmedCount={confirmedCount}
            totalIssuesCount={comparison.issues.length}
          />

          <SideBySideViewer
            takeAUrl={customTakeAUrl || "/demo/take1.svg"}
            takeBUrl={customTakeBUrl || "/demo/take2.svg"}
            takeANumber={comparison.take_a_number}
            takeBNumber={comparison.take_b_number}
            issues={comparison.issues}
            selectedIssueId={selectedIssueId}
            onSelectIssue={(id) => setSelectedIssueId(id)}
            observability={comparison.observability}
          />

          <IssueList
            issues={comparison.issues}
            selectedIssueId={selectedIssueId}
            onSelectIssue={(id) => setSelectedIssueId(id)}
            onUpdateStatus={handleUpdateIssueStatus}
            onUpdateNote={handleUpdateIssueNote}
          />
        </div>
      )}

      {/* TAB CONTENT: 2. SCREENPLAY TAB */}
      {activeTab === 'script' && (
        <ScreenplayTab
          screenplayText={screenplayText}
          expectations={scriptExpectations}
          onUpdateScreenplay={setScreenplayText}
          onAnalyzeScript={handleAnalyzeScript}
          isAnalyzing={isAnalyzingScript}
        />
      )}

      {/* TAB CONTENT: 3. CONTINUITY TIMELINE */}
      {activeTab === 'timeline' && (
        <ContinuityTimeline
          takes={DEMO_PROJECT.scenes[0].takes}
          currentTakeId="take_2"
          onSelectTake={(id) => {
            if (id === 'take_2') setActiveTab('compare');
          }}
        />
      )}

      {/* TAB CONTENT: 4. UPLOAD CUSTOM TAKE */}
      {activeTab === 'upload' && (
        <div className="glass-panel rounded-2xl p-8 border border-surface-border max-w-xl mx-auto space-y-5">
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-white flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-gold-400" />
              <span>Live Gemini 3.6 Flash Multimodal Analysis</span>
            </h3>
            <p className="text-xs text-gray-400">
              Upload any film frame image. Gemini will perform real-time structured scene state extraction.
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs font-mono">
            <span className="text-gray-400">Target Take:</span>
            <label className="flex items-center gap-1.5 cursor-pointer text-gray-200">
              <input
                type="radio"
                name="targetTake"
                value="2"
                checked={customTakeNumber === 2 || customTakeNumber === 4}
                onChange={() => setCustomTakeNumber(2)}
                className="accent-gold-400"
              />
              <span>Take 2 (Compare against Take 1 Master)</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-gray-200">
              <input
                type="radio"
                name="targetTake"
                value="1"
                checked={customTakeNumber === 1}
                onChange={() => setCustomTakeNumber(1)}
                className="accent-gold-400"
              />
              <span>Take 1 (New Master Reference)</span>
            </label>
          </div>

          <div className="border-2 border-dashed border-surface-border rounded-xl p-6 text-center space-y-4 hover:border-gold-400 transition-colors">
            {customImageBase64 ? (
              <img src={customImageBase64} alt="Preview" className="max-h-48 mx-auto rounded-lg object-contain" />
            ) : (
              <div className="space-y-2">
                <Upload className="w-10 h-10 text-gray-500 mx-auto" />
                <p className="text-xs text-gray-300">Select image frame file (JPEG or PNG)</p>
              </div>
            )}

            <input type="file" accept="image/*" onChange={handleFileChange} className="text-xs text-gray-400 mx-auto" />
          </div>

          <div className="bg-black/40 p-3 rounded-xl border border-surface-border text-xs text-gray-400 flex items-start gap-2">
            <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Privacy Notice:</strong> Uploaded media is processed securely server-side via official Google Cloud Gemini SDK and is not stored or shared.
            </span>
          </div>

          <button
            onClick={handleRunCustomAnalysis}
            disabled={!customImageBase64 || isUploadingTake}
            className="w-full py-3 rounded-xl bg-gold-400 text-black font-extrabold text-xs hover:bg-gold-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-gold-500/20"
          >
            {isUploadingTake ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Run Real-Time Gemini Inference</span>
          </button>
        </div>
      )}

      {/* TAB CONTENT: 5. STRUCTURED STATE INSPECTOR */}
      {activeTab === 'inspector' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-2">
            <h3 className="font-bold text-emerald-400">Take 1 Structured State JSON</h3>
            <pre className="bg-black/60 p-4 rounded-xl overflow-x-auto text-[11px] text-emerald-300 max-h-96">
              {JSON.stringify(TAKE_1_STATE, null, 2)}
            </pre>
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-surface-border space-y-2">
            <h3 className="font-bold text-amber-400">Take 2 Structured State JSON</h3>
            <pre className="bg-black/60 p-4 rounded-xl overflow-x-auto text-[11px] text-amber-300 max-h-96">
              {JSON.stringify(TAKE_2_STATE, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <ReportGeneratorModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        comparison={comparison}
        scene={DEMO_PROJECT.scenes[0]}
        project={DEMO_PROJECT}
      />
    </div>
  );
}
