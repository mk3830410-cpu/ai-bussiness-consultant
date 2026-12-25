import React, { useState, useMemo } from 'react';
import { Rocket, Lightbulb, ArrowRight } from 'lucide-react';
import {
  SavedStrategy,
  UserSubscription,
  BuildMyBusinessRoadmap,
  BuildStageId,
  LaunchTask,
  FounderDecision,
  BusinessMemory,
} from '../types';
import { UserUsage, isFounderProActive, isTeamScaleActive } from '../subscriptionConfig';
import {
  calculateStartupReadiness,
  calculateBusinessHealthBreakdown,
} from '../services/readinessService';
import {
  calculateNextBestAction,
  calculateTodayPriorities,
} from '../services/nextBestActionService';
import { calculateLaunchProgress } from '../services/launchTaskService';
import { aggregateBusinessMemory } from '../services/businessMemoryService';
import { LaunchChecklistModal } from './LaunchChecklistModal';
import { StartupReadinessModal } from './StartupReadinessModal';
import { BusinessMemoryModal } from './BusinessMemoryModal';
import { DecisionLogModal } from './DecisionLogModal';
import { DashboardHeaderMetrics } from './dashboard/DashboardHeaderMetrics';
import { DashboardActionGrid } from './dashboard/DashboardActionGrid';
import { DashboardExecutionSuite } from './dashboard/DashboardExecutionSuite';
import { DashboardContextPanels } from './dashboard/DashboardContextPanels';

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
  recentStrategies,
  subscription,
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
  userId = 'anonymous',
}) => {
  const [showLaunchModal, setShowLaunchModal] = useState(false);
  const [showReadinessModal, setShowReadinessModal] = useState(false);
  const [showMemoryModal, setShowMemoryModal] = useState(false);
  const [showDecisionModal, setShowDecisionModal] = useState(false);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const isProActive = isFounderProActive(subscription);
  const isTeamActive = isTeamScaleActive(subscription);
  const latestStrategy = recentStrategies[0] || null;

  const memory: BusinessMemory = useMemo(
    () =>
      businessMemory ||
      aggregateBusinessMemory(
        userId,
        latestStrategy,
        latestStrategy?.result || null,
        roadmap,
        launchTasks,
        decisions
      ),
    [businessMemory, userId, latestStrategy, roadmap, launchTasks, decisions]
  );

  const readiness = useMemo(
    () =>
      calculateStartupReadiness(
        latestStrategy?.result || null,
        latestStrategy,
        roadmap,
        launchTasks
      ),
    [latestStrategy, roadmap, launchTasks]
  );

  const businessHealth = useMemo(
    () =>
      calculateBusinessHealthBreakdown(latestStrategy?.result || null, latestStrategy, roadmap),
    [latestStrategy, roadmap]
  );

  const nextBestAction = useMemo(
    () =>
      calculateNextBestAction(
        memory.goal,
        roadmap,
        readiness,
        launchTasks,
        latestStrategy,
        latestStrategy?.result || null
      ),
    [memory.goal, roadmap, readiness, launchTasks, latestStrategy]
  );

  const todayPriorities = useMemo(
    () => calculateTodayPriorities(memory.goal, roadmap, readiness, launchTasks),
    [memory.goal, roadmap, readiness, launchTasks]
  );

  const launchProgress = useMemo(() => calculateLaunchProgress(launchTasks), [launchTasks]);

  const totalStages = 12;
  const completedStagesCount = roadmap?.completedStages?.length || (recentStrategies.length > 0 ? 1 : 0);
  const roadmapProgressPct = Math.min(100, Math.round((completedStagesCount / totalStages) * 100));
  const activeStageName = roadmap?.activeStageId || 'validation';

  const isBrandNewUser =
    recentStrategies.length === 0 &&
    (!roadmap || roadmap.completedStages.length === 0) &&
    launchTasks.length === 0;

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
      <DashboardHeaderMetrics
        greeting={greeting}
        userName={userName}
        memory={memory}
        activeStageName={activeStageName}
        isTeamActive={isTeamActive}
        isProActive={isProActive}
        businessHealthScore={businessHealth.overallScore}
        readinessScore={readiness.overallScore}
        launchProgress={launchProgress}
        completedStagesCount={completedStagesCount}
        totalStages={totalStages}
        onEditContext={() => setShowMemoryModal(true)}
        onOpenReadiness={() => setShowReadinessModal(true)}
        onOpenLaunch={() => setShowLaunchModal(true)}
        onOpenBuildBusiness={onOpenBuildBusiness}
        onStartNewAnalysis={onStartNewAnalysis}
        onUpgradePro={onUpgradePro}
        onNavigateTab={onNavigateTab}
      />

      {isBrandNewUser ? (
        <div className="p-6 md:p-8 rounded-3xl bg-slate-900 border-2 border-dashed border-indigo-500/40 text-center max-w-3xl mx-auto shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
            <Rocket className="w-7 h-7" />
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white">Welcome, Founder</h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto mt-2 leading-relaxed">
            Tell StratIQ what you're building to generate a tailored live strategy and step-by-step
            roadmap from validation to paying customers.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {onOpenBuildBusiness && (
              <button
                type="button"
                onClick={() => onOpenBuildBusiness()}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-colors flex items-center gap-2"
              >
                <Rocket className="w-4 h-4" />
                <span>Build My Business (12 Stages)</span>
              </button>
            )}
            <button
              type="button"
              onClick={onStartNewAnalysis}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm transition-colors border border-slate-700 flex items-center gap-2"
            >
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>Analyze My Idea</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 md:p-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">Continue Where You Left Off</p>
              <p className="text-sm font-bold text-white">
                Stage: <span className="text-indigo-400 capitalize">{activeStageName}</span>{' '}
                <span className="font-mono tabular-nums text-slate-400 font-normal">
                  ({roadmapProgressPct}% completed)
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleActionDispatch('build_business', activeStageName as BuildStageId)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 shrink-0 self-start sm:self-auto whitespace-nowrap"
          >
            <span>Continue Building</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <DashboardActionGrid
        nextBestAction={nextBestAction}
        todayPriorities={todayPriorities}
        businessHealthCategories={businessHealth.categories}
        onActionDispatch={handleActionDispatch}
        onOpenLaunchModal={() => setShowLaunchModal(true)}
        onOpenReadinessModal={() => setShowReadinessModal(true)}
      />

      <DashboardExecutionSuite
        launchTasks={launchTasks}
        launchProgress={launchProgress}
        roadmap={roadmap}
        completedStagesCount={completedStagesCount}
        roadmapProgressPct={roadmapProgressPct}
        onToggleLaunchTask={onToggleLaunchTask}
        onOpenLaunchModal={() => setShowLaunchModal(true)}
        onOpenBuildBusiness={onOpenBuildBusiness}
        onNavigateTab={onNavigateTab}
      />

      <DashboardContextPanels
        memory={memory}
        decisions={decisions}
        recentStrategies={recentStrategies}
        onEditContext={() => setShowMemoryModal(true)}
        onOpenDecisions={() => setShowDecisionModal(true)}
        onOpenStrategy={onOpenStrategy}
        onViewAllStrategies={onViewAllStrategies}
        onStartNewAnalysis={onStartNewAnalysis}
        onOpenAdvisor={onOpenAdvisor}
      />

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
