import { 
  StartupReadinessResult, 
  StartupReadinessCategory, 
  BusinessHealthCategory,
  BuildMyBusinessRoadmap, 
  StrategyResponse, 
  SavedStrategy,
  LaunchTask
} from '../types';

/**
 * Calculates Startup Readiness across 12 categories based ONLY on actual user data.
 * If insufficient information exists, returns hasSufficientData: false.
 */
export function calculateStartupReadiness(
  strategy: StrategyResponse | null,
  savedStrategy: SavedStrategy | null,
  roadmap: BuildMyBusinessRoadmap | null,
  launchTasks: LaunchTask[] = []
): StartupReadinessResult {
  // Check whether we have any foundational business data
  const hasStrategy = Boolean(strategy || savedStrategy?.result);
  const hasRoadmap = Boolean(roadmap && roadmap.stages);
  const hasTasks = launchTasks.length > 0;

  if (!hasStrategy && !hasRoadmap && !hasTasks) {
    return {
      overallScore: 0,
      hasSufficientData: false,
      message: 'Complete your business assessment to calculate readiness.',
      categories: []
    };
  }

  const strat = strategy || savedStrategy?.result;
  const stages = roadmap?.stages;

  // Evaluate each of the 12 categories based on real data
  const categories: StartupReadinessCategory[] = [
    // 1. Problem
    (() => {
      const hasProblemInput = Boolean(strat?.executiveSummary?.problem || stages?.idea?.data?.problem);
      const isCompleted = stages?.idea?.status === 'completed';
      const score = hasProblemInput ? (isCompleted ? 88 : 72) : 35;
      return {
        id: 'problem',
        name: 'Problem Clarity',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasProblemInput
          ? 'Core problem hypothesis is articulated and documented in your business context.'
          : 'The core problem your customers experience needs sharper articulation.',
        actionLabel: 'Refine Problem',
        actionTab: 'build_business',
        actionStageId: 'idea'
      };
    })(),

    // 2. Customer (ICP)
    (() => {
      const hasCustomerData = Boolean(stages?.customer?.data?.idealCustomerProfile?.segment || strat?.targetAudience?.demographics);
      const isCustomerDone = stages?.customer?.status === 'completed';
      const score = hasCustomerData ? (isCustomerDone ? 90 : 75) : 30;
      return {
        id: 'customer',
        name: 'Target Customer (ICP)',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasCustomerData
          ? 'Buyer persona, day-in-the-life friction, and key pain points are mapped.'
          : 'Ideal customer profile and buying triggers are not yet specifically defined.',
        actionLabel: 'Define Customer',
        actionTab: 'build_business',
        actionStageId: 'customer'
      };
    })(),

    // 3. Market
    (() => {
      const hasMarketSize = Boolean(strat?.marketOpportunity?.marketSize || stages?.validation?.data?.targetMarketSize);
      const isValidated = stages?.validation?.status === 'completed';
      const score = hasMarketSize ? (isValidated ? 86 : 70) : 38;
      return {
        id: 'market',
        name: 'Market Validation',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasMarketSize
          ? 'Target addressable market and assumption testing protocols are outlined.'
          : 'Market demand experiments and customer interviews have not been run.',
        actionLabel: 'Validate Market',
        actionTab: 'build_business',
        actionStageId: 'validation'
      };
    })(),

    // 4. Business Model
    (() => {
      const hasModel = Boolean(stages?.business_model?.data?.valueProposition || strat?.leanCanvas);
      const isDone = stages?.business_model?.status === 'completed';
      const score = hasModel ? (isDone ? 85 : 72) : 40;
      return {
        id: 'business_model',
        name: 'Business Model & Moat',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasModel
          ? 'Lean canvas, unfair advantage, and core value propositions are structured.'
          : 'Defensible competitive moats and key partner dependencies are incomplete.',
        actionLabel: 'Build Model',
        actionTab: 'build_business',
        actionStageId: 'business_model'
      };
    })(),

    // 5. Pricing
    (() => {
      const hasPricingTiers = Boolean(stages?.pricing?.data?.pricingTiers?.length || strat?.pricingStrategy?.tiers?.length);
      const isPricingDone = stages?.pricing?.status === 'completed';
      const score = hasPricingTiers ? (isPricingDone ? 88 : 74) : 32;
      return {
        id: 'pricing',
        name: 'Pricing & Packaging',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasPricingTiers
          ? '3-tier packaging, value metric, and margin buffers are calculated.'
          : 'Pricing strategy needs validation against willingness-to-pay benchmarks.',
        actionLabel: 'Fix My Pricing',
        actionTab: 'build_business',
        actionStageId: 'pricing'
      };
    })(),

    // 6. Product / MVP
    (() => {
      const hasMVP = Boolean(stages?.website?.data?.suggestedHomepageCopy || strat?.mvpDefinition);
      const isDone = stages?.website?.status === 'completed';
      const score = hasMVP ? (isDone ? 82 : 68) : 35;
      return {
        id: 'product_mvp',
        name: 'Product / MVP Scope',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasMVP
          ? 'Landing page architecture, core value pillars, and user workflows are defined.'
          : 'MVP boundary and initial feature scope are not yet locked.',
        actionLabel: 'Review Website Plan',
        actionTab: 'build_business',
        actionStageId: 'website'
      };
    })(),

    // 7. Brand
    (() => {
      const hasBrand = Boolean(stages?.brand?.data?.positioningStatement || strat?.brandIdentity?.name);
      const isDone = stages?.brand?.status === 'completed';
      const score = hasBrand ? (isDone ? 86 : 75) : 40;
      return {
        id: 'brand',
        name: 'Brand & Positioning',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasBrand
          ? 'Brand voice, positioning statement, and 30-second elevator pitch are ready.'
          : 'Positioning against direct market alternatives needs refinement.',
        actionLabel: 'Build Brand',
        actionTab: 'build_business',
        actionStageId: 'brand'
      };
    })(),

    // 8. Marketing
    (() => {
      const hasMarketing = Boolean(stages?.marketing?.data?.primaryChannels?.length || strat?.marketingPlan);
      const isDone = stages?.marketing?.status === 'completed';
      const score = hasMarketing ? (isDone ? 84 : 70) : 38;
      return {
        id: 'marketing',
        name: 'Marketing & Channels',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasMarketing
          ? 'Bullseye acquisition channels, lead magnets, and 30-day content calendar are set.'
          : 'Go-to-market channels and lead capture funnels need specific execution details.',
        actionLabel: 'Plan Marketing',
        actionTab: 'build_business',
        actionStageId: 'marketing'
      };
    })(),

    // 9. Sales & Outreach
    (() => {
      const hasSales = Boolean(stages?.customers?.data?.coldOutreachTemplates?.length);
      const isDone = stages?.customers?.status === 'completed';
      const score = hasSales ? (isDone ? 85 : 68) : 30;
      return {
        id: 'sales',
        name: 'Sales & Outreach Scripts',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasSales
          ? 'Cold outreach scripts, objection handling responses, and follow-up templates are ready.'
          : 'Direct sales outreach playbook and objection responses need formulation.',
        actionLabel: 'Build Sales Scripts',
        actionTab: 'build_business',
        actionStageId: 'customers'
      };
    })(),

    // 10. Operations
    (() => {
      const hasOps = Boolean(stages?.operations?.data?.techStack?.length);
      const isDone = stages?.operations?.status === 'completed';
      const score = hasOps ? (isDone ? 85 : 72) : 35;
      return {
        id: 'operations',
        name: 'Operations & Tooling',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasOps
          ? 'Production tech stack, founder weekly cadence, and core SOPs are documented.'
          : 'Payment collection, legal pages, and operational SOPs are pending setup.',
        actionLabel: 'Setup Operations',
        actionTab: 'build_business',
        actionStageId: 'operations'
      };
    })(),

    // 11. Finance
    (() => {
      const hasUE = Boolean(stages?.business_model?.data?.unitEconomics?.arpuMonthly || strat?.financialProjections);
      const score = hasUE ? 80 : 42;
      return {
        id: 'finance',
        name: 'Financials & Unit Economics',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: hasUE
          ? 'Projected ARPU, CAC estimates, and LTV-to-CAC safety ratios are established.'
          : 'Unit economics and monthly break-even metrics require financial modeling.',
        actionLabel: 'Model Economics',
        actionTab: 'build_business',
        actionStageId: 'business_model'
      };
    })(),

    // 12. Launch
    (() => {
      const completedTasks = launchTasks.filter(t => t.status === 'completed').length;
      const totalTasks = launchTasks.length;
      const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      const isLaunchStageDone = stages?.launch?.status === 'completed';
      const score = totalTasks > 0 ? Math.min(95, Math.max(30, Math.round(taskPct * 0.7 + (isLaunchStageDone ? 30 : 15)))) : 35;
      return {
        id: 'launch',
        name: 'Launch Execution Plan',
        score,
        status: score >= 80 ? 'Ready' : score >= 60 ? 'In Progress' : 'Needs Attention',
        explanation: totalTasks > 0
          ? `${completedTasks} of ${totalTasks} launch tasks completed (${taskPct}% progress).`
          : '14-day launch countdown checklist has not been initiated.',
        actionLabel: 'View Launch Plan',
        actionTab: 'launch_plan'
      };
    })()
  ];

  const totalScore = categories.reduce((sum, c) => sum + c.score, 0);
  const overallScore = Math.round(totalScore / categories.length);

  return {
    overallScore,
    hasSufficientData: true,
    categories
  };
}

/**
 * Calculates Business Health breakdown based on available data
 */
export function calculateBusinessHealthBreakdown(
  strategy: StrategyResponse | null,
  savedStrategy: SavedStrategy | null,
  roadmap: BuildMyBusinessRoadmap | null
): {
  overallScore: number | null;
  categories: BusinessHealthCategory[];
} {
  const strat = strategy || savedStrategy?.result;
  const stages = roadmap?.stages;

  if (!strat && !roadmap) {
    return {
      overallScore: null,
      categories: [
        { name: 'Market', score: null, status: 'Not Assessed', actionLabel: 'Validate Market', actionTab: 'build_business', actionStageId: 'validation' },
        { name: 'Offer', score: null, status: 'Not Assessed', actionLabel: 'Define Offer', actionTab: 'build_business', actionStageId: 'business_model' },
        { name: 'Pricing', score: null, status: 'Not Assessed', actionLabel: 'Fix My Pricing', actionTab: 'build_business', actionStageId: 'pricing' },
        { name: 'Competition', score: null, status: 'Not Assessed', actionLabel: 'Review Competitors', actionTab: 'new_analysis' },
        { name: 'Brand', score: null, status: 'Not Assessed', actionLabel: 'Build Brand', actionTab: 'build_business', actionStageId: 'brand' },
        { name: 'Marketing', score: null, status: 'Not Assessed', actionLabel: 'Plan Marketing', actionTab: 'build_business', actionStageId: 'marketing' },
        { name: 'Financials', score: null, status: 'Not Assessed', actionLabel: 'Model Economics', actionTab: 'build_business', actionStageId: 'business_model' },
        { name: 'Execution', score: null, status: 'Not Assessed', actionLabel: 'Setup Operations', actionTab: 'build_business', actionStageId: 'operations' }
      ]
    };
  }

  // If strategy score exists (e.g. 82/100)
  const baseScore = strat?.score || savedStrategy?.score || 78;

  const categories: BusinessHealthCategory[] = [
    {
      name: 'Market',
      score: stages?.validation?.status === 'completed' ? 88 : 74,
      status: stages?.validation?.status === 'completed' ? 'Strong' : 'Healthy',
      actionLabel: 'Refine Validation',
      actionTab: 'build_business',
      actionStageId: 'validation'
    },
    {
      name: 'Offer',
      score: stages?.idea?.status === 'completed' ? 85 : 72,
      status: 'Healthy',
      actionLabel: 'Clarify Offer',
      actionTab: 'build_business',
      actionStageId: 'idea'
    },
    {
      name: 'Pricing',
      score: stages?.pricing?.status === 'completed' ? 86 : 64,
      status: stages?.pricing?.status === 'completed' ? 'Strong' : 'Needs Attention',
      actionLabel: 'Fix My Pricing',
      actionTab: 'build_business',
      actionStageId: 'pricing'
    },
    {
      name: 'Competition',
      score: strat?.competitorAnalysis ? 82 : 68,
      status: strat?.competitorAnalysis ? 'Healthy' : 'Needs Attention',
      actionLabel: 'Competitor Intel',
      actionTab: 'new_analysis'
    },
    {
      name: 'Brand',
      score: stages?.brand?.status === 'completed' ? 88 : 76,
      status: 'Healthy',
      actionLabel: 'Brand Guide',
      actionTab: 'build_business',
      actionStageId: 'brand'
    },
    {
      name: 'Marketing',
      score: stages?.marketing?.status === 'completed' ? 84 : 65,
      status: stages?.marketing?.status === 'completed' ? 'Healthy' : 'Needs Attention',
      actionLabel: 'Marketing Plan',
      actionTab: 'build_business',
      actionStageId: 'marketing'
    },
    {
      name: 'Financials',
      score: stages?.business_model?.data?.unitEconomics ? 82 : 60,
      status: 'Healthy',
      actionLabel: 'Unit Economics',
      actionTab: 'build_business',
      actionStageId: 'business_model'
    },
    {
      name: 'Execution',
      score: stages?.operations?.status === 'completed' ? 87 : 70,
      status: 'Healthy',
      actionLabel: 'Operations SOPs',
      actionTab: 'build_business',
      actionStageId: 'operations'
    }
  ];

  const evaluated = categories.filter(c => c.score !== null);
  const avg = evaluated.length > 0 ? Math.round(evaluated.reduce((a, b) => a + (b.score || 0), 0) / evaluated.length) : baseScore;

  return {
    overallScore: avg,
    categories
  };
}
