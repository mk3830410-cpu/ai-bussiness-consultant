import React from 'react';
import {
  ShieldCheck,
  Award,
  Rocket,
  TrendingUp,
  ChevronRight,
  Users,
  Zap,
  Plus,
  Edit3,
} from 'lucide-react';
import { BusinessMemory, BuildStageId } from '../../types';
import { FOUNDER_GOAL_LABELS } from '../../services/businessMemoryService';
import { AnimatedCounter } from '../AnimatedCounter';

interface DashboardHeaderMetricsProps {
  greeting: string;
  userName: string;
  memory: BusinessMemory;
  activeStageName: string;
  isTeamActive: boolean;
  isProActive: boolean;
  businessHealthScore: number | null;
  readinessScore: number;
  launchProgress: { completed: number; total: number; percentage: number };
  completedStagesCount: number;
  totalStages: number;
  onEditContext: () => void;
  onOpenReadiness: () => void;
  onOpenLaunch: () => void;
  onOpenBuildBusiness?: (stageId?: BuildStageId) => void;
  onStartNewAnalysis: () => void;
  onUpgradePro?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const DashboardHeaderMetrics: React.FC<DashboardHeaderMetricsProps> = ({
  greeting,
  userName,
  memory,
  activeStageName,
  isTeamActive,
  isProActive,
  businessHealthScore,
  readinessScore,
  launchProgress,
  completedStagesCount,
  totalStages,
  onEditContext,
  onOpenReadiness,
  onOpenLaunch,
  onOpenBuildBusiness,
  onStartNewAnalysis,
  onUpgradePro,
  onNavigateTab,
}) => {
  const planLabel = isTeamActive ? 'Team Scale' : isProActive ? 'Founder Pro' : 'Starter';

  return (
    <div className="bg-slate-900 rounded-3xl border border-slate-700/70 p-6 md:p-8 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="min-w-0">
          <p className="text-xs font-medium text-indigo-400 mb-1">Founder Command Center</p>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            {greeting},{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              {userName}
            </span>
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-400">
            <span>
              Venture: <strong className="text-slate-100">{memory.businessName}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Stage: <strong className="text-slate-100 capitalize">{activeStageName}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Goal:{' '}
              <strong className="text-slate-100">
                {FOUNDER_GOAL_LABELS[memory.goal] || 'Launch in 30 Days'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Plan:{' '}
              <strong
                className={
                  isTeamActive
                    ? 'text-purple-300'
                    : isProActive
                    ? 'text-indigo-300'
                    : 'text-slate-200'
                }
              >
                {planLabel}
              </strong>
            </span>
            <button
              type="button"
              onClick={onEditContext}
              className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 font-semibold ml-1 transition-colors whitespace-nowrap"
              title="Edit business context"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Context</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isTeamActive ? (
            <a
              href="mailto:stratiq.support@gmail.com?subject=StratIQ%20Team%20Scale%20Inquiry"
              className="px-3.5 py-2.5 bg-purple-950/40 hover:bg-purple-900/60 text-purple-200 border border-purple-500/40 font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Contact Sales</span>
            </a>
          ) : isProActive ? (
            <button
              type="button"
              onClick={() =>
                onNavigateTab ? onNavigateTab('pricing') : onUpgradePro && onUpgradePro()
              }
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-colors border border-slate-700 flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Manage Subscription</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onUpgradePro}
              className="px-3.5 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/40 font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Upgrade to Founder Pro</span>
            </button>
          )}

          {onOpenBuildBusiness && (
            <button
              type="button"
              onClick={() => onOpenBuildBusiness()}
              id="dashboard-build-business-btn"
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Rocket className="w-4 h-4" />
              <span>Build My Business</span>
            </button>
          )}

          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition-colors border border-slate-700 flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-slate-400" />
            <span>New Analysis</span>
          </button>
        </div>
      </div>

      {/* 4 Core Quantitative Health & Progress Metrics */}
      <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={onOpenReadiness}
          className="text-left p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-indigo-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-400">Business Health</span>
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {businessHealthScore !== null ? (
              <>
                <AnimatedCounter value={businessHealthScore} duration={900} />
                <span className="text-slate-400 text-lg font-medium">/100</span>
              </>
            ) : (
              '—'
            )}
          </div>
          <p className="text-xs text-indigo-400 group-hover:text-indigo-300 mt-1 flex items-center gap-1 font-medium">
            <span>View Breakdown</span>
            <ChevronRight className="w-3 h-3" />
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenReadiness}
          className="text-left p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-emerald-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-400">Startup Readiness</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              <AnimatedCounter value={readinessScore} duration={950} />
              <span className="text-slate-400 text-lg font-medium">/100</span>
            </span>
            <span className="text-xs text-emerald-400 font-medium">
              {readinessScore >= 80 ? 'Ready' : readinessScore >= 60 ? 'In Progress' : 'Early'}
            </span>
          </div>
          <p className="text-xs text-emerald-400 group-hover:text-emerald-300 mt-1 flex items-center gap-1 font-medium">
            <span>12 Dimensions</span>
            <ChevronRight className="w-3 h-3" />
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenLaunch}
          className="text-left p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-purple-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-400">Launch Checklist</span>
            <Rocket className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              <AnimatedCounter value={launchProgress.completed} duration={850} />
              <span className="text-slate-400 text-lg font-medium">/{launchProgress.total}</span>
            </span>
            <span className="text-xs font-mono tabular-nums text-purple-400">
              <AnimatedCounter value={launchProgress.percentage} duration={950} suffix="%" />
            </span>
          </div>
          <p className="text-xs text-purple-400 group-hover:text-purple-300 mt-1 flex items-center gap-1 font-medium">
            <span>Open Launch Plan</span>
            <ChevronRight className="w-3 h-3" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenBuildBusiness && onOpenBuildBusiness()}
          className="text-left p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-amber-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-400">Build Roadmap</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              <AnimatedCounter value={completedStagesCount} duration={850} />
              <span className="text-slate-400 text-lg font-medium">/{totalStages}</span>
            </span>
            <span className="text-xs text-amber-400 font-medium">Stages</span>
          </div>
          <p className="text-xs text-amber-400 group-hover:text-amber-300 mt-1 flex items-center gap-1 font-medium">
            <span>Continue Building</span>
            <ChevronRight className="w-3 h-3" />
          </p>
        </button>
      </div>
    </div>
  );
};
