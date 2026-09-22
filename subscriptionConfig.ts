import { UserSubscription } from './types';

export type PlanTier = 'free' | 'starter' | 'pro' | 'team' | 'enterprise';

export interface PlanConfig {
  id: PlanTier;
  name: string;
  price: number;
  priceDisplay: string;
  period: string;
  positioning: string;
  monetizationRole: 'Experience' | 'Execution' | 'Collaboration';
  description: string;
  badge?: string;
  contactEmail?: string;
  contactMailto?: string;
  features: string[];
  plannedFeatures?: string[];
  limits: {
    maxAnalysesPerMonth: number;
    maxAdvisorMessagesPerMonth: number;
    maxSavedStrategies: number;
    canDeepDive: boolean;
    canVisualSpark: boolean;
    canMarketPulse: boolean;
    canQuickBrainstorm: boolean;
    canFinancialProjections: boolean;
    canExportPdf: boolean;
    canExportCsv: boolean;
    canCompareStrategies: boolean;
    canTeamCollaboration: boolean;
    canAdvancedBuilders: boolean;
  };
}

const STARTER_CONFIG: PlanConfig = {
  id: 'starter',
  name: 'Starter',
  price: 0,
  priceDisplay: '$0',
  period: '/month',
  positioning: 'Explore StratIQ and validate your idea.',
  monetizationRole: 'Experience',
  description: 'For validating your first business idea with foundational AI tools and startup workspace.',
  features: [
    '3 Business Analyses per month',
    'Basic Strategy Evaluation',
    'Startup Workspace & Onboarding',
    '1 Saved Strategy & Ideas Vault',
    '5 AI Co-Founder questions per month',
    'Basic Market Pulse & Brainstorming',
    'Community & Email Support',
  ],
  limits: {
    maxAnalysesPerMonth: 3,
    maxAdvisorMessagesPerMonth: 5,
    maxSavedStrategies: 1,
    canDeepDive: false,
    canVisualSpark: false,
    canMarketPulse: true,
    canQuickBrainstorm: true,
    canFinancialProjections: false,
    canExportPdf: false,
    canExportCsv: false,
    canCompareStrategies: false,
    canTeamCollaboration: false,
    canAdvancedBuilders: false,
  },
};

const PRO_CONFIG: PlanConfig = {
  id: 'pro',
  name: 'Founder Pro',
  price: 29,
  priceDisplay: '$29',
  period: '/month',
  badge: 'Most Popular',
  positioning: 'Build, launch, and grow with the complete founder toolkit.',
  monetizationRole: 'Execution',
  description: 'Full-stack intelligence and 10-stage execution engine for high-velocity founders.',
  features: [
    'Unlimited AI Strategy Generation',
    'Deep Dive 18-Vector Blueprints',
    '10 Advanced Execution Builders (MVP, PRD, Brand, Sales...)',
    '3-Year Financial Models & CSV Export',
    'Investor PDF & Strategy Data Export',
    'Split-Screen Strategy Comparison',
    'Advanced AI Co-Founder (Persistent Memory)',
    'Visual Spark Multimodal Analysis',
    'Priority 24/7 AI Advisor Support',
  ],
  limits: {
    maxAnalysesPerMonth: Infinity,
    maxAdvisorMessagesPerMonth: Infinity,
    maxSavedStrategies: Infinity,
    canDeepDive: true,
    canVisualSpark: true,
    canMarketPulse: true,
    canQuickBrainstorm: true,
    canFinancialProjections: true,
    canExportPdf: true,
    canExportCsv: true,
    canCompareStrategies: true,
    canTeamCollaboration: false,
    canAdvancedBuilders: true,
  },
};

const TEAM_CONFIG: PlanConfig = {
  id: 'team',
  name: 'Team Scale',
  price: 99,
  priceDisplay: '$99',
  period: '/month',
  badge: 'Collaboration',
  positioning: 'Collaborate with your team or clients and manage business workspaces.',
  monetizationRole: 'Collaboration',
  description: 'Multi-seat collaboration, client reporting, and shared workspaces for growing teams.',
  contactEmail: 'stratiq.support@gmail.com',
  contactMailto: 'mailto:stratiq.support@gmail.com?subject=StratIQ%20Team%20Scale%20Inquiry',
  features: [
    'Everything in Founder Pro',
    'Team Collaboration (Up to 5 seats)',
    'Shared Workspace & Strategy Comments (Coming Soon)',
    'White-Label Strategy PDF Reports (Coming Soon)',
    'Client & Team Reporting Tools (Coming Soon)',
    'Team-Level Access Controls (Coming Soon)',
    'Custom Invoicing & GST Support',
    'Priority Dedicated Founder Support',
  ],
  plannedFeatures: [
    'Shared Workspace & Strategy Comments',
    'White-Label Strategy PDF Reports',
    'Client & Team Reporting Tools',
    'Team-Level Access Controls',
  ],
  limits: {
    maxAnalysesPerMonth: Infinity,
    maxAdvisorMessagesPerMonth: Infinity,
    maxSavedStrategies: Infinity,
    canDeepDive: true,
    canVisualSpark: true,
    canMarketPulse: true,
    canQuickBrainstorm: true,
    canFinancialProjections: true,
    canExportPdf: true,
    canExportCsv: true,
    canCompareStrategies: true,
    canTeamCollaboration: true,
    canAdvancedBuilders: true,
  },
};

export const PLAN_CONFIGS: Record<PlanTier, PlanConfig> = {
  free: { ...STARTER_CONFIG, id: 'free' },
  starter: STARTER_CONFIG,
  pro: PRO_CONFIG,
  team: TEAM_CONFIG,
  enterprise: { ...TEAM_CONFIG, id: 'enterprise' },
};

/**
 * Canonical 3-plan centralized subscription configuration
 */
export const subscriptionPlans = PLAN_CONFIGS;
export const SUBSCRIPTION_PLANS = PLAN_CONFIGS;

export interface ComparisonFeatureRow {
  category: string;
  name: string;
  starter: string | boolean;
  pro: string | boolean;
  team: string | boolean;
  status?: 'live' | 'coming_soon';
}

export const PLAN_COMPARISON_ROWS: ComparisonFeatureRow[] = [
  {
    category: 'AI Strategy & Analysis',
    name: 'AI Strategy Analyses',
    starter: '3 / month',
    pro: 'Unlimited',
    team: 'Unlimited',
    status: 'live',
  },
  {
    category: 'AI Strategy & Analysis',
    name: 'Deep Dive 18-Vector Blueprints',
    starter: false,
    pro: true,
    team: true,
    status: 'live',
  },
  {
    category: 'AI Strategy & Analysis',
    name: 'Visual Spark Multimodal Analysis',
    starter: false,
    pro: true,
    team: true,
    status: 'live',
  },
  {
    category: 'AI Strategy & Analysis',
    name: 'Split-Screen Strategy Comparison',
    starter: false,
    pro: true,
    team: true,
    status: 'live',
  },
  {
    category: 'Execution Builders',
    name: '10-Stage Builder Suite (MVP, PRD, Brand, Sales...)',
    starter: false,
    pro: true,
    team: true,
    status: 'live',
  },
  {
    category: 'Financial & Exports',
    name: '3-Year Financial Projections',
    starter: false,
    pro: true,
    team: true,
    status: 'live',
  },
  {
    category: 'Financial & Exports',
    name: 'PDF & CSV Export',
    starter: false,
    pro: true,
    team: true,
    status: 'live',
  },
  {
    category: 'Co-Founder Advisory',
    name: 'AI Co-Founder Advisor',
    starter: '5 Qs / month',
    pro: 'Priority 24/7',
    team: 'Priority 24/7',
    status: 'live',
  },
  {
    category: 'Team & Collaboration',
    name: 'Team Seats',
    starter: '1 seat',
    pro: '1 seat',
    team: 'Up to 5 seats',
    status: 'live',
  },
  {
    category: 'Team & Collaboration',
    name: 'Shared Workspace & Strategy Comments',
    starter: false,
    pro: false,
    team: 'Coming Soon',
    status: 'coming_soon',
  },
  {
    category: 'Team & Collaboration',
    name: 'White-Label Strategy Reports',
    starter: false,
    pro: false,
    team: 'Coming Soon',
    status: 'coming_soon',
  },
  {
    category: 'Billing & Support',
    name: 'Billing & Invoicing',
    starter: 'Free Forever',
    pro: 'Self-Serve Monthly',
    team: 'Custom Invoicing & GST',
    status: 'live',
  },
  {
    category: 'Billing & Support',
    name: 'Dedicated Founder Support',
    starter: 'Community Support',
    pro: 'Priority 24/7 Support',
    team: 'Dedicated Support',
    status: 'live',
  },
];

export interface FeatureDefinition {
  id: FeatureKey;
  name: string;
  description: string;
  whyUseful: string;
  minimumPlan: 'starter' | 'pro' | 'enterprise';
  limitType: 'boolean' | 'monthly_count' | 'total_count';
  freeLimit?: number;
  proLimit?: number;
  iconName?: string;
}

export type FeatureKey =
  | 'deep_dive'
  | 'visual_spark'
  | 'quick_brainstorm'
  | 'market_pulse'
  | 'financial_projections'
  | 'csv_export'
  | 'pdf_export'
  | 'strategy_comparison'
  | 'ai_advisor'
  | 'team_collaboration'
  | 'team_members'
  | 'shared_workspace'
  | 'shared_comments'
  | 'white_label_reports'
  | 'shared_documents'
  | 'client_reports'
  | 'swot'
  | 'idea_vault'
  | 'mvp_builder'
  | 'prd_generator'
  | 'customer_discovery'
  | 'customer_persona'
  | 'offer_builder'
  | 'brand_builder'
  | 'website_planner'
  | 'marketing_builder'
  | 'sales_builder'
  | 'business_documents'
  | 'bulk_pdf_export';

export const GATED_FEATURES: Record<FeatureKey, FeatureDefinition> = {
  deep_dive: {
    id: 'deep_dive',
    name: 'Deep Dive Strategy Analysis',
    description: 'Comprehensive 18-vector business blueprint covering market dynamics, unit economics, moats, and operational roadmaps.',
    whyUseful: 'Gives you investor-ready depth, identifying hidden risks and structural advantages before spending capital.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  visual_spark: {
    id: 'visual_spark',
    name: 'Visual Spark Multimodal Analysis',
    description: 'AI vision evaluation of product wireframes, UI mockups, pitch decks, and brand identity assets.',
    whyUseful: 'Instantly spots UX bottlenecks, value proposition gaps, and visual hierarchy issues from design screenshots.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  quick_brainstorm: {
    id: 'quick_brainstorm',
    name: 'Quick Brainstorm',
    description: 'Rapid idea evaluation and initial market sizing for testing raw concepts.',
    whyUseful: 'Quickly filter unviable ideas in minutes before dedicating serious research time.',
    minimumPlan: 'starter',
    limitType: 'monthly_count',
    freeLimit: 3,
  },
  market_pulse: {
    id: 'market_pulse',
    name: 'Market Pulse Analysis',
    description: 'Industry trend detection and top competitor landscape overview.',
    whyUseful: 'Understand current market momentum and baseline barriers to entry.',
    minimumPlan: 'starter',
    limitType: 'monthly_count',
    freeLimit: 3,
  },
  financial_projections: {
    id: 'financial_projections',
    name: '3-Year Financial Projections',
    description: 'Dynamic 36-month revenue modeling, gross margin calculators, COGS, and operating expense forecasts.',
    whyUseful: 'Translates product assumptions into real unit economics, cash burn runways, and break-even targets.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  csv_export: {
    id: 'csv_export',
    name: 'CSV Financial & Data Export',
    description: 'Export all financial projections, unit economics tables, and idea collections directly into CSV spreadsheets.',
    whyUseful: 'Seamlessly import clean financial rows into Google Sheets or Excel to share with accountants and investors.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  pdf_export: {
    id: 'pdf_export',
    name: 'Executive PDF Strategy Export',
    description: 'Download publication-grade, branded strategy reports with charts, executive summaries, and timeline roadmaps.',
    whyUseful: 'Ready-to-send PDF pitch reports for angel investors, prospective co-founders, and accelerator applications.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  strategy_comparison: {
    id: 'strategy_comparison',
    name: 'Split-Screen Strategy Comparison',
    description: 'Side-by-side analysis of two venture strategies contrasting market sizing, risk profiles, and revenue engines.',
    whyUseful: 'Decide decisively between competing business models or pivot directions with objective side-by-side metrics.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  ai_advisor: {
    id: 'ai_advisor',
    name: 'AI Co-Founder Advisor',
    description: 'Context-grounded strategy counsel with persistent venture memory across your entire startup lifecycle.',
    whyUseful: 'Act as a 24/7 sounding board with full memory of your target customer, brand voice, and tech stack.',
    minimumPlan: 'starter',
    limitType: 'monthly_count',
    freeLimit: 5,
  },
  team_collaboration: {
    id: 'team_collaboration',
    name: 'Multi-User Team Collaboration',
    description: 'Invite up to 5 co-founders and advisors with shared workspace comments and multi-seat access.',
    whyUseful: 'Keeps leadership, advisors, and core builders aligned on one source of strategic truth.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  team_members: {
    id: 'team_members',
    name: 'Team Members & Seats',
    description: 'Multi-seat access allowing up to 5 team members on a single venture workspace.',
    whyUseful: 'Enables co-founders, advisors, and contractors to access real-time startup blueprints together.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  shared_workspace: {
    id: 'shared_workspace',
    name: 'Shared Workspace',
    description: 'Unified venture workspace for synchronous strategy management and execution tracking.',
    whyUseful: 'Centralizes company knowledge, documents, and execution milestones for team alignment.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  shared_comments: {
    id: 'shared_comments',
    name: 'Strategy Comments & Annotations',
    description: 'Inline feedback, strategy annotations, and async discussion on business models and pitch decks.',
    whyUseful: 'Allows co-founders and advisors to review and refine strategy vectors asynchronously.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  white_label_reports: {
    id: 'white_label_reports',
    name: 'White-Label Strategy Reports',
    description: 'Export customized PDF and data reports with custom branding, agency logos, and clean client presentation.',
    whyUseful: 'Crucial for startup studios, incubators, and consultants presenting strategy deliverables to clients.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  shared_documents: {
    id: 'shared_documents',
    name: 'Shared Documents & Contracts',
    description: 'Team repository for legal templates, NDAs, founder agreements, and board updates.',
    whyUseful: 'Maintains an auditable, shared record of legal and operational paperwork.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  client_reports: {
    id: 'client_reports',
    name: 'Client & Investor Reporting Suite',
    description: 'Structured progress dashboards and exportable summaries for startup investors and clients.',
    whyUseful: 'Streamlines monthly stakeholder updates and client deliverables with minimal effort.',
    minimumPlan: 'enterprise',
    limitType: 'boolean',
  },
  mvp_builder: {
    id: 'mvp_builder',
    name: 'MVP Feature Scope Architect',
    description: 'Core feature prioritization, MoSCoW matrix, user journey mapping, and minimal build scope specification.',
    whyUseful: 'Prevents feature creep and slashes launch timelines by strictly identifying the absolute minimum viable feature set.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  prd_generator: {
    id: 'prd_generator',
    name: 'PRD & Technical Spec Generator',
    description: 'Complete Product Requirement Documents with data models, API endpoints, user stories, and acceptance criteria.',
    whyUseful: 'Hand off production-ready engineering specifications to developers or coding agents with zero ambiguity.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  customer_discovery: {
    id: 'customer_discovery',
    name: 'Customer Discovery & Interview Script Engine',
    description: 'The Mom Test interview framework, structured question guides, and customer interview note synthesizer.',
    whyUseful: 'Extract unbiased customer feedback without leading the witness or validating false positives.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  customer_persona: {
    id: 'customer_persona',
    name: 'Advanced Customer Persona (ICP) Studio',
    description: 'Deep psychographic profiles, purchasing triggers, objections, and Day-in-the-Life journey maps.',
    whyUseful: 'Clarifies high-converting copy and exact advertising targeting angles for your highest-LTV customers.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  offer_builder: {
    id: 'offer_builder',
    name: 'Grand Slam Offer & Pricing Architect',
    description: 'High-converting value equations, tiered packages, risk-reversal guarantees, and scarcity mechanics.',
    whyUseful: 'Construct an offer so compelling customers feel foolish saying no, maximizing front-end conversion rates.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  brand_builder: {
    id: 'brand_builder',
    name: 'Brand Identity & Messaging Studio',
    description: 'Brand voice, core pillars, elevator pitches, positioning statements, and visual mood guidelines.',
    whyUseful: 'Builds immediate credibility and distinct market positioning so your venture never blends into the noise.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  website_planner: {
    id: 'website_planner',
    name: 'Website & Landing Page Planner',
    description: 'Section-by-section wireframe copy, conversion flow architecture, and CTA hierarchy.',
    whyUseful: 'Delivers high-converting landing page blueprints optimized to capture leads and convert visitors.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  marketing_builder: {
    id: 'marketing_builder',
    name: 'Growth & Multi-Channel Marketing Engine',
    description: 'Customer acquisition channel ranking (Bullseye framework), launch campaigns, and organic growth flywheels.',
    whyUseful: 'Focuses limited launch energy on the single highest-probability acquisition channel first.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  sales_builder: {
    id: 'sales_builder',
    name: 'Sales Pipeline & Outreach CRM Builder',
    description: 'Outbound cold outreach templates, objection handling battlecards, and pipeline milestone tracking.',
    whyUseful: 'Equips founders to close their first 10 paying customers with structured, proven sales playbooks.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  business_documents: {
    id: 'business_documents',
    name: 'Legal Documents & Contract Templates',
    description: 'Founder vesting agreements, non-disclosure agreements (NDAs), advisor terms, and contractor templates.',
    whyUseful: 'Safeguard your equity, intellectual property, and contractor relationships from day one.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  bulk_pdf_export: {
    id: 'bulk_pdf_export',
    name: 'Bulk ZIP Portfolio Export',
    description: 'Batch export all saved strategies, blueprints, and execution documents in an organized ZIP bundle.',
    whyUseful: 'Back up your entire venture portfolio offline and generate investor data rooms instantly.',
    minimumPlan: 'pro',
    limitType: 'boolean',
  },
  swot: {
    id: 'swot',
    name: 'SWOT Vector Matrix',
    description: 'Strengths, weaknesses, opportunities, and threats quadrant breakdown.',
    whyUseful: 'Provides a fast 360-degree sanity check of external risks and internal core competencies.',
    minimumPlan: 'starter',
    limitType: 'boolean',
  },
  idea_vault: {
    id: 'idea_vault',
    name: 'Business Ideas Vault',
    description: 'Centralized repository to capture, tag, filter, and organize raw startup concepts.',
    whyUseful: 'Keep all potential ventures organized in one place with instant one-click analysis capabilities.',
    minimumPlan: 'starter',
    limitType: 'boolean',
  },
};

export interface UserUsage {
  periodMonth: string; // "YYYY-MM"
  analysesCount: number;
  advisorMessagesCount: number;
  lastUpdated?: number;
}

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
  limitReached?: boolean;
  currentUsage?: number;
  maxLimit?: number;
  requiredPlan?: 'pro' | 'enterprise';
  featureTitle?: string;
}

/**
 * Returns true ONLY when the user's subscription plan is 'pro' and status is 'active'.
 * In accordance with prompt requirements, Team Scale is not auto-granted unless active.
 */
export function isFounderProActive(subscription?: UserSubscription | null): boolean {
  if (!subscription) return false;
  return subscription.plan === 'pro' && subscription.status === 'active';
}

/**
 * Returns true if the user has an active Team Scale enterprise plan.
 */
export function isTeamScaleActive(subscription?: UserSubscription | null): boolean {
  if (!subscription) return false;
  return (subscription.plan === 'enterprise' || subscription.plan === 'team') && subscription.status === 'active';
}

/**
 * Resolves the effective plan tier based on real active status.
 */
export function getEffectivePlan(subscription?: UserSubscription | null): PlanTier {
  if (isTeamScaleActive(subscription)) return 'enterprise';
  if (isFounderProActive(subscription)) return 'pro';
  return 'starter';
}

/**
 * Centralized Entitlement Check
 * Validates feature access and enforces Starter limits.
 */
export function canUseFeature(
  feature: FeatureKey,
  subscription?: UserSubscription | null,
  usage?: UserUsage | null
): EntitlementCheckResult {
  const effectiveTier = getEffectivePlan(subscription);
  const planConfig = PLAN_CONFIGS[effectiveTier];
  const isPaid = effectiveTier === 'pro' || effectiveTier === 'enterprise';

  switch (feature) {
    case 'deep_dive': {
      if (!isPaid) {
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: 'Deep Dive Strategies',
          reason: 'Deep Dive Strategies are available with Founder Pro. Unlock 18 in-depth sections, financial models, and full roadmaps.',
        };
      }
      return { allowed: true };
    }

    case 'visual_spark': {
      if (!isPaid) {
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: 'Visual Spark Analysis',
          reason: 'Visual Spark Analysis is available with Founder Pro. Upload wireframes, logos, and UI designs for multimodal analysis.',
        };
      }
      return { allowed: true };
    }

    case 'financial_projections': {
      if (!isPaid) {
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: 'Financial Projections (3 Years)',
          reason: 'Financial Projections (3 Years) are available with Founder Pro. Access annual revenue forecasts, cost modeling, and gross margin analysis.',
        };
      }
      return { allowed: true };
    }

    case 'pdf_export': {
      if (!isPaid) {
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: 'Export to PDF',
          reason: 'Export to PDF is available with Founder Pro. Download presentation-grade strategy documents.',
        };
      }
      return { allowed: true };
    }

    case 'csv_export': {
      if (!isPaid) {
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: 'Export to CSV',
          reason: 'Export to CSV is available with Founder Pro. Export your 3-year financial models and idea collection directly to spreadsheets.',
        };
      }
      return { allowed: true };
    }

    case 'strategy_comparison': {
      if (!isPaid) {
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: 'Strategy Comparison',
          reason: 'Strategy comparison is available with Founder Pro. Compare ventures side-by-side in split-screen.',
        };
      }
      return { allowed: true };
    }

    case 'team_collaboration':
    case 'team_members':
    case 'shared_workspace':
    case 'shared_comments':
    case 'white_label_reports':
    case 'shared_documents':
    case 'client_reports': {
      if (effectiveTier !== 'enterprise' && effectiveTier !== 'team') {
        const meta = GATED_FEATURES[feature];
        return {
          allowed: false,
          requiredPlan: 'enterprise',
          featureTitle: meta?.name || 'Team Scale Feature',
          reason: `${meta?.name || 'This collaboration feature'} requires the Team Scale plan ($99/mo). Contact sales at stratiq.support@gmail.com for team workspace access.`,
        };
      }
      return { allowed: true };
    }

    case 'mvp_builder':
    case 'prd_generator':
    case 'customer_discovery':
    case 'customer_persona':
    case 'offer_builder':
    case 'brand_builder':
    case 'website_planner':
    case 'marketing_builder':
    case 'sales_builder':
    case 'business_documents':
    case 'bulk_pdf_export': {
      if (!isPaid) {
        const meta = GATED_FEATURES[feature];
        return {
          allowed: false,
          requiredPlan: 'pro',
          featureTitle: meta?.name || 'Founder Pro Builder',
          reason: meta?.whyUseful || `${meta?.name || 'This tool'} is available with Founder Pro. Upgrade to accelerate your venture build.`,
        };
      }
      return { allowed: true };
    }

    case 'quick_brainstorm':
    case 'market_pulse': {
      const analysesUsed = usage?.analysesCount || 0;
      const maxAnalyses = planConfig.limits.maxAnalysesPerMonth;

      if (!isPaid && analysesUsed >= maxAnalyses) {
        return {
          allowed: false,
          limitReached: true,
          currentUsage: analysesUsed,
          maxLimit: maxAnalyses,
          requiredPlan: 'pro',
          featureTitle: 'Monthly Analysis Limit',
          reason: 'Your Starter plan limit has been reached (3 Quick Brainstorms used this month). Upgrade to Founder Pro for unlimited analyses.',
        };
      }

      return {
        allowed: true,
        currentUsage: analysesUsed,
        maxLimit: maxAnalyses,
      };
    }

    case 'ai_advisor': {
      const messagesUsed = usage?.advisorMessagesCount || 0;
      const maxMessages = planConfig.limits.maxAdvisorMessagesPerMonth;

      if (!isPaid && messagesUsed >= maxMessages) {
        return {
          allowed: false,
          limitReached: true,
          currentUsage: messagesUsed,
          maxLimit: maxMessages,
          requiredPlan: 'pro',
          featureTitle: 'AI Advisor Message Limit',
          reason: 'You have reached your 5 free AI Advisor questions for this month. Upgrade to Founder Pro for Priority 24/7 AI Advisor Support.',
        };
      }

      return {
        allowed: true,
        currentUsage: messagesUsed,
        maxLimit: maxMessages,
      };
    }

    case 'swot':
    case 'idea_vault':
    default:
      return { allowed: true };
  }
}
