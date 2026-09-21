import { 
  NextBestActionItem, 
  PriorityActionItem, 
  FounderGoal, 
  BuildMyBusinessRoadmap, 
  StrategyResponse, 
  SavedStrategy, 
  LaunchTask, 
  StartupReadinessResult 
} from '../types';

/**
 * Computes the single most critical "AI Next Best Action"
 * based on all operational signals (stage, goals, incomplete tasks, readiness gaps).
 */
export function calculateNextBestAction(
  goal: FounderGoal,
  roadmap: BuildMyBusinessRoadmap | null,
  readiness: StartupReadinessResult,
  tasks: LaunchTask[] = [],
  activeStrategy: SavedStrategy | null,
  strategyResponse: StrategyResponse | null
): NextBestActionItem {
  const incompleteTasks = tasks.filter(t => t.status !== 'completed');
  const highPriorityTasks = incompleteTasks.filter(t => t.priority === 'high');
  const stages = roadmap?.stages;
  const completedStages = roadmap?.completedStages || [];

  // 1. If no strategy or roadmap exists yet
  if (!roadmap && !activeStrategy && !strategyResponse) {
    return {
      id: 'nba_start_idea',
      title: 'Define Your Core Business Concept',
      whyItMatters: 'Execution starts with clarity. Without articulating the core problem, who has it, and your proposed solution, all subsequent steps risk misdirection.',
      whatToDo: 'Launch the Understand My Idea stage to map your foundational value proposition and target audience.',
      expectedOutcome: 'A crystallized 1-page business brief that primes your entire 12-stage execution roadmap.',
      ctaLabel: 'Start Stage 01: Understand My Idea',
      targetTab: 'build_business',
      targetStageId: 'idea'
    };
  }

  // 2. Weakness in Startup Readiness (Score < 70)
  const urgentReadiness = readiness.categories.find(c => c.score < 60);
  if (urgentReadiness) {
    return {
      id: `nba_readiness_${urgentReadiness.id}`,
      title: `Shore Up ${urgentReadiness.name}`,
      whyItMatters: `Your readiness audit shows ${urgentReadiness.name} is currently a high-risk bottleneck (${urgentReadiness.score}/100) that will impede customer acquisition.`,
      whatToDo: urgentReadiness.explanation,
      expectedOutcome: `Elevate your readiness score and remove execution blindspots before investing capital.`,
      ctaLabel: urgentReadiness.actionLabel,
      targetTab: urgentReadiness.actionTab,
      targetStageId: urgentReadiness.actionStageId
    };
  }

  // 3. Goal-specific routing
  if (goal === 'validate_idea' && (!stages?.validation || stages.validation.status !== 'completed')) {
    return {
      id: 'nba_validate_market',
      title: 'Conduct Customer Validation Interviews',
      whyItMatters: 'Ideas only become businesses when real buyers confirm the problem is acute enough to pay for a solution.',
      whatToDo: 'Run 5 structured customer discovery interviews using the "Mom Test" script in Stage 02.',
      expectedOutcome: 'Empirical verification of willingness-to-pay and elimination of risky assumptions.',
      ctaLabel: 'Execute Market Validation',
      targetTab: 'build_business',
      targetStageId: 'validation'
    };
  }

  if (goal === 'first_customers' && (!stages?.customers || stages.customers.status !== 'completed')) {
    return {
      id: 'nba_first_customers',
      title: 'Deploy Cold Outreach to First 10 Prospects',
      whyItMatters: 'Early traction depends on manual, high-touch founder outreach rather than passive waiting.',
      whatToDo: 'Use the proven cold email and LinkedIn sequences in Stage 11 to initiate 10 targeted buyer conversations.',
      expectedOutcome: 'First qualified feedback calls and your first paying pilot customer.',
      ctaLabel: 'Open First Customers Playbook',
      targetTab: 'build_business',
      targetStageId: 'customers'
    };
  }

  // 4. Pending High Priority Launch Tasks
  if (highPriorityTasks.length > 0) {
    const topTask = highPriorityTasks[0];
    return {
      id: `nba_task_${topTask.id}`,
      title: topTask.title,
      whyItMatters: `This is your highest-priority pending task in the ${topTask.category} category scheduled before launch.`,
      whatToDo: topTask.description || `Complete this foundational milestone to unblock your launch timeline.`,
      expectedOutcome: `Direct progress toward full launch readiness (${tasks.filter(t => t.status === 'completed').length}/${tasks.length} tasks).`,
      ctaLabel: 'Complete In Launch Plan',
      targetTab: 'launch_plan'
    };
  }

  // 5. Next incomplete roadmap stage
  const stageOrder: Array<{ id: any; name: string }> = [
    { id: 'idea', name: 'Understand My Idea' },
    { id: 'validation', name: 'Validate My Market' },
    { id: 'customer', name: 'Define My Customer' },
    { id: 'business_model', name: 'Build My Business Model' },
    { id: 'pricing', name: 'Set My Pricing' },
    { id: 'brand', name: 'Build My Brand' },
    { id: 'website', name: 'Create My Website Plan' },
    { id: 'marketing', name: 'Create My Marketing Plan' },
    { id: 'operations', name: 'Set Up Operations' },
    { id: 'launch', name: 'Launch My Business' },
    { id: 'customers', name: 'Get My First Customers' },
    { id: 'growth', name: 'Grow My Business' }
  ];

  const nextStage = stageOrder.find(s => !completedStages.includes(s.id));
  if (nextStage) {
    return {
      id: `nba_stage_${nextStage.id}`,
      title: `Advance to Stage: ${nextStage.name}`,
      whyItMatters: `Systematic progress through the 12 stages ensures no critical area of your business is built on guesswork.`,
      whatToDo: `Review generated outputs, tailor the data to your venture, and mark stage completion.`,
      expectedOutcome: `Lock in operational assets and advance your founder milestone progress.`,
      ctaLabel: `Work on ${nextStage.name}`,
      targetTab: 'build_business',
      targetStageId: nextStage.id
    };
  }

  // Fallback
  return {
    id: 'nba_ai_co_founder',
    title: 'Review 30-Day Growth Strategy with AI Co-Founder',
    whyItMatters: 'All foundational stages are complete. Shift focus to customer retention and referral flywheels.',
    whatToDo: 'Open a strategy session with your AI Co-Founder to audit channel conversion and CAC efficiency.',
    expectedOutcome: 'Clear clarity on scaling your top-of-funnel acquisition channels.',
    ctaLabel: 'Ask AI Co-Founder',
    targetTab: 'advisor'
  };
}

/**
 * Generates max 3 actionable priorities for Today's Priorities card
 */
export function calculateTodayPriorities(
  goal: FounderGoal,
  roadmap: BuildMyBusinessRoadmap | null,
  readiness: StartupReadinessResult,
  tasks: LaunchTask[] = []
): PriorityActionItem[] {
  const priorities: PriorityActionItem[] = [];
  const incompleteTasks = tasks.filter(t => t.status !== 'completed');
  const highPriorityTasks = incompleteTasks.filter(t => t.priority === 'high');

  // Priority 1: Top pending task or urgent readiness fix
  if (highPriorityTasks.length > 0) {
    priorities.push({
      id: 'prio_1',
      number: 1,
      title: highPriorityTasks[0].title,
      shortExplanation: `Category: ${highPriorityTasks[0].category}. Due: ${highPriorityTasks[0].dueDate || 'Soon'}.`,
      ctaLabel: 'Do This Next',
      targetTab: 'launch_plan'
    });
  } else if (readiness.categories.some(c => c.score < 65)) {
    const weak = readiness.categories.find(c => c.score < 65)!;
    priorities.push({
      id: 'prio_1',
      number: 1,
      title: `Fix ${weak.name} Bottleneck`,
      shortExplanation: `Current readiness is ${weak.score}/100. ${weak.explanation}`,
      ctaLabel: weak.actionLabel,
      targetTab: weak.actionTab,
      targetStageId: weak.actionStageId
    });
  } else {
    priorities.push({
      id: 'prio_1',
      number: 1,
      title: 'Review Core Value Proposition',
      shortExplanation: 'Ensure messaging speaks directly to your ideal customer profile.',
      ctaLabel: 'Do This Next',
      targetTab: 'build_business',
      targetStageId: 'idea'
    });
  }

  // Priority 2: Incomplete Stage or Second Task
  if (highPriorityTasks.length > 1) {
    priorities.push({
      id: 'prio_2',
      number: 2,
      title: highPriorityTasks[1].title,
      shortExplanation: `Category: ${highPriorityTasks[1].category}. Key pre-launch checkpoint.`,
      ctaLabel: 'Do This Next',
      targetTab: 'launch_plan'
    });
  } else if (roadmap && roadmap.completedStages.length < 12) {
    const activeStage = roadmap.activeStageId || 'validation';
    priorities.push({
      id: 'prio_2',
      number: 2,
      title: `Progress Stage: ${activeStage.toUpperCase()}`,
      shortExplanation: 'Complete stage requirements to unlock subsequent tactical playbooks.',
      ctaLabel: 'Do This Next',
      targetTab: 'build_business',
      targetStageId: activeStage
    });
  } else {
    priorities.push({
      id: 'prio_2',
      number: 2,
      title: 'Finalize 3-Tier Pricing Model',
      shortExplanation: 'Ensure high gross margins and clear differentiation between tiers.',
      ctaLabel: 'Do This Next',
      targetTab: 'build_business',
      targetStageId: 'pricing'
    });
  }

  // Priority 3: Customer Discovery / Outreach
  if (incompleteTasks.length > 2) {
    priorities.push({
      id: 'prio_3',
      number: 3,
      title: incompleteTasks[2].title,
      shortExplanation: `Category: ${incompleteTasks[2].category}.`,
      ctaLabel: 'Do This Next',
      targetTab: 'launch_plan'
    });
  } else {
    priorities.push({
      id: 'prio_3',
      number: 3,
      title: 'Draft Cold Outreach Sequences',
      shortExplanation: 'Prepare personalized messaging for your first 10 prospective buyers.',
      ctaLabel: 'Do This Next',
      targetTab: 'build_business',
      targetStageId: 'customers'
    });
  }

  return priorities.slice(0, 3);
}
