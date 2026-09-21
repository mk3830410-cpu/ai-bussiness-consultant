import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Copy, 
  Printer, 
  CheckCircle2, 
  Edit3, 
  Save, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Sparkles, 
  Target, 
  AlertTriangle,
  Check,
  RotateCcw
} from 'lucide-react';
import { PRDDocument, PRDUserStory, BusinessMemory } from '../types';
import { loadPRD, savePRD, generateInitialPRD, createProductTaskList, loadMVP } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface PrdGeneratorViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const PrdGeneratorView: React.FC<PrdGeneratorViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [prd, setPrd] = useState<PRDDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingTasks, setCreatingTasks] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);

  // User story modal
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [storyAsA, setStoryAsA] = useState('');
  const [storyIWant, setStoryIWant] = useState('');
  const [storySoThat, setStorySoThat] = useState('');
  const [storyCriteriaText, setStoryCriteriaText] = useState('');

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadPRD(userId);
      if (mounted) {
        if (existing) {
          setPrd(existing);
        } else {
          const mvp = await loadMVP(userId);
          const generated = generateInitialPRD(businessMemory, mvp);
          setPrd(generated);
          await savePRD(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: PRDDocument) => {
    setSaving(true);
    setPrd(updated);
    await savePRD(userId, updated);
    setSaving(false);
    setEditingSection(null);
    showToast('PRD updated successfully!', 'success');
  };

  const handleCreateTasks = async () => {
    if (!prd) return;
    setCreatingTasks(true);
    try {
      const count = await createProductTaskList(prd, userId);
      showToast(`Created ${count} product development tasks in your workspace!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to create product tasks.', 'error');
    } finally {
      setCreatingTasks(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const copyMarkdown = () => {
    if (!prd) return;
    const md = `# Product Requirements Document (PRD): ${prd.businessName}

## 1. Product Overview
${prd.productOverview}

## 2. Problem Statement
${prd.problem}

## 3. Target Users
${prd.targetUsers}

## 4. Goals & Non-Goals
### Goals:
${prd.goals.map(g => `- ${g}`).join('\n')}

### Non-Goals:
${prd.nonGoals.map(ng => `- ${ng}`).join('\n')}

## 5. User Stories
${prd.userStories.map((s, i) => `### Story ${i + 1}
**As a** ${s.asA}, **I want to** ${s.iWant} **so that** ${s.soThat}.
*Acceptance Criteria:*
${s.acceptanceCriteria.map(c => `  - [ ] ${c}`).join('\n')}
`).join('\n')}

## 6. Functional Requirements
${prd.functionalRequirements.map(f => `- ${f}`).join('\n')}

## 7. Non-Functional Requirements
${prd.nonFunctionalRequirements.map(nf => `- ${nf}`).join('\n')}

## 8. Success Metrics
${prd.successMetrics.map(sm => `- ${sm}`).join('\n')}

## 9. Launch Criteria
${prd.launchCriteria.map(lc => `- ${lc}`).join('\n')}
`;
    navigator.clipboard.writeText(md);
    showToast('PRD Markdown copied to clipboard!', 'success');
  };

  const handleAddUserStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prd) return;
    const newStory: PRDUserStory = {
      id: `story_${Date.now()}`,
      asA: storyAsA.trim() || 'User',
      iWant: storyIWant.trim(),
      soThat: storySoThat.trim(),
      acceptanceCriteria: storyCriteriaText.split('\n').map(c => c.trim()).filter(Boolean)
    };
    handleSave({
      ...prd,
      userStories: [...prd.userStories, newStory]
    });
    setIsStoryModalOpen(false);
    setStoryAsA('');
    setStoryIWant('');
    setStorySoThat('');
    setStoryCriteriaText('');
  };

  const handleDeleteUserStory = (id: string) => {
    if (!prd) return;
    const updated = prd.userStories.filter(s => s.id !== id);
    handleSave({ ...prd, userStories: updated });
  };

  if (loading || !prd) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <FileText className="w-8 h-8 text-indigo-400 animate-pulse" />
          <p className="text-sm font-medium text-slate-400">Drafting Product Requirements Document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      {/* Non-print controls */}
      <div className="print:hidden">
        <SharedBusinessContextBanner
          businessMemory={businessMemory}
          onMemoryUpdated={onMemoryUpdated}
          toolName="PRD Generator"
        />

        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <FileText className="w-6 h-6" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                Product Requirements Document
              </h1>
            </div>
            <p className="text-sm text-slate-400">
              Complete engineering & design specifications ready for development and stakeholders.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              id="btn-print-prd"
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>

            <button
              id="btn-copy-prd-markdown"
              type="button"
              onClick={copyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Markdown
            </button>

            <button
              id="btn-create-prd-tasks"
              type="button"
              disabled={creatingTasks}
              onClick={handleCreateTasks}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {creatingTasks ? 'Generating...' : 'Create Product Tasks'}
            </button>
          </div>
        </div>
      </div>

      {/* PRD Document Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 md:p-10 shadow-xl space-y-10 print:border-none print:shadow-none print:bg-transparent print:p-0">
        {/* Title Header */}
        <div className="border-b border-slate-800 pb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            PRD Specification
          </span>
          <h2 className="text-2xl font-bold text-slate-100 mt-1">
            {prd.businessName}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Last Updated: {new Date(prd.updatedAt).toLocaleDateString()} • StratIQ AI Co-Founder
          </p>
        </div>

        {/* 1. Product Overview & Problem */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              1. Product Overview & Problem
            </h3>
            {editingSection !== 'overview' && (
              <button
                type="button"
                onClick={() => setEditingSection('overview')}
                className="print:hidden text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" /> Edit
              </button>
            )}
          </div>

          {editingSection === 'overview' ? (
            <div className="space-y-3 p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Product Overview</label>
                <textarea
                  value={prd.productOverview}
                  onChange={(e) => setPrd({ ...prd, productOverview: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Problem Statement</label>
                <textarea
                  value={prd.problem}
                  onChange={(e) => setPrd({ ...prd, problem: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-3 py-1 text-xs text-slate-400 hover:bg-slate-800 rounded"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(prd)}
                  className="px-3 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded"
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3 text-sm text-slate-300">
              <p>{prd.productOverview}</p>
              <div className="pt-2 border-t border-slate-800/60 text-xs">
                <strong className="text-slate-200">Core Problem Solved:</strong> {prd.problem}
              </div>
            </div>
          )}
        </div>

        {/* 2. Goals vs Non-Goals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Goals */}
          <div className="p-5 rounded-xl border border-emerald-500/20 bg-emerald-950/10">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Goals
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {prd.goals.map((g, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Non-Goals */}
          <div className="p-5 rounded-xl border border-rose-500/20 bg-rose-950/10">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-3 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Explicit Non-Goals (Scope Shield)
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {prd.nonGoals.map((ng, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rose-400 font-bold">•</span>
                  <span>{ng}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3. User Stories with Acceptance Criteria */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              2. User Stories & Acceptance Criteria ({prd.userStories.length})
            </h3>
            <button
              id="btn-add-user-story"
              type="button"
              onClick={() => setIsStoryModalOpen(true)}
              className="print:hidden text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add User Story
            </button>
          </div>

          <div className="space-y-3">
            {prd.userStories.map((story, idx) => (
              <div key={story.id} className="p-4 rounded-xl border border-slate-800 bg-slate-950/80">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="text-sm text-slate-100 font-medium">
                    <span className="text-indigo-400 font-semibold">As a</span> {story.asA},{' '}
                    <span className="text-indigo-400 font-semibold">I want to</span> {story.iWant}{' '}
                    <span className="text-indigo-400 font-semibold">so that</span> {story.soThat}.
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteUserStory(story.id)}
                    className="print:hidden text-slate-500 hover:text-rose-400 transition-colors p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/60">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Acceptance Criteria:
                  </span>
                  <div className="space-y-1">
                    {story.acceptanceCriteria.map((crit, cIdx) => (
                      <div key={cIdx} className="flex items-center gap-2 text-xs text-slate-300">
                        <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>{crit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Functional & Non-Functional Requirements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-950/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Functional Requirements
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {prd.functionalRequirements.map((fr, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-indigo-400 font-bold">•</span>
                  <span>{fr}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-xl border border-slate-800 bg-slate-950/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Non-Functional Requirements
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {prd.nonFunctionalRequirements.map((nfr, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>{nfr}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5. Metrics & Launch Criteria */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-950/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Success Metrics
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {prd.successMetrics.map((sm, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{sm}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-xl border border-slate-800 bg-slate-950/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
              Launch Criteria
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {prd.launchCriteria.map((lc, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-sky-400 font-bold">•</span>
                  <span>{lc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* No Dead Ends Navigation Footer */}
      <div className="mt-10 pt-6 border-t border-slate-800 print:hidden flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Logical Milestone:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Test these features with prospects in Customer Discovery or build your Offer packages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('mvp')}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
              >
                Back to MVP
              </button>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Customer Discovery
              </button>
              <button
                type="button"
                onClick={() => onNavigate('offer')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Build My Offer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Add Story Modal */}
      {isStoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">Add User Story</h3>
            <form onSubmit={handleAddUserStory} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">As a...</label>
                <input
                  type="text"
                  value={storyAsA}
                  onChange={(e) => setStoryAsA(e.target.value)}
                  placeholder="e.g. Founder / Growth Marketer"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">I want to...</label>
                <input
                  type="text"
                  value={storyIWant}
                  onChange={(e) => setStoryIWant(e.target.value)}
                  placeholder="e.g. Schedule marketing calendar posts in advance"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">So that...</label>
                <input
                  type="text"
                  value={storySoThat}
                  onChange={(e) => setStorySoThat(e.target.value)}
                  placeholder="e.g. I maintain consistent audience growth without daily scrambling"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Acceptance Criteria (one per line)
                </label>
                <textarea
                  value={storyCriteriaText}
                  onChange={(e) => setStoryCriteriaText(e.target.value)}
                  rows={3}
                  placeholder="Posts can be tagged with publish date&#10;System alerts founder 1 hour before scheduled time"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsStoryModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  Save User Story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
