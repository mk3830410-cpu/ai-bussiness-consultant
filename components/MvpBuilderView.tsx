import React, { useState, useEffect } from 'react';
import { 
  Rocket, 
  Layers, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Copy, 
  ArrowRight, 
  Sparkles, 
  FileText, 
  Check, 
  AlertCircle,
  HelpCircle,
  BarChart3,
  Users
} from 'lucide-react';
import { MVPPlan, MVPFeatureItem, FeaturePriority, FeatureComplexity, BusinessMemory } from '../types';
import { loadMVP, saveMVP, generateInitialMVP, createMVPTaskList } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface MvpBuilderViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const MvpBuilderView: React.FC<MvpBuilderViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [mvp, setMvp] = useState<MVPPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingTasks, setCreatingTasks] = useState(false);
  const [activeTab, setActiveTab] = useState<'features' | 'overview' | 'flow' | 'criteria'>('features');

  // Feature Add / Edit Modal
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);
  const [editingFeatureId, setEditingFeatureId] = useState<string | null>(null);
  const [featName, setFeatName] = useState('');
  const [featPriority, setFeatPriority] = useState<FeaturePriority>('Must Have');
  const [featComplexity, setFeatComplexity] = useState<FeatureComplexity>('Medium');
  const [featReason, setFeatReason] = useState('');
  const [featUserValue, setFeatUserValue] = useState('');

  // Load MVP on mount
  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadMVP(userId);
      if (mounted) {
        if (existing) {
          setMvp(existing);
        } else {
          const generated = generateInitialMVP(businessMemory);
          setMvp(generated);
          await saveMVP(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSavePlan = async (updated: MVPPlan) => {
    setSaving(true);
    setMvp(updated);
    await saveMVP(userId, updated);
    setSaving(false);
    showToast('MVP Plan saved successfully!', 'success');
  };

  const handleCreateTasks = async () => {
    if (!mvp) return;
    setCreatingTasks(true);
    try {
      const count = await createMVPTaskList(mvp, userId);
      setMvp(prev => prev ? { ...prev, taskCountCreated: (prev.taskCountCreated || 0) + count } : prev);
      showToast(`Created ${count} MVP build tasks in your workspace!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to create tasks.', 'error');
    } finally {
      setCreatingTasks(false);
    }
  };

  const handleOpenAddFeature = () => {
    setEditingFeatureId(null);
    setFeatName('');
    setFeatPriority('Must Have');
    setFeatComplexity('Low');
    setFeatReason('');
    setFeatUserValue('');
    setIsFeatureModalOpen(true);
  };

  const handleOpenEditFeature = (feat: MVPFeatureItem) => {
    setEditingFeatureId(feat.id);
    setFeatName(feat.name);
    setFeatPriority(feat.priority);
    setFeatComplexity(feat.complexity);
    setFeatReason(feat.reason);
    setFeatUserValue(feat.userValue);
    setIsFeatureModalOpen(true);
  };

  const handleSaveFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mvp) return;

    if (editingFeatureId) {
      const updatedFeatures = mvp.features.map(f => 
        f.id === editingFeatureId 
          ? { ...f, name: featName, priority: featPriority, complexity: featComplexity, reason: featReason, userValue: featUserValue }
          : f
      );
      handleSavePlan({ ...mvp, features: updatedFeatures });
    } else {
      const newFeat: MVPFeatureItem = {
        id: `feat_${Date.now()}`,
        name: featName,
        priority: featPriority,
        complexity: featComplexity,
        reason: featReason,
        userValue: featUserValue
      };
      handleSavePlan({ ...mvp, features: [...mvp.features, newFeat] });
    }
    setIsFeatureModalOpen(false);
  };

  const handleDeleteFeature = (id: string) => {
    if (!mvp) return;
    const filtered = mvp.features.filter(f => f.id !== id);
    handleSavePlan({ ...mvp, features: filtered });
  };

  const copyAsMarkdown = () => {
    if (!mvp) return;
    const text = `# MVP Scope: ${mvp.businessName}
**Goal:** ${mvp.mvpGoal}
**Target User:** ${mvp.targetUser}
**Problem:** ${mvp.coreProblem}
**Value Proposition:** ${mvp.coreValueProposition}

## MUST BUILD (Must Have)
${mvp.features.filter(f => f.priority === 'Must Have').map(f => `- **${f.name}** (${f.complexity} complexity): ${f.userValue}`).join('\n')}

## SHOULD BUILD (Should Have)
${mvp.features.filter(f => f.priority === 'Should Have').map(f => `- **${f.name}** (${f.complexity} complexity): ${f.userValue}`).join('\n')}

## NOT NOW (Later)
${mvp.features.filter(f => f.priority === 'Later').map(f => `- **${f.name}** (${f.complexity} complexity): ${f.reason}`).join('\n')}

## Core User Journey
${mvp.userFlow.join('\n')}

## Success Criteria
${mvp.successCriteria.map(s => `- ${s}`).join('\n')}
`;
    navigator.clipboard.writeText(text);
    showToast('MVP Scope copied to clipboard as Markdown!', 'success');
  };

  if (loading || !mvp) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Rocket className="w-8 h-8 text-indigo-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Assembling MVP Builder workspace...</p>
        </div>
      </div>
    );
  }

  const mustHave = mvp.features.filter(f => f.priority === 'Must Have');
  const shouldHave = mvp.features.filter(f => f.priority === 'Should Have');
  const later = mvp.features.filter(f => f.priority === 'Later');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Shared Business Context Banner */}
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="MVP Builder"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Rocket className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Build My MVP
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Define the smallest version of your product that can test your core business assumption.
          </p>
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="btn-copy-mvp-markdown"
            type="button"
            onClick={copyAsMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Copy Plan
          </button>

          <button
            id="btn-create-mvp-tasks"
            type="button"
            disabled={creatingTasks}
            onClick={handleCreateTasks}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors disabled:opacity-50"
            title="Converts Must Have features into actionable checklist items in your workspace"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {creatingTasks ? 'Creating Tasks...' : 'Create MVP Task List'}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('features')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'features'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Features Matrix ({mvp.features.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Core Goal & Value
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('flow')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'flow'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          User Journey & Screens ({mvp.userFlow.length} steps)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('criteria')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'criteria'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Launch & Success Criteria
        </button>
      </div>

      {/* Tab 1: Feature Matrix */}
      {activeTab === 'features' && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Ruthlessly categorize each feature to avoid scope creep. Focus 100% on <span className="text-emerald-400 font-semibold">Must Have</span> items for your first release.
            </p>
            <button
              id="btn-add-mvp-feature"
              type="button"
              onClick={handleOpenAddFeature}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Feature
            </button>
          </div>

          {/* Section 1: MUST BUILD */}
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                  MUST BUILD (Must Have — Day 1 Essentials)
                </h3>
              </div>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-300 border border-emerald-800/50">
                {mustHave.length} features
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mustHave.map(feat => (
                <div 
                  key={feat.id} 
                  className="rounded-lg border border-slate-800 bg-slate-900/90 p-4 hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h4 className="text-sm font-semibold text-slate-100">{feat.name}</h4>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                        feat.complexity === 'Low' ? 'bg-emerald-500/10 text-emerald-400' :
                        feat.complexity === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {feat.complexity} Dev
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-2">{feat.userValue}</p>
                    <p className="text-[11px] text-slate-400 italic">Why: {feat.reason}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => handleOpenEditFeature(feat)}
                      className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                      title="Edit feature"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFeature(feat.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Delete feature"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: SHOULD BUILD */}
          <div className="rounded-xl border border-sky-500/20 bg-sky-950/10 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-sky-400">
                  SHOULD BUILD (Should Have — Fast Follow)
                </h3>
              </div>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-sky-900/40 text-sky-300 border border-sky-800/50">
                {shouldHave.length} features
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {shouldHave.map(feat => (
                <div key={feat.id} className="rounded-lg border border-slate-800 bg-slate-900/90 p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h4 className="text-sm font-semibold text-slate-100">{feat.name}</h4>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase bg-slate-800 text-slate-300">
                        {feat.complexity} Dev
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mb-2">{feat.userValue}</p>
                    <p className="text-[11px] text-slate-400 italic">Why: {feat.reason}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => handleOpenEditFeature(feat)}
                      className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFeature(feat.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: NOT NOW */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  NOT NOW (Later — Definite Post-Launch Phase)
                </h3>
              </div>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                {later.length} features
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {later.map(feat => (
                <div key={feat.id} className="rounded-lg border border-slate-800/60 bg-slate-900/40 p-3.5 flex flex-col justify-between opacity-80 hover:opacity-100 transition-opacity">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="text-xs font-semibold text-slate-200">{feat.name}</h4>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">{feat.complexity}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{feat.reason}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-2 pt-1.5 border-t border-slate-800/40">
                    <button
                      type="button"
                      onClick={() => handleOpenEditFeature(feat)}
                      className="p-1 text-slate-400 hover:text-slate-200"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFeature(feat.id)}
                      className="p-1 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Overview & Goal */}
      {activeTab === 'overview' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-1.5">
              MVP Goal
            </label>
            <textarea
              value={mvp.mvpGoal}
              onChange={(e) => setMvp({ ...mvp, mvpGoal: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Target User
              </label>
              <input
                type="text"
                value={mvp.targetUser}
                onChange={(e) => setMvp({ ...mvp, targetUser: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Core Value Proposition
              </label>
              <input
                type="text"
                value={mvp.coreValueProposition}
                onChange={(e) => setMvp({ ...mvp, coreValueProposition: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Core Problem Being Solved
            </label>
            <textarea
              value={mvp.coreProblem}
              onChange={(e) => setMvp({ ...mvp, coreProblem: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => handleSavePlan(mvp)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Overview'}
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: User Journey & Screens */}
      {activeTab === 'flow' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Step-by-Step User Journey</h3>
            <div className="space-y-2">
              {mvp.userFlow.map((step, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-500/30 text-indigo-400 flex items-center justify-center text-xs font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={step}
                    onChange={(e) => {
                      const newFlow = [...mvp.userFlow];
                      newFlow[idx] = e.target.value;
                      setMvp({ ...mvp, userFlow: newFlow });
                    }}
                    className="w-full bg-transparent text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Core Screens Needed</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {mvp.coreScreens.map((screen, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span className="text-xs font-medium text-slate-200">{screen}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleSavePlan(mvp)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Flow'}
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Launch & Success Criteria */}
      {activeTab === 'criteria' && (
        <div className="space-y-6">
          {/* Key Assumptions */}
          <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-amber-300">
                Key Assumptions (Labeled: Assumptions to Validate)
              </h3>
            </div>
            <div className="space-y-2">
              {mvp.keyAssumptions.map((assump, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                  <span className="text-amber-400 font-bold">•</span>
                  <span>{assump}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Success Criteria */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Quantitative Success Criteria</h3>
            <div className="space-y-2">
              {mvp.successCriteria.map((crit, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-xs text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{crit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Launch Readiness Criteria */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">Launch Readiness Criteria</h3>
            <div className="space-y-2">
              {mvp.launchCriteria.map((crit, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 text-xs text-slate-300 flex items-center gap-2">
                  <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>{crit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* No Dead Ends Action Footer */}
      <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Logical Step in Your Venture:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Validate these assumptions with real users or generate an investor-ready PRD.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                <Users className="w-3.5 h-3.5 text-sky-400" />
                Customer Discovery
              </button>
              <button
                type="button"
                onClick={() => onNavigate('prd')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                Generate PRD
                <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Feature Modal */}
      {isFeatureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">
              {editingFeatureId ? 'Edit Feature' : 'Add MVP Feature'}
            </h3>

            <form onSubmit={handleSaveFeature} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Feature Name
                </label>
                <input
                  type="text"
                  value={featName}
                  onChange={(e) => setFeatName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. 1-Click CSV Export"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Priority Tier
                  </label>
                  <select
                    value={featPriority}
                    onChange={(e) => setFeatPriority(e.target.value as FeaturePriority)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Must Have">Must Have (Day 1)</option>
                    <option value="Should Have">Should Have (Fast Follow)</option>
                    <option value="Later">Later (Post Launch)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Engineering Complexity
                  </label>
                  <select
                    value={featComplexity}
                    onChange={(e) => setFeatComplexity(e.target.value as FeatureComplexity)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Low">Low (1-2 Days)</option>
                    <option value="Medium">Medium (3-5 Days)</option>
                    <option value="High">High (1-2 Weeks)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  User Value (Outcome for Customer)
                </label>
                <input
                  type="text"
                  value={featUserValue}
                  onChange={(e) => setFeatUserValue(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Allows user to download tangible deliverables to share with partners"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Reasoning for Priority
                </label>
                <textarea
                  value={featReason}
                  onChange={(e) => setFeatReason(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Why is this necessary for testing the core assumption?"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFeatureModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  Save Feature
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
