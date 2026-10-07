import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Lightbulb, 
  TrendingUp, 
  Award, 
  ArrowRight, 
  Bot, 
  Plus, 
  FileText, 
  ChevronRight,
  Compass,
  CheckCircle2, 
  Circle,
  Zap, 
  BarChart3, 
  ShieldCheck, 
  Clock, 
  ExternalLink, 
  HelpCircle, 
  Rocket,
  BrainCircuit,
  GitCommit,
  AlertTriangle,
  Flame,
  Target,
  Edit3,
  Calendar,
  Layers,
  ArrowUpRight,
  FileCode,
  Users,
  DollarSign,
  Palette,
  Globe,
  Megaphone,
  FileCheck
} from 'lucide-react';
import { 
  SavedStrategy, 
  UserSubscription, 
  BuildMyBusinessRoadmap, 
  BuildStageId, 
  LaunchTask, 
  FounderDecision, 
  BusinessMemory,
  FounderGoal
} from '../types';
import { UserUsage, isFounderProActive, isTeamScaleActive } from '../subscriptionConfig';
import { calculateStartupReadiness, calculateBusinessHealthBreakdown } from '../services/readinessService';
import { calculateNextBestAction, calculateTodayPriorities } from '../services/nextBestActionService';
import { calculateLaunchProgress } from '../services/launchTaskService';
import { FOUNDER_GOAL_LABELS, aggregateBusinessMemory } from '../services/businessMemoryService';
import { LaunchChecklistModal } from './LaunchChecklistModal';
import { StartupReadinessModal } from './StartupReadinessModal';
import { BusinessMemoryModal } from './BusinessMemoryModal';
import { DecisionLogModal } from './DecisionLogModal';

interface DashboardOverviewProps {
  stats: {
    ideasAnalyzed: number;
    strategiesGenerated: number;
    marketOpportunities: number;
    averageScore: number;
  };
  recentStrategies: SavedStrategy[];
  subscription?: UserSubscription;
  usage?: UserUsage | null;
  onStartNewAnalysis: () => void;
  onOpenAdvisor: (initialPrompt?: string) => void;
  onOpenStrategy: (strategy: SavedStrategy) => void;
  onViewAllStrategies: () => void;
  onUpgradePro?: () => void;
  onOpenBuildBusiness?: (stageId?: BuildStageId) => void;
  // Phase 1 Founder Command Center props
  roadmap?: BuildMyBusinessRoadmap | null;
  launchTasks?: LaunchTask[];
  onToggleLaunchTask?: (taskId: string) => void;
  onAddLaunchTask?: (task: Omit<LaunchTask, 'id' | 'createdAt'>) => void;
  onDeleteLaunchTask?: (taskId: string) => void;
  decisions?: FounderDecision[];
  onAddDecision?: (decision: Omit<FounderDecision, 'id' | 'createdAt'>) => void;
  onDeleteDecision?: (decisionId: string) => void;
  businessMemory?: BusinessMemory;
  onSaveBusinessMemory?: (memory: BusinessMemory) => void;
  onNavigateTab?: (tab: string, stageId?: BuildStageId) => void;
  onOpenIdeaVault?: () => void;
  userName?: string;
  userId?: string;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  stats,
  recentStrategies,
  subscription,
  usage,
  onStartNewAnalysis,
  onOpenAdvisor,
  onOpenStrategy,
  onViewAllStrategies,
  onUpgradePro,
  onOpenBuildBusiness,
  roadmap = null,
  launchTasks = [],
  onToggleLaunchTask,
  onAddLaunchTask,
  onDeleteLaunchTask,
  decisions = [],
  onAddDecision,
  onDeleteDecision,
  businessMemory,
  onSaveBusinessMemory,
  onNavigateTab,
  onOpenIdeaVault,
  userName = 'Founder',
  userId = 'anonymous'
}) => {
  // Modal states
  const [showLaunchModal, setShowLaunchModal] = useState(false);
  const [showReadinessModal, setShowReadinessModal] = useState(false);
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);

  // Time-aware greeting
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const isProActive = isFounderProActive(subscription);
  const isTeamActive = isTeamScaleActive(subscription);

  const latestStrategy = recentStrategies[0] || null;

  // Aggregate memory
  const memory: BusinessMemory = useMemo(() => {
    return businessMemory || aggregateBusinessMemory(
      userId,
      latestStrategy,
      latestStrategy?.result || null,
      roadmap,
      launchTasks,
      decisions
    );
  }, [businessMemory, userId, latestStrategy, roadmap, launchTasks, decisions]);

  // Compute Startup Readiness
  const readiness = useMemo(() => {
    return calculateStartupReadiness(
      latestStrategy?.result || null,
      latestStrategy,
      roadmap,
      launchTasks
    );
  }, [latestStrategy, roadmap, launchTasks]);

  // Compute Business Health breakdown
  const businessHealth = useMemo(() => {
    return calculateBusinessHealthBreakdown(
      latestStrategy?.result || null,
      latestStrategy,
      roadmap
    );
  }, [latestStrategy, roadmap]);

  // Compute AI Next Best Action
  const nextBestAction = useMemo(() => {
    return calculateNextBestAction(
      memory.goal,
      roadmap,
      readiness,
      launchTasks,
      latestStrategy,
      latestStrategy?.result || null
    );
  }, [memory.goal, roadmap, readiness, launchTasks, latestStrategy]);

  // Compute Today's Priorities (max 3)
  const todayPriorities = useMemo(() => {
    return calculateTodayPriorities(
      memory.goal,
      roadmap,
      readiness,
      launchTasks
    );
  }, [memory.goal, roadmap, readiness, launchTasks]);

  // Compute Launch Progress
  const launchProgress = useMemo(() => {
    return calculateLaunchProgress(launchTasks);
  }, [launchTasks]);

  // Roadmap stage calculations
  const totalStages = 12;
  const completedStagesCount = roadmap?.completedStages?.length || (recentStrategies.length > 0 ? 1 : 0);
  const roadmapProgressPct = Math.min(100, Math.round((completedStagesCount / totalStages) * 100));
  const activeStageName = roadmap?.activeStageId || 'validation';

  const isBrandNewUser = recentStrategies.length === 0 && (!roadmap || roadmap.completedStages.length === 0) && launchTasks.length === 0;

  // Navigation dispatch helper
  const handleActionDispatch = (targetTab?: string, targetStageId?: BuildStageId) => {
    if (targetTab === 'build_business') {
      if (onOpenBuildBusiness) onOpenBuildBusiness(targetStageId);
      else if (onNavigateTab) onNavigateTab('build_business', targetStageId);
    } else if (targetTab === 'launch_plan') {
      setShowLaunchModal(true);
    } else if (targetTab === 'advisor') {
      onOpenAdvisor();
    } else if (targetTab === 'new_analysis') {
      onStartNewAnalysis();
    } else if (targetTab === 'ideas_vault') {
      if (onOpenIdeaVault) onOpenIdeaVault();
      else if (onNavigateTab) onNavigateTab('ideas_vault');
    } else if (targetTab && onNavigateTab) {
      onNavigateTab(targetTab, targetStageId);
    } else if (onOpenBuildBusiness) {
      onOpenBuildBusiness(targetStageId);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn text-slate-100">
      
      {/* Top Welcome & Venture Identity Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/70 rounded-3xl border border-slate-700/70 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Founder Command Center</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{userName}</span> 👋
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="font-semibold text-white flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
                <Target className="w-3.5 h-3.5 text-indigo-400" />
                <span>Venture: {memory.businessName}</span>
              </span>

              <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5 text-slate-300">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                <span>Active Stage: <strong className="text-white capitalize">{activeStageName}</strong></span>
              </span>

              <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5 text-slate-300">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Goal: <strong className="text-white">{FOUNDER_GOAL_LABELS[memory.goal] || 'Launch in 30 Days'}</strong></span>
              </span>

              {/* Plan Status Chip */}
              <div 
                className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${
                  isTeamActive
                    ? 'bg-purple-950/60 border-purple-500/40 text-purple-300'
                    : isProActive
                    ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300'
                }`}
              >
                <ShieldCheck className={`w-3.5 h-3.5 ${isTeamActive ? 'text-purple-400' : isProActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>
                  {isTeamActive ? (
                    <>Plan: <strong className="text-white">Team Scale</strong> <span className="text-[10px] bg-purple-500/30 text-purple-200 font-bold px-1.5 py-0.5 rounded ml-1">Active</span></>
                  ) : isProActive ? (
                    <>Plan: <strong className="text-white">Founder Pro</strong> <span className="text-[10px] bg-indigo-500/30 text-indigo-200 font-bold px-1.5 py-0.5 rounded ml-1">Active</span></>
                  ) : (
                    <>Plan: <strong className="text-white">Starter</strong> <span className="text-[10px] bg-slate-700/80 text-slate-300 font-medium px-1.5 py-0.5 rounded ml-1">Free Plan</span></>
                  )}
                </span>
              </div>

              <button
                onClick={() => setShowMemoryModal(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold ml-1 transition-colors"
                title="Edit business context"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit Context</span>
              </button>
            </div>
          </div>

          {/* Quick Action Buttons on Top Banner */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Plan Action Button */}
            {isTeamActive ? (
              <a
                href="mailto:stratiq.support@gmail.com?subject=StratIQ%20Team%20Scale%20Inquiry"
                className="px-3.5 py-2.5 bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 hover:text-white border border-purple-500/40 font-semibold rounded-xl text-xs transition-all duration-200 flex items-center gap-2"
                title="Contact sales for workspace scaling or team questions"
              >
                <Users className="w-3.5 h-3.5 text-purple-400" />
                <span>Contact Sales</span>
              </a>
            ) : isProActive ? (
              <button
                onClick={() => onNavigateTab ? onNavigateTab('pricing') : (onUpgradePro && onUpgradePro())}
                className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold rounded-xl text-xs transition-all duration-200 border border-slate-700 flex items-center gap-2"
                title="Manage Founder Pro plan and billing"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Manage Subscription</span>
              </button>
            ) : (
              <button
                onClick={onUpgradePro}
                className="px-3.5 py-2.5 bg-gradient-to-r from-amber-500/20 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 text-amber-200 hover:text-white border border-amber-500/40 font-bold rounded-xl text-xs transition-all duration-200 flex items-center gap-2 shadow-sm"
                title="Upgrade to Founder Pro for unlimited strategies and full builders"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Upgrade to Founder Pro</span>
              </button>
            )}

            {onOpenBuildBusiness && (
              <button
                onClick={() => onOpenBuildBusiness()}
                id="dashboard-build-business-btn"
                className="px-5 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 text-white font-bold rounded-xl text-xs transition-all duration-200 shadow-lg hover:shadow-indigo-500/30 flex items-center gap-2 transform hover:scale-105"
              >
                <Rocket className="w-4 h-4 text-amber-300" />
                <span>Build My Business</span>
              </button>
            )}

            <button
              onClick={onStartNewAnalysis}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs transition-all duration-200 border border-slate-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-slate-400" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>

        {/* 4 Core Quantitative Health & Progress Metrics */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* 1. Business Health */}
          <div 
            onClick={() => setShowReadinessModal(true)}
            className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-indigo-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Business Health</span>
              <ShieldCheck className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white">
                {businessHealth.overallScore !== null ? `${businessHealth.overallScore}/100` : 'Not Assessed'}
              </span>
            </div>
            <p className="text-[11px] text-indigo-400 group-hover:text-indigo-300 mt-1 flex items-center gap-1 font-medium">
              <span>View Audit Breakdown</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </div>

          {/* 2. Startup Readiness */}
          <div 
            onClick={() => setShowReadinessModal(true)}
            className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-emerald-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Startup Readiness</span>
              <Award className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white">{readiness.overallScore}/100</span>
              <span className="text-[11px] text-emerald-400 font-semibold">
                {readiness.overallScore >= 80 ? 'Ready' : readiness.overallScore >= 60 ? 'In Progress' : 'Early'}
              </span>
            </div>
            <p className="text-[11px] text-emerald-400 group-hover:text-emerald-300 mt-1 flex items-center gap-1 font-medium">
              <span>12 Dimensions</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </div>

          {/* 3. Launch Progress */}
          <div 
            onClick={() => setShowLaunchModal(true)}
            className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-purple-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Launch Checklist</span>
              <Rocket className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white">{launchProgress.completed}/{launchProgress.total}</span>
              <span className="text-[11px] text-purple-400 font-semibold">({launchProgress.percentage}%)</span>
            </div>
            <p className="text-[11px] text-purple-400 group-hover:text-purple-300 mt-1 flex items-center gap-1 font-medium">
              <span>Open Launch Plan</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </div>

          {/* 4. Build My Business Roadmap */}
          <div 
            onClick={() => onOpenBuildBusiness && onOpenBuildBusiness()}
            className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-amber-500/50 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Build Roadmap</span>
              <TrendingUp className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white">{completedStagesCount}/{totalStages}</span>
              <span className="text-[11px] text-amber-400 font-semibold">Stages Done</span>
            </div>
            <p className="text-[11px] text-amber-400 group-hover:text-amber-300 mt-1 flex items-center gap-1 font-medium">
              <span>Continue Building</span>
              <ChevronRight className="w-3 h-3" />
            </p>
          </div>

        </div>
      </div>

      {/* Brand New User Welcome Card (If 0 analysis and 0 roadmap) */}
      {isBrandNewUser && (
        <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border-2 border-dashed border-indigo-500/40 text-center max-w-3xl mx-auto shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
            <Rocket className="w-7 h-7" />
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">WELCOME, FOUNDER 👋</h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto mt-2 leading-relaxed">
            Your business journey starts here. Tell StratIQ what you're building and we'll help you turn it into a practical, step-by-step roadmap from validation to paying customers.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            {onOpenBuildBusiness && (
              <button
                onClick={() => onOpenBuildBusiness()}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                <span>Build My Business (12 Stages)</span>
              </button>
            )}
            <button
              onClick={onStartNewAnalysis}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm transition-all border border-slate-700 flex items-center gap-2"
            >
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>Analyze My Idea</span>
            </button>
          </div>
        </div>
      )}

      {/* Continue Building Jump Banner (for active founders) */}
      {!isBrandNewUser && (
        <div className="p-4 md:p-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Continue Where You Left Off</p>
              <p className="text-sm font-bold text-white">
                Working on Stage: <span className="text-indigo-400 capitalize">{activeStageName}</span> ({roadmapProgressPct}% Roadmap Completed)
              </p>
            </div>
          </div>

          <button
            onClick={() => handleActionDispatch('build_business', activeStageName as BuildStageId)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shrink-0 self-start sm:self-auto"
          >
            <span>Continue Building</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Dual Section: AI Next Best Action & Today's Priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left (7 Cols): AI Next Best Action */}
        <div className="lg:col-span-7 bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>AI Next Best Action</span>
              </div>
              <span className="text-[11px] text-slate-400">Dynamic Recommendation</span>
            </div>

            <h3 className="text-xl md:text-2xl font-black text-white tracking-tight mb-3">
              {nextBestAction.title}
            </h3>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="font-bold text-slate-300 block mb-0.5">Why this matters:</span>
                <p className="text-slate-400">{nextBestAction.whyItMatters}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="font-bold text-slate-300 block mb-0.5">Recommended next step:</span>
                <p className="text-slate-400">{nextBestAction.whatToDo}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-800/40">
                <span className="font-bold text-indigo-300 block mb-0.5">Expected outcome:</span>
                <p className="text-slate-300">{nextBestAction.expectedOutcome}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-800 flex items-center justify-between gap-4">
            <span className="text-[11px] text-slate-400">Target: {nextBestAction.targetTab}</span>
            <button
              onClick={() => handleActionDispatch(nextBestAction.targetTab, nextBestAction.targetStageId)}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2 group"
            >
              <span>{nextBestAction.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right (5 Cols): Today's Priorities */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Target className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-bold text-white">Today's Priorities</h3>
              </div>
              <span className="text-xs text-slate-400">Top 3 Focus Items</span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Ranked sequentially based on your active stage, incomplete launch tasks, and readiness weaknesses:
            </p>

            <div className="space-y-3">
              {todayPriorities.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-slate-600 transition-all flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {item.number}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.shortExplanation}</p>
                    
                    <button
                      onClick={() => handleActionDispatch(item.targetTab, item.targetStageId)}
                      className="mt-2 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Progress automatically updates priorities</span>
            <button
              onClick={() => setShowLaunchModal(true)}
              className="text-indigo-400 hover:text-indigo-300 font-semibold text-xs"
            >
              View Full List
            </button>
          </div>
        </div>

      </div>

      {/* Business Health Matrix (8 Dimensions) */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white">Business Health Audit</h3>
            </div>
            <p className="text-xs text-slate-400">
              Real-time audit across 8 business dimensions. Weak areas trigger targeted execution tools.
            </p>
          </div>

          <button
            onClick={() => setShowReadinessModal(true)}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors self-start md:self-auto"
          >
            <span>Detailed 12-Dimension Breakdown</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {businessHealth.categories.map((cat, idx) => {
            const isAttention = cat.status === 'Needs Attention';
            const isStrong = cat.status === 'Strong';
            return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isAttention 
                    ? 'bg-rose-950/20 border-rose-800/40 hover:border-rose-700/60' 
                    : isStrong
                    ? 'bg-emerald-950/20 border-emerald-800/40 hover:border-emerald-700/60'
                    : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{cat.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                      isAttention 
                        ? 'bg-rose-950 text-rose-300 border border-rose-800' 
                        : isStrong
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}>
                      {cat.status}
                    </span>
                  </div>

                  <div className="text-xl font-black text-white">
                    {cat.score !== null ? `${cat.score}/100` : '--'}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                  <button
                    onClick={() => handleActionDispatch(cat.actionTab, cat.actionStageId)}
                    className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center justify-between w-full transition-colors"
                  >
                    <span>{cat.actionLabel}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dual Section: Launch Plan Preview & Build My Business Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left (6 Cols): Launch Plan Preview */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Rocket className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Launch Plan Checklist</h3>
                  <p className="text-xs text-slate-400">{launchProgress.completed} of {launchProgress.total} Tasks Completed ({launchProgress.percentage}%)</p>
                </div>
              </div>

              <button
                onClick={() => setShowLaunchModal(true)}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>Full Checklist</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Launch Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 mb-4 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${launchProgress.percentage}%` }}
              />
            </div>

            {/* Next 3 Upcoming Tasks with Quick Checkbox */}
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
                        onClick={() => onToggleLaunchTask && onToggleLaunchTask(task.id)}
                        className="text-slate-400 hover:text-indigo-400 transition-colors focus:outline-none"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <span className={`text-xs font-medium block truncate ${isDone ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                          {task.title}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {task.category} • {task.priority.toUpperCase()} priority
                        </span>
                      </div>
                    </div>

                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase shrink-0 ${
                      task.priority === 'high' ? 'bg-rose-950/60 text-rose-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Organized across 7 categories</span>
            <button
              onClick={() => setShowLaunchModal(true)}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-colors"
            >
              Open Launch Plan
            </button>
          </div>
        </div>

        {/* Right (6 Cols): Build My Business 12 Stages Progress */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">12-Stage Execution Roadmap</h3>
                  <p className="text-xs text-slate-400">{completedStagesCount} of 12 Stages Completed</p>
                </div>
              </div>

              {onOpenBuildBusiness && (
                <button
                  onClick={() => onOpenBuildBusiness()}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  <span>View All 12</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Stages Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 mb-4 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${roadmapProgressPct}%` }}
              />
            </div>

            {/* Mini Stage Grid Preview */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { name: '01. Understand Idea', id: 'idea', done: roadmap?.completedStages?.includes('idea') },
                { name: '02. Market Validation', id: 'validation', done: roadmap?.completedStages?.includes('validation') },
                { name: '03. Target Customer', id: 'customer', done: roadmap?.completedStages?.includes('customer') },
                { name: '04. Business Model', id: 'business_model', done: roadmap?.completedStages?.includes('business_model') },
                { name: '05. Set My Pricing', id: 'pricing', done: roadmap?.completedStages?.includes('pricing') },
                { name: '06. Build My Brand', id: 'brand', done: roadmap?.completedStages?.includes('brand') },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => onOpenBuildBusiness && onOpenBuildBusiness(st.id as BuildStageId)}
                  className={`p-2 rounded-xl text-left border flex items-center justify-between transition-colors ${
                    st.done 
                      ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300' 
                      : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="truncate">{st.name}</span>
                  {st.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Tailored outputs in each stage</span>
            {onOpenBuildBusiness && (
              <button
                onClick={() => onOpenBuildBusiness()}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors"
              >
                Continue Building
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Product & Go-To-Market Execution Suite (Phase 2) */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-white">Product & Go-To-Market Suite</h3>
            </div>
            <p className="text-xs text-slate-400">
              Complete builder tools informed by your business context. Scope your MVP, validate customers, and launch.
            </p>
          </div>
          <span className="text-xs text-indigo-400 font-semibold hidden sm:inline-block">10 Dedicated Founder Modules</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Card 1: MVP Builder */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('mvp')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-indigo-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <Layers className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">MVP Builder</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Scope the smallest testable product version & feature matrix.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-indigo-400">
              <span>Open Builder</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 2: PRD Generator */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('prd')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-blue-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <FileCode className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">PRD Generator</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Executive specs, user stories, acceptance criteria, & architecture.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-blue-400">
              <span>Generate PRD</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 3: Customer Discovery */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('discovery')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-emerald-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <Users className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">Customer Discovery</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Interview tracker, hypothesis validation, & non-leading questions.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-emerald-400">
              <span>Track Interviews</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 4: Customer Persona (ICP) */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('persona')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-amber-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <Target className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">Customer Persona (ICP)</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Ideal customer profile, urgent pain points, & buying triggers.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-amber-400">
              <span>View ICP</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 5: Offer Builder */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('offer')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-violet-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <DollarSign className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-violet-300 transition-colors">Offer Builder</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Value proposition, pricing tiers, deliverables, & bonuses.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-violet-400">
              <span>Build Offer</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 6: Brand Builder */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('brand')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-pink-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <Palette className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-pink-300 transition-colors">Brand Builder</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Tone of voice, visual color tokens, typography, & taglines.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-pink-400">
              <span>Brand Identity</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 7: Website Planner */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('website')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-teal-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <Globe className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-teal-300 transition-colors">Website Planner</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Conversion-focused homepage wireframe, section copy, & SEO meta.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-teal-400">
              <span>Plan Website</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 8: Marketing Builder */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('marketing')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-rose-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <Megaphone className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-rose-300 transition-colors">Marketing Engine</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                30-Day launch calendar, distribution playbooks, & viral copy.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-rose-400">
              <span>30-Day Launch</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 9: Sales Builder */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('sales')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-emerald-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">Sales CRM & Scripts</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Pipeline tracker, discovery scripts, objection battlecards, & proposals.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-emerald-400">
              <span>Sales Pipeline</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 10: Legal Documents */}
          <div 
            onClick={() => onNavigateTab && onNavigateTab('documents')}
            className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-cyan-500/50 hover:bg-slate-800/70 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                <FileCheck className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">Legal & Business Docs</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                Standard startup agreements: NDA, Contractor, Privacy, Terms, & Invoices.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-bold text-cyan-400">
              <span>View Documents</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* Dual Section: Business Memory & Decision Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left (6 Cols): Business Context & Memory */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Your Business Context</h3>
                  <p className="text-xs text-slate-400">Persisted memory informing AI recommendations</p>
                </div>
              </div>

              <button
                onClick={() => setShowMemoryModal(true)}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Context</span>
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <span className="text-slate-400 block mb-0.5 font-semibold">Core Business Concept:</span>
                <p className="text-slate-200 leading-relaxed line-clamp-2">{memory.businessIdea}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                  <span className="text-slate-400 block mb-0.5 font-semibold">Target Customer:</span>
                  <p className="text-slate-200 truncate">{memory.targetCustomer}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                  <span className="text-slate-400 block mb-0.5 font-semibold">Market Segment:</span>
                  <p className="text-slate-200 truncate">{memory.market}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/40">
                <span className="text-indigo-300 block mb-0.5 font-semibold">Immediate Top Priority:</span>
                <p className="text-slate-200 truncate">{memory.currentTopPriority}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Shared across all StratIQ modules</span>
            <button
              onClick={() => setShowMemoryModal(true)}
              className="text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Update Context
            </button>
          </div>
        </div>

        {/* Right (6 Cols): Founder Decision Log */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <GitCommit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Founder Decisions</h3>
                  <p className="text-xs text-slate-400">{decisions.length} strategic decisions recorded</p>
                </div>
              </div>

              <button
                onClick={() => setShowDecisionModal(true)}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Decision</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {decisions.slice(0, 2).map((dec) => (
                <div
                  key={dec.id}
                  className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-white truncate">{dec.decision}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold border border-indigo-800 shrink-0">
                      {dec.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{dec.reason}</p>
                </div>
              ))}

              {decisions.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No decisions logged yet. Keep track of your key pivots and pricing choices.
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Auditable record of strategic bets</span>
            <button
              onClick={() => setShowDecisionModal(true)}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-colors"
            >
              View Decision Log
            </button>
          </div>
        </div>

      </div>

      {/* Dual Section: Recent Strategies & AI Co-Founder Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left (7 Cols): Recent Strategies */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Recent Strategies</h3>
              </div>
              <button
                onClick={onViewAllStrategies}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
              >
                <span>View All ({recentStrategies.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recentStrategies.slice(0, 3).map((strat) => (
                <div
                  key={strat.id}
                  onClick={() => onOpenStrategy(strat)}
                  className="p-3.5 bg-slate-800/40 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/40 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm shrink-0">
                      {strat.businessName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-xs group-hover:text-indigo-400 transition-colors truncate">
                        {strat.businessName}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        {strat.industry} • {new Date(strat.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold text-emerald-400">{strat.score || 82}/100</span>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                  </div>
                </div>
              ))}

              {recentStrategies.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No saved business strategies yet. Start your first analysis above!
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Exportable to Pitch Deck, PDF, and CSV</span>
            <button
              onClick={onStartNewAnalysis}
              className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>

        {/* Right (5 Cols): AI Co-Founder Chat Box */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Bot className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white">AI Co-Founder</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              "What should we work on next?" Your AI Co-Founder knows your current stage, active goals, and immediate bottlenecks.
            </p>

            <div className="space-y-2 mb-4">
              {[
                "How do I acquire my first 100 paying customers?",
                "Review my 3-tier pricing model and margin buffer",
                "What is my biggest launch risk right now?"
              ].map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => onOpenAdvisor(prompt)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:text-white transition-colors flex items-center justify-between gap-2"
                >
                  <span className="truncate">{prompt}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => onOpenAdvisor()}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Ask AI Co-Founder</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Modals */}
      <LaunchChecklistModal
        isOpen={showLaunchModal}
        onClose={() => setShowLaunchModal(false)}
        tasks={launchTasks}
        onToggleTask={(id) => onToggleLaunchTask && onToggleLaunchTask(id)}
        onAddTask={(t) => onAddLaunchTask && onAddLaunchTask(t)}
        onDeleteTask={(id) => onDeleteLaunchTask && onDeleteLaunchTask(id)}
        userId={userId}
      />

      <StartupReadinessModal
        isOpen={showReadinessModal}
        onClose={() => setShowReadinessModal(false)}
        readiness={readiness}
        onNavigateAction={(tab, stageId) => handleActionDispatch(tab, stageId)}
      />

      <BusinessMemoryModal
        isOpen={showMemoryModal}
        onClose={() => setShowMemoryModal(false)}
        memory={memory}
        onSave={(updated) => onSaveBusinessMemory && onSaveBusinessMemory(updated)}
      />

      <DecisionLogModal
        isOpen={showDecisionModal}
        onClose={() => setShowDecisionModal(false)}
        decisions={decisions}
        onAddDecision={(d) => onAddDecision && onAddDecision(d)}
        onDeleteDecision={(id) => onDeleteDecision && onDeleteDecision(id)}
        userId={userId}
      />

    </div>
  );
};

export default DashboardOverview;
