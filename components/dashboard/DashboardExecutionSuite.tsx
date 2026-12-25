import React from 'react';
import {
  Rocket,
  ChevronRight,
  CheckCircle2,
  Circle,
  TrendingUp,
  Layers,
  FileCode,
  Users,
  Target,
  DollarSign,
  Palette,
  Globe,
  Megaphone,
  FileCheck,
  Presentation,
} from 'lucide-react';
import { BuildMyBusinessRoadmap, BuildStageId, LaunchTask } from '../../types';

interface SuiteModuleConfig {
  tab: string;
  title: string;
  description: string;
  cta: string;
  icon: React.ElementType;
  accentText: string;
  accentBg: string;
  accentBorderHover: string;
}

const SUITE_MODULES: SuiteModuleConfig[] = [
  {
    tab: 'mvp',
    title: 'MVP Builder',
    description: 'Scope the smallest testable product version and feature matrix.',
    cta: 'Open Builder',
    icon: Layers,
    accentText: 'text-indigo-400',
    accentBg: 'bg-indigo-500/10 border-indigo-500/20',
    accentBorderHover: 'hover:border-indigo-500/50',
  },
  {
    tab: 'prd',
    title: 'PRD Generator',
    description: 'Executive specs, user stories, acceptance criteria, and architecture.',
    cta: 'Generate PRD',
    icon: FileCode,
    accentText: 'text-blue-400',
    accentBg: 'bg-blue-500/10 border-blue-500/20',
    accentBorderHover: 'hover:border-blue-500/50',
  },
  {
    tab: 'discovery',
    title: 'Customer Discovery',
    description: 'Interview tracker, hypothesis validation, and non-leading questions.',
    cta: 'Track Interviews',
    icon: Users,
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10 border-emerald-500/20',
    accentBorderHover: 'hover:border-emerald-500/50',
  },
  {
    tab: 'persona',
    title: 'Customer Persona (ICP)',
    description: 'Ideal customer profile, urgent pain points, and buying triggers.',
    cta: 'View ICP',
    icon: Target,
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/10 border-amber-500/20',
    accentBorderHover: 'hover:border-amber-500/50',
  },
  {
    tab: 'offer',
    title: 'Offer Builder',
    description: 'Value proposition, pricing tiers, deliverables, and bonuses.',
    cta: 'Build Offer',
    icon: DollarSign,
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/10 border-violet-500/20',
    accentBorderHover: 'hover:border-violet-500/50',
  },
  {
    tab: 'brand',
    title: 'Brand Builder',
    description: 'Tone of voice, visual color tokens, typography, and taglines.',
    cta: 'Brand Identity',
    icon: Palette,
    accentText: 'text-pink-400',
    accentBg: 'bg-pink-500/10 border-pink-500/20',
    accentBorderHover: 'hover:border-pink-500/50',
  },
  {
    tab: 'website',
    title: 'Website Planner',
    description: 'Conversion-focused homepage wireframe, section copy, and SEO meta.',
    cta: 'Plan Website',
    icon: Globe,
    accentText: 'text-teal-400',
    accentBg: 'bg-teal-500/10 border-teal-500/20',
    accentBorderHover: 'hover:border-teal-500/50',
  },
  {
    tab: 'marketing',
    title: 'Marketing Engine',
    description: '30-day launch calendar, distribution playbooks, and outreach copy.',
    cta: '30-Day Launch',
    icon: Megaphone,
    accentText: 'text-rose-400',
    accentBg: 'bg-rose-500/10 border-rose-500/20',
    accentBorderHover: 'hover:border-rose-500/50',
  },
  {
    tab: 'sales',
    title: 'Sales CRM & Scripts',
    description: 'Pipeline tracker, discovery scripts, objection battlecards, and proposals.',
    cta: 'Sales Pipeline',
    icon: TrendingUp,
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10 border-emerald-500/20',
    accentBorderHover: 'hover:border-emerald-500/50',
  },
  {
    tab: 'documents',
    title: 'Legal & Business Docs',
    description: 'Standard startup agreements: NDA, Contractor, Privacy, and Terms.',
    cta: 'View Documents',
    icon: FileCheck,
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10 border-cyan-500/20',
    accentBorderHover: 'hover:border-cyan-500/50',
  },
  {
    tab: 'pitch_deck',
    title: 'Investor Pitch Deck',
    description: 'Compile strategy, financials, and team plan into downloadable PDF slides.',
    cta: 'Build Deck',
    icon: Presentation,
    accentText: 'text-indigo-400',
    accentBg: 'bg-indigo-500/10 border-indigo-500/20',
    accentBorderHover: 'hover:border-indigo-500/50',
  },
];

const STAGE_PREVIEW = [
  { name: '01. Understand Idea', id: 'idea' },
  { name: '02. Market Validation', id: 'validation' },
  { name: '03. Target Customer', id: 'customer' },
  { name: '04. Business Model', id: 'business_model' },
  { name: '05. Set My Pricing', id: 'pricing' },
  { name: '06. Build My Brand', id: 'brand' },
];

interface DashboardExecutionSuiteProps {
  launchTasks: LaunchTask[];
  launchProgress: { completed: number; total: number; percentage: number };
  roadmap: BuildMyBusinessRoadmap | null;
  completedStagesCount: number;
  roadmapProgressPct: number;
  onToggleLaunchTask?: (taskId: string) => void;
  onOpenLaunchModal: () => void;
  onOpenBuildBusiness?: (stageId?: BuildStageId) => void;
  onNavigateTab?: (tab: string) => void;
}

export const DashboardExecutionSuite: React.FC<DashboardExecutionSuiteProps> = ({
  launchTasks,
  launchProgress,
  roadmap,
  completedStagesCount,
  roadmapProgressPct,
  onToggleLaunchTask,
  onOpenLaunchModal,
  onOpenBuildBusiness,
  onNavigateTab,
}) => {
  return (
    <>
      {/* Launch Plan Checklist & 12-Stage Roadmap Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Rocket className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Launch Plan Checklist</h3>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    {launchProgress.completed}/{launchProgress.total} completed ({launchProgress.percentage}%)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenLaunchModal}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 whitespace-nowrap"
              >
                <span>Full Checklist</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-2 mb-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${launchProgress.percentage}%` }}
              />
            </div>

            <div className="space-y-2.5">
              {launchTasks.slice(0, 3).map((task) => {
                const isDone = task.status === 'completed';
                return (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleLaunchTask && onToggleLaunchTask(task.id)}
                        className="text-slate-400 hover:text-indigo-400 transition-colors"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <span
                          className={`text-xs font-medium block truncate ${
                            isDone ? 'line-through text-slate-400' : 'text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className="text-xs text-slate-400">
                          {task.category} · {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {launchTasks.length === 0 && (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No launch tasks added yet. Open the checklist to plan your rollout.
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Organized across 7 categories</span>
            <button
              type="button"
              onClick={onOpenLaunchModal}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Open Launch Plan
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">12-Stage Execution Roadmap</h3>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    {completedStagesCount}/12 stages completed
                  </p>
                </div>
              </div>

              {onOpenBuildBusiness && (
                <button
                  type="button"
                  onClick={() => onOpenBuildBusiness()}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 whitespace-nowrap"
                >
                  <span>View All 12</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="w-full bg-slate-800 rounded-full h-2 mb-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${roadmapProgressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {STAGE_PREVIEW.map((st) => {
                const done = roadmap?.completedStages?.includes(st.id as BuildStageId);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onOpenBuildBusiness && onOpenBuildBusiness(st.id as BuildStageId)}
                    className={`p-2.5 rounded-xl text-left border flex items-center justify-between transition-colors ${
                      done
                        ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="truncate">{st.name}</span>
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Tailored outputs in each stage</span>
            {onOpenBuildBusiness && (
              <button
                type="button"
                onClick={() => onOpenBuildBusiness()}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Continue Building
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product & Go-To-Market Suite (data-driven 10-card grid) */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-white">Product & Go-To-Market Suite</h3>
            </div>
            <p className="text-xs text-slate-400">
              Complete builder tools informed by your business context.
            </p>
          </div>
          <span className="text-xs text-slate-300 font-mono tabular-nums hidden sm:inline-block">
            {SUITE_MODULES.length} modules
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {SUITE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.tab}
                type="button"
                onClick={() => onNavigateTab && onNavigateTab(mod.tab)}
                className={`text-left p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 ${mod.accentBorderHover} hover:bg-slate-800/70 transition-colors flex flex-col justify-between group`}
              >
                <div>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center mb-2.5 ${mod.accentBg} ${mod.accentText}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-white">{mod.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">
                    {mod.description}
                  </p>
                </div>
                <div
                  className={`mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-xs font-semibold ${mod.accentText}`}
                >
                  <span>{mod.cta}</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
