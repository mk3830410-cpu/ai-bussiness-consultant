import React, { useState, useMemo, useEffect } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Flag, 
  Calendar, 
  Target, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  Plus, 
  Copy, 
  Check, 
  Filter,
  Layers,
  ArrowRight,
  TrendingUp,
  Briefcase,
  Rocket,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
  LayoutGrid,
  Kanban
} from 'lucide-react';
import { ActionPlan, StrategyResponse } from '../types';
import { useToast } from './Toast';

export interface RoadmapPhase {
  id: string;
  stepNumber: number;
  timeframe: string;
  phaseName: string;
  category: 'Validation' | 'Product' | 'Go-To-Market' | 'Growth' | 'Operations';
  status: 'completed' | 'in_progress' | 'upcoming';
  objective: string;
  deliverables: { id: string; text: string; completed: boolean }[];
  targetKPI: string;
  keyMilestone?: string;
}

export interface StrategyRoadmapProps {
  strategy?: StrategyResponse | null;
  businessStage?: string;
  timelineGoal?: string;
  actionPlan?: ActionPlan;
  isPrintable?: boolean;
  className?: string;
}

export const StrategyRoadmap: React.FC<StrategyRoadmapProps> = ({
  strategy,
  businessStage,
  timelineGoal,
  actionPlan: actionPlanProp,
  isPrintable = false,
  className = '',
}) => {
  const { showToast } = useToast();

  const stage = businessStage || (strategy as any)?.inputs?.businessStage || 'Early Stage';
  const timeline = timelineGoal || (strategy as any)?.inputs?.timelineGoal || '3 - 6 Months';
  const resolvedActionPlan = actionPlanProp || strategy?.actionPlan;

  // Determine stage progression for initial status
  const normalizedStage = (stage || '').toLowerCase();
  const isPrototypeOrHigher = normalizedStage.includes('prototype') || normalizedStage.includes('mvp') || normalizedStage.includes('traction') || normalizedStage.includes('scaling');
  const isTractionOrHigher = normalizedStage.includes('traction') || normalizedStage.includes('scaling') || normalizedStage.includes('growth');

  // Build the 5 canonical execution phases informed by AI strategy data
  const initialPhases: RoadmapPhase[] = useMemo(() => {
    const rawDay30 = (resolvedActionPlan as any)?.days30 || resolvedActionPlan?.day30 || [];
    const rawDay60 = (resolvedActionPlan as any)?.days60 || resolvedActionPlan?.day60 || [];
    const rawDay90 = (resolvedActionPlan as any)?.days90 || resolvedActionPlan?.day90 || [];
    const milestones = (resolvedActionPlan as any)?.keyMilestones || [];

    const day30Deliverables = rawDay30.length > 0 ? rawDay30.slice(0, 4) : [
      'Conduct 20 customer discovery interviews & validate customer pain points',
      'Finalize core technical architecture & wireframe minimal viable workflows',
      'Benchmark competitor pricing models & clarify unique selling proposition',
      'Establish landing page with email capture to validate initial market demand'
    ];

    const day60Deliverables = rawDay60.length > 0 ? rawDay60.slice(0, 4) : [
      'Build & ship functional Alpha MVP to 15 design partner pilot customers',
      'Implement conversion tracking, telemetry & feedback collection mechanisms',
      'Finalize business legal structure, privacy terms & core vendor accounts',
      'Iterate on user onboarding experience to reduce first-run friction'
    ];

    const day90Deliverables = rawDay90.length > 0 ? rawDay90.slice(0, 4) : [
      'Execute public launch across target distribution channels & niche communities',
      'Acquire first 50 active users and convert initial 10 paying customers',
      'Implement payment gateway & active subscription billing workflow',
      'Gather initial customer testimonials & case studies for social proof'
    ];

    const month4To6Deliverables = (strategy?.growthHackingTips && strategy.growthHackingTips.length > 0)
      ? strategy.growthHackingTips.slice(0, 4)
      : [
        'Deploy viral referral loops & product-led growth invitation mechanisms',
        'Optimize marketing acquisition channels and drive customer CAC below target LTV:3',
        'Establish weekly customer retention reviews and suppress week-1 churn < 5%',
        'Test secondary marketing channel (content syndication / outbound partnership)'
      ];

    const month7To12Deliverables = [
      'Expand product offering with advanced pro/team tier & workspace features',
      'Formalize enterprise or agency partner distribution channels',
      'Automate operational workflows, scaling customer success and billing support',
      'Reach sustainable unit profitability or prepare investor data room for seed round'
    ];

    return [
      {
        id: 'phase-1',
        stepNumber: 1,
        timeframe: 'Days 1 - 30',
        phaseName: 'Validation & Customer Discovery',
        category: 'Validation',
        status: isPrototypeOrHigher ? 'completed' : 'in_progress',
        objective: 'Prove problem-solution resonance and establish initial demand before committing heavy engineering capital.',
        deliverables: day30Deliverables.map((text: string, i: number) => ({
          id: `p1_d${i}`,
          text,
          completed: isPrototypeOrHigher,
        })),
        targetKPI: '20+ founder interviews & 100+ landing page early adopters',
        keyMilestone: milestones[0] || 'Validated Customer Problem & Solution Hypothesis',
      },
      {
        id: 'phase-2',
        stepNumber: 2,
        timeframe: 'Days 31 - 60',
        phaseName: 'MVP Build & Alpha Prototype',
        category: 'Product',
        status: isTractionOrHigher ? 'completed' : isPrototypeOrHigher ? 'in_progress' : 'upcoming',
        objective: 'Engineer and deploy a streamlined, reliable solution solving the customer’s single most critical problem.',
        deliverables: day60Deliverables.map((text: string, i: number) => ({
          id: `p2_d${i}`,
          text,
          completed: isTractionOrHigher,
        })),
        targetKPI: 'Working MVP deployed with <2s load time and zero critical path blockers',
        keyMilestone: milestones[1] || 'Private Alpha Live with 15 Design Partners',
      },
      {
        id: 'phase-3',
        stepNumber: 3,
        timeframe: 'Days 61 - 90',
        phaseName: 'Commercial Launch & Early Traction',
        category: 'Go-To-Market',
        status: isTractionOrHigher ? 'in_progress' : 'upcoming',
        objective: 'Execute public launch, secure initial organic distribution, and validate customer willingness to pay.',
        deliverables: day90Deliverables.map((text: string, i: number) => ({
          id: `p3_d${i}`,
          text,
          completed: false,
        })),
        targetKPI: 'First 50 registered users & first 10 paying customers ($1K+ revenue)',
        keyMilestone: milestones[2] || 'Public Product Launch & First Paying Customers',
      },
      {
        id: 'phase-4',
        stepNumber: 4,
        timeframe: 'Months 4 - 6',
        phaseName: 'Growth Loops & Funnel Optimization',
        category: 'Growth',
        status: 'upcoming',
        objective: 'Scale repeatable marketing acquisition channels, lower customer acquisition costs, and accelerate referral velocity.',
        deliverables: month4To6Deliverables.map((text: string, i: number) => ({
          id: `p4_d${i}`,
          text,
          completed: false,
        })),
        targetKPI: 'LTV:CAC ratio > 3:1 with month-over-month growth > 15%',
        keyMilestone: milestones[3] || 'Repeatable Organic Growth Engine & Retention Moat',
      },
      {
        id: 'phase-5',
        stepNumber: 5,
        timeframe: 'Months 7 - 12',
        phaseName: 'Scale, Expansion & Unit Economics',
        category: 'Operations',
        status: 'upcoming',
        objective: 'Introduce advanced business capabilities, scale operational capacity, and achieve cash-flow positive expansion.',
        deliverables: month7To12Deliverables.map((text: string, i: number) => ({
          id: `p5_d${i}`,
          text,
          completed: false,
        })),
        targetKPI: '$10,000+ monthly recurring revenue or self-sustaining cash reserves',
        keyMilestone: milestones[4] || 'Sustainable Unit Economics & Institutional Capital Readiness',
      },
    ];
  }, [resolvedActionPlan, strategy, isPrototypeOrHigher, isTractionOrHigher]);

  const [phases, setPhases] = useState<RoadmapPhase[]>(initialPhases);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(() => {
    // Default to the first in_progress step, or 0
    const inProgressIdx = initialPhases.findIndex(p => p.status === 'in_progress');
    return inProgressIdx !== -1 ? inProgressIdx : 0;
  });
  const [viewMode, setViewMode] = useState<'stepper' | 'overview'>('stepper');
  const [newDeliverableText, setNewDeliverableText] = useState('');
  const [copied, setCopied] = useState(false);

  // Sync if strategy actionPlan updates
  useEffect(() => {
    setPhases(initialPhases);
    const inProgressIdx = initialPhases.findIndex(p => p.status === 'in_progress');
    setActiveStepIndex(inProgressIdx !== -1 ? inProgressIdx : 0);
  }, [initialPhases]);

  const activePhase = phases[activeStepIndex] || phases[0];

  // Deliverable toggle
  const toggleDeliverable = (phaseId: string, deliverableId: string) => {
    setPhases(prev => prev.map(phase => {
      if (phase.id !== phaseId) return phase;

      const updatedDeliverables = phase.deliverables.map(d => 
        d.id === deliverableId ? { ...d, completed: !d.completed } : d
      );

      const allDone = updatedDeliverables.length > 0 && updatedDeliverables.every(d => d.completed);
      const someDone = updatedDeliverables.some(d => d.completed);
      const newStatus: RoadmapPhase['status'] = allDone ? 'completed' : someDone ? 'in_progress' : phase.status === 'completed' ? 'in_progress' : phase.status;

      return {
        ...phase,
        deliverables: updatedDeliverables,
        status: newStatus,
      };
    }));
  };

  // Status changer for a phase
  const setPhaseStatus = (phaseId: string, newStatus: RoadmapPhase['status']) => {
    setPhases(prev => prev.map(phase => {
      if (phase.id !== phaseId) return phase;
      const markCompleted = newStatus === 'completed';
      return {
        ...phase,
        status: newStatus,
        deliverables: phase.deliverables.map(d => ({
          ...d,
          completed: markCompleted ? true : (newStatus === 'upcoming' ? false : d.completed)
        })),
      };
    }));
  };

  // Add custom deliverable to active phase
  const handleAddDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeliverableText.trim() || !activePhase) return;

    const newId = `${activePhase.id}_custom_${Date.now()}`;
    const newDeliverable = {
      id: newId,
      text: newDeliverableText.trim(),
      completed: false,
    };

    setPhases(prev => prev.map(phase => {
      if (phase.id !== activePhase.id) return phase;
      return {
        ...phase,
        deliverables: [...phase.deliverables, newDeliverable],
        status: phase.status === 'completed' ? 'in_progress' : phase.status,
      };
    }));

    setNewDeliverableText('');
    showToast(`Added action item to ${activePhase.timeframe}`, 'success');
  };

  // Overall metrics calculation
  const stats = useMemo(() => {
    let totalItems = 0;
    let completedItems = 0;
    let completedPhases = 0;

    phases.forEach(p => {
      if (p.status === 'completed') completedPhases++;
      p.deliverables.forEach(d => {
        totalItems++;
        if (d.completed) completedItems++;
      });
    });

    const percent = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

    return {
      totalItems,
      completedItems,
      completedPhases,
      totalPhases: phases.length,
      percent,
    };
  }, [phases]);

  // Copy full roadmap
  const handleCopyRoadmap = () => {
    const text = [
      `=== STRATIQ STRATEGY ROADMAP ===`,
      `Business Stage: ${stage} | Target Horizon: ${timeline}`,
      `Overall Completion: ${stats.percent}% (${stats.completedItems}/${stats.totalItems} deliverables completed)`,
      '',
      ...phases.map(p => {
        const statusLabel = p.status === 'completed' ? '[COMPLETED]' : p.status === 'in_progress' ? '[IN PROGRESS]' : '[UPCOMING]';
        return [
          `----------------------------------------`,
          `Phase ${p.stepNumber}: ${p.phaseName} (${p.timeframe}) ${statusLabel}`,
          `Category: ${p.category}`,
          `Strategic Objective: ${p.objective}`,
          `Target KPI: ${p.targetKPI}`,
          p.keyMilestone ? `Key Milestone: ${p.keyMilestone}` : '',
          `Deliverables:`,
          ...p.deliverables.map(d => `  [${d.completed ? 'X' : ' '}] ${d.text}`),
        ].filter(Boolean).join('\n');
      })
    ].join('\n\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Strategy Roadmap copied to clipboard!', 'success', 'copy');
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset progress
  const handleResetProgress = () => {
    setPhases(initialPhases);
    setActiveStepIndex(0);
    showToast('Roadmap progress reset to defaults', 'info');
  };

  const categoryBadgeStyles: Record<RoadmapPhase['category'], { badge: string; border: string; glow: string }> = {
    'Validation': { badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', border: 'border-emerald-500/40', glow: 'shadow-emerald-500/20' },
    'Product': { badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', border: 'border-indigo-500/40', glow: 'shadow-indigo-500/20' },
    'Go-To-Market': { badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40', border: 'border-sky-500/40', glow: 'shadow-sky-500/20' },
    'Growth': { badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40', border: 'border-purple-500/40', glow: 'shadow-purple-500/20' },
    'Operations': { badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', border: 'border-amber-500/40', glow: 'shadow-amber-500/20' },
  };

  // Printable view
  if (isPrintable) {
    return (
      <div className="space-y-4 text-gray-100">
        <div className="border-b border-gray-700 pb-3">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-400" />
            <span>Strategy Roadmap & Execution Plan</span>
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Current Stage: {stage} • Target Horizon: {timeline} • Overall Progress: {stats.percent}%
          </p>
        </div>

        <div className="space-y-4">
          {phases.map((p) => (
            <div key={p.id} className="p-4 bg-gray-900/80 rounded-xl border border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-indigo-300">
                  Step {p.stepNumber}: {p.phaseName} ({p.timeframe})
                </span>
                <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                  {p.category}
                </span>
              </div>
              <p className="text-xs text-gray-300 mb-2 italic">{p.objective}</p>
              <div className="text-xs text-gray-400 font-semibold mb-1">Deliverables:</div>
              <ul className="space-y-1 text-xs text-gray-300">
                {p.deliverables.map(d => (
                  <li key={d.id} className="flex items-start gap-1.5">
                    <span>{d.completed ? '[✓]' : '[ ]'}</span>
                    <span>{d.text}</span>
                  </li>
                ))}
              </ul>
              {p.keyMilestone && (
                <div className="mt-2 text-xs text-indigo-300 font-medium">
                  🎯 Milestone: {p.keyMilestone}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div id="strategy-roadmap-container" className={`bg-gray-900/90 border border-gray-700/80 rounded-2xl p-5 md:p-6 shadow-2xl space-y-6 ${className}`}>
      {/* Top Header & Strategy Summary */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-gray-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                <span>Strategy Roadmap</span>
                <span className="text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">
                  Step-by-Step Execution
                </span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Horizontal timeline converting your generated strategy into a clear, actionable progress framework.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
          <div className="flex items-center p-1 bg-gray-950/80 rounded-xl border border-gray-800 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('stepper')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                viewMode === 'stepper' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Step Focus</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('overview')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                viewMode === 'overview' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>All 5 Phases</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyRoadmap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-750 text-xs font-semibold text-gray-300 hover:text-white border border-gray-700 transition-all shadow-sm"
            title="Copy Strategy Roadmap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetProgress}
            className="p-1.5 rounded-xl bg-gray-800/80 hover:bg-gray-750 text-gray-400 hover:text-gray-200 border border-gray-700 transition-all"
            title="Reset progress to default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dynamic Progress Overview Card */}
      <div className="bg-gray-950/70 rounded-2xl border border-gray-800 p-4 md:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-xl bg-indigo-950/60 border border-indigo-500/40 flex items-center justify-center">
                <span className="font-mono font-extrabold text-indigo-300 text-sm">
                  {stats.percent}%
                </span>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>Overall Roadmap Velocity</span>
                <span className="text-[10px] font-normal text-gray-400">
                  ({stats.completedItems} of {stats.totalItems} action items complete)
                </span>
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-2">
                <span>Stage: <strong className="text-gray-200">{stage}</strong></span>
                <span>•</span>
                <span>Target Horizon: <strong className="text-indigo-300">{timeline}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{stats.completedPhases} / {stats.totalPhases} Phases Done</span>
            </span>
          </div>
        </div>

        {/* Global Progress Line */}
        <div className="w-full bg-gray-800/80 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 transition-all duration-500 rounded-full shadow-lg"
            style={{ width: `${Math.max(5, stats.percent)}%` }}
          />
        </div>
      </div>

      {/* HORIZONTAL STEP-BY-STEP PROGRESS COMPONENT */}
      <div className="space-y-4">
        {/* Horizontal Stepper Rail */}
        <div className="relative pt-2 pb-1 overflow-x-auto custom-scrollbar">
          {/* Connecting Track Line */}
          <div className="hidden md:block absolute top-7 left-8 right-8 h-1 bg-gray-800 rounded-full z-0">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500 rounded-full transition-all duration-500"
              style={{
                width: `${(activeStepIndex / (phases.length - 1)) * 100}%`
              }}
            />
          </div>

          {/* Stepper Nodes */}
          <div className="flex items-stretch justify-between gap-3 min-w-[700px] relative z-10">
            {phases.map((phase, idx) => {
              const isSelected = idx === activeStepIndex;
              const isCompleted = phase.status === 'completed';
              const isInProgress = phase.status === 'in_progress';
              const completedCount = phase.deliverables.filter(d => d.completed).length;
              const totalCount = phase.deliverables.length;

              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`flex-1 text-left p-3 rounded-2xl border transition-all duration-200 group flex flex-col justify-between ${
                    isSelected
                      ? 'bg-gray-800/90 border-indigo-500 shadow-xl ring-2 ring-indigo-500/30'
                      : isCompleted
                      ? 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/50'
                      : isInProgress
                      ? 'bg-indigo-950/25 border-indigo-500/40 hover:border-indigo-500/60'
                      : 'bg-gray-950/50 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  {/* Top indicator & step pill */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                        isCompleted
                          ? 'bg-emerald-500 text-white'
                          : isInProgress
                          ? 'bg-indigo-600 text-white ring-2 ring-indigo-400/50'
                          : isSelected
                          ? 'bg-indigo-500 text-white'
                          : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700'
                      }`}>
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : (
                          <span>{phase.stepNumber}</span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono font-bold text-gray-400 uppercase">
                        {phase.timeframe}
                      </span>
                    </div>

                    {/* Status Pill */}
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : isInProgress
                        ? 'bg-indigo-500/20 text-indigo-300 animate-pulse'
                        : 'bg-gray-800 text-gray-400'
                    }`}>
                      {isCompleted ? 'Done' : isInProgress ? 'Active' : 'Upcoming'}
                    </span>
                  </div>

                  {/* Phase Title */}
                  <div className="space-y-1 mb-3">
                    <h4 className={`text-xs font-bold line-clamp-1 transition-colors ${
                      isSelected ? 'text-white' : 'text-gray-300 group-hover:text-white'
                    }`}>
                      {phase.phaseName}
                    </h4>
                    <p className="text-[10px] text-gray-500 line-clamp-1">
                      {phase.targetKPI}
                    </p>
                  </div>

                  {/* Micro Deliverable Progress Bar */}
                  <div className="space-y-1 pt-1 border-t border-gray-800/80">
                    <div className="flex items-center justify-between text-[10px] text-gray-400">
                      <span>Tasks</span>
                      <span className="font-mono">{completedCount}/{totalCount}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCompleted ? 'bg-emerald-400' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stepper Navigation Buttons */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setActiveStepIndex(prev => Math.max(0, prev - 1))}
            disabled={activeStepIndex === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-gray-300 hover:text-white border border-gray-700 transition-all"
          >
            <ChevronLeft className="w-4 h-4 text-indigo-400" />
            <span>Previous Phase</span>
          </button>

          <div className="text-xs text-gray-400 font-medium">
            Phase <strong className="text-white">{activeStepIndex + 1}</strong> of <strong className="text-white">{phases.length}</strong>
          </div>

          <button
            type="button"
            onClick={() => setActiveStepIndex(prev => Math.min(phases.length - 1, prev + 1))}
            disabled={activeStepIndex === phases.length - 1}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-750 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-gray-300 hover:text-white border border-gray-700 transition-all"
          >
            <span>Next Phase</span>
            <ChevronRight className="w-4 h-4 text-indigo-400" />
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: STEP FOCUS DEEP-DIVE CARD */}
      {viewMode === 'stepper' && activePhase && (
        <div className={`p-5 md:p-6 rounded-2xl border bg-gray-950/80 transition-all duration-200 shadow-xl space-y-5 ${
          activePhase.status === 'completed'
            ? 'border-emerald-500/40 shadow-emerald-500/5'
            : activePhase.status === 'in_progress'
            ? 'border-indigo-500/50 shadow-indigo-500/10 ring-1 ring-indigo-500/20'
            : 'border-gray-800'
        }`}>
          {/* Card Top Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-gray-800/80 pb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="px-2.5 py-1 rounded-xl bg-gray-800 border border-gray-700 text-xs font-mono font-bold text-gray-200">
                {activePhase.timeframe}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${categoryBadgeStyles[activePhase.category]?.badge}`}>
                {activePhase.category}
              </span>
              <h3 className="text-base md:text-lg font-bold text-white">
                Step {activePhase.stepNumber}: {activePhase.phaseName}
              </h3>
            </div>

            {/* Quick Status Setter */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPhaseStatus(activePhase.id, activePhase.status === 'completed' ? 'in_progress' : 'completed')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  activePhase.status === 'completed'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : activePhase.status === 'in_progress'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 hover:bg-emerald-500/20 hover:text-emerald-300'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
                }`}
                title="Click to toggle completed state"
              >
                {activePhase.status === 'completed' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Completed</span>
                  </>
                ) : activePhase.status === 'in_progress' ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                    <span>In Progress (Click to Complete)</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-3.5 h-3.5 text-gray-500" />
                    <span>Mark Started</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Strategic Objective Quote Box */}
          <div className="p-3.5 rounded-xl bg-gray-900/80 border border-gray-800/80 text-xs text-gray-300 leading-relaxed flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-gray-200">Core Objective: </span>
              <span>{activePhase.objective}</span>
            </div>
          </div>

          {/* Interactive Deliverables Checklist */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-gray-300">
              <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px] text-gray-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                Actionable Deliverables ({activePhase.deliverables.filter(d => d.completed).length}/{activePhase.deliverables.length})
              </span>
              <span className="text-[11px] font-normal text-gray-400">
                Click any task to toggle completion
              </span>
            </div>

            <div className="space-y-2">
              {activePhase.deliverables.map((d) => (
                <div
                  key={d.id}
                  onClick={() => toggleDeliverable(activePhase.id, d.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                    d.completed
                      ? 'bg-emerald-950/15 border-emerald-500/30 text-gray-400'
                      : 'bg-gray-900/70 border-gray-800 hover:border-gray-700 hover:bg-gray-900 text-gray-200'
                  }`}
                >
                  <button
                    type="button"
                    className="mt-0.5 shrink-0 focus:outline-none"
                    aria-label={`Toggle ${d.text}`}
                  >
                    {d.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-gray-600 hover:text-gray-400" />
                    )}
                  </button>

                  <span className={`text-xs leading-relaxed flex-1 ${
                    d.completed ? 'line-through text-gray-400' : 'text-gray-200'
                  }`}>
                    {d.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Inline Add Action Item Form */}
            <form onSubmit={handleAddDeliverable} className="pt-2 flex items-center gap-2">
              <input
                type="text"
                placeholder={`Add custom deliverable to ${activePhase.timeframe}...`}
                value={newDeliverableText}
                onChange={(e) => setNewDeliverableText(e.target.value)}
                className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!newDeliverableText.trim()}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </form>
          </div>

          {/* Target Milestone & KPI Exit Criteria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-gray-800/80">
            <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                <Flag className="w-3.5 h-3.5 text-indigo-400" />
                <span>Success Benchmark (Target KPI):</span>
              </div>
              <div className="text-xs font-mono text-indigo-200 font-semibold pl-5">
                {activePhase.targetKPI}
              </div>
            </div>

            {activePhase.keyMilestone && (
              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Strategic Exit Milestone:</span>
                </div>
                <div className="text-xs text-emerald-300 font-medium pl-5">
                  {activePhase.keyMilestone}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: OVERVIEW OF ALL 5 PHASES SIDE-BY-SIDE */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          {phases.map((phase, idx) => {
            const isCompleted = phase.status === 'completed';
            const isInProgress = phase.status === 'in_progress';
            const completedCount = phase.deliverables.filter(d => d.completed).length;

            return (
              <div
                key={phase.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : isInProgress
                    ? 'bg-indigo-950/25 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/30'
                    : 'bg-gray-950/60 border-gray-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                      {phase.timeframe}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isCompleted ? 'bg-emerald-500/20 text-emerald-300' : isInProgress ? 'bg-indigo-500/20 text-indigo-300' : 'bg-gray-800 text-gray-400'
                    }`}>
                      {isCompleted ? '✓ Done' : isInProgress ? '● Active' : '○ Upcoming'}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white mb-1.5">
                    Step {phase.stepNumber}: {phase.phaseName}
                  </h4>
                  <p className="text-[11px] text-gray-400 leading-relaxed mb-3">
                    {phase.objective}
                  </p>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Tasks ({completedCount}/{phase.deliverables.length})
                    </div>
                    {phase.deliverables.map((d) => (
                      <div
                        key={d.id}
                        onClick={() => toggleDeliverable(phase.id, d.id)}
                        className="flex items-start gap-1.5 text-[11px] cursor-pointer hover:text-white"
                      >
                        <span className="mt-0.5 shrink-0">
                          {d.completed ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Circle className="w-3 h-3 text-gray-600" />
                          )}
                        </span>
                        <span className={d.completed ? 'line-through text-gray-500' : 'text-gray-300'}>
                          {d.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-800/80 text-[10px] text-indigo-300 font-mono">
                  🎯 {phase.targetKPI}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StrategyRoadmap;
