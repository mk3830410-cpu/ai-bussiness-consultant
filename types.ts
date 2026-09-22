
export type AnalysisMode = 'deep' | 'market' | 'quick' | 'visual';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  metadata?: {
    creationTime?: string;
    lastSignInTime?: string;
  };
  providerData?: Array<{
    providerId: string;
    uid?: string;
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
  }>;
}

export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'team' | 'enterprise' | null;

export interface UserProfileData {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  provider: string;
  subscriptionPlan: 'free' | 'starter' | 'pro' | 'team' | 'enterprise';
  role: string;
  tier?: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
}

export interface UserSubscription {
  plan: 'free' | 'starter' | 'pro' | 'team' | 'enterprise';
  status: 'active' | 'pending' | 'halted' | 'cancelled' | 'completed' | 'inactive';
  razorpaySubscriptionId?: string;
  razorpayPlanId?: string;
  razorpayPaymentId?: string;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  updatedAt?: string | number | null;
}

export interface TeamMember {
  id: string;
  email: string;
  role: 'editor' | 'viewer';
  status: 'pending' | 'active';
}

export interface Comment {
  id: string;
  sectionId: string;
  author: string;
  text: string;
  timestamp: Date;
}

export interface PricingModel {
  name: string;
  description: string;
  pros: string[];
  cons:string[];
  targetCustomer: string;
  keyFeatures: string[];
}

export interface MonetizationStrategy {
    name: string;
    description: string;
    revenueStreams: string[];
    justification: string;
}

// Deep Dive Response
export interface SWOT {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
}
export interface Competitor {
    name: string;
    analysis: string;
    positioning: string;
}
export interface FinancialProjection {
    year: number;
    revenue: string;
    costs: string;
    assumptions: string;
}
export interface PitchDeckSlide {
    title: string;
    content: string[];
    speakerNotes: string;
}
export interface BrandIdentity {
    companyNameSuggestions: string[];
    sloganSuggestions: string[];
    logoConcept: string;
    colorPalette: { name: string; hex: string; description: string; }[];
    typography: { primaryFont: string; secondaryFont: string; justification: string; };
    brandVoice: { tone: string; style: string; keyMessaging: string[]; };
}
export interface CustomerPersona {
  id?: string;
  userId?: string;
  businessName?: string;
  name?: string;
  demographics?: string;
  segment?: string;
  problems?: string[];
  goals: string[];
  painPoints?: string[];
  buyingMotivation?: string[];
  objections?: string[];
  triggers?: string[];
  decisionFactors?: string[];
  whereTheySearch?: string[];
  preferredChannels?: string[];
  updatedAt?: number;
}
export interface LegalInsight {
    title: string;
    content: string;
}

export interface CustomerJourneyStage {
    stageName: string;
    description: string;
    touchpoints: string[];
    strategies: string[];
}

export interface BusinessScoreBreakdown {
  overallScore: number;
  marketPotential: number;
  competitionScore: number;
  feasibility: number;
  revenuePotential: number;
  growthPotential: number;
  justification: string;
}

export interface TargetAudienceDetails {
  idealCustomer: string;
  customerPainPoints: string[];
  customerNeeds: string[];
  buyingBehavior: string;
}

export interface RiskChallenge {
  risk: string;
  impact: 'Low' | 'Medium' | 'High';
  mitigation: string;
}

export interface ActionPlan {
  day30: string[];
  day60: string[];
  day90: string[];
}

export interface StrategyResponse {
  // Enhanced Executive & Strategic Fields
  executiveSummary?: string;
  businessOpportunityScore?: BusinessScoreBreakdown;
  targetAudienceDetails?: TargetAudienceDetails;
  uniqueValueProposition?: string;
  businessModelOverview?: string;
  revenueStreamsOverview?: string[];
  pricingStrategyOverview?: string;
  goToMarketStrategy?: string;
  marketingStrategy?: string;
  customerAcquisitionStrategy?: string;
  growthStrategy?: string;
  risksAndChallenges?: RiskChallenge[];
  actionPlan?: ActionPlan;
  keyRecommendations?: string[];
  nextSteps?: string[];

  // Core Structured Fields
  ideaValidation: {
    score: number;
    justification: string;
    suggestions: string[];
  };
  marketAnalysis: {
    targetAudience: string;
    uniqueSellingProposition: string;
    swot: SWOT;
    competitors: Competitor[];
  };
  financialProjections: FinancialProjection[];
  brandIdentity: BrandIdentity;
  customerPersonas: CustomerPersona[];
  customerJourneyMap: CustomerJourneyStage[];
  growthHackingTips: string[];
  pricingModels: PricingModel[];
  monetizationPlan: MonetizationStrategy[];
  pitchDeck: PitchDeckSlide[];
  legalInsights: LegalInsight[];
}

// Quick Brainstorm Response
export interface QuickResponse {
    ideaValidation: {
        score: number;
        justification: string;
    };
    branding: {
        companyNameSuggestions: string[];
        sloganSuggestions: string[];
    };
    keyStrategies: string[];
}

// Market Pulse Response
export interface MarketPulseResponse {
    marketSummary: string;
    emergingTrends: string[];
    competitors: Competitor[];
    sources: { title: string; uri: string; }[];
}

// Visual Analysis Response
export interface VisualAnalysisResponse {
    analysis: string;
    suggestions: string[];
}

export type AnalysisResult = StrategyResponse | MarketPulseResponse | QuickResponse | VisualAnalysisResponse;

export interface ConceptHistoryItem {
  id: string;
  conceptTitle: string;
  subtitle?: string;
  timestamp: number;
  analysisMode: AnalysisMode;
  userInput: string;
  analysisResult: AnalysisResult;
  logoImageUrl: string | null;
  score?: number;
}

export interface WizardData {
  businessName: string;
  businessIdea: string;
  industry: string;
  targetCustomer: string;
  location: string;
  businessModel: string;
  primaryGoal: string;
  targetRevenue: string;
  timeline: string;
  stage: string;
  budget: string;
}

export interface SavedStrategy {
  id: string;
  userId: string;
  businessName: string;
  title?: string;
  industry: string;
  stage: string;
  targetMarket?: string;
  createdAt: number;
  updatedAt: number;
  score: number;
  status: 'draft' | 'validated' | 'in_review' | 'launched';
  analysisMode: AnalysisMode;
  inputs: Partial<WizardData> & { userInput?: string };
  result: AnalysisResult;
  logoUrl?: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export type BusinessIdeaStatus = 'new' | 'exploring' | 'validated' | 'archived';

export interface BusinessIdeaItem {
  id: string;
  userId?: string;
  title: string;
  description: string;
  industry: string;
  tags: string[];
  createdAt: number;
  updatedAt?: number;
  status?: BusinessIdeaStatus;
}

// ==========================================
// BUILD MY BUSINESS (12-STAGE EXECUTION ENGINE)
// ==========================================

export type BuildStageId = 
  | 'idea'
  | 'validation'
  | 'customer'
  | 'business_model'
  | 'pricing'
  | 'brand'
  | 'website'
  | 'marketing'
  | 'operations'
  | 'launch'
  | 'customers'
  | 'growth';

export type BuildStageStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'not_started';

export interface IdeaStageData {
  businessName: string;
  businessIdea: string;
  problem: string;
  solution: string;
  targetCustomer: string;
  businessType: string;
  currentStage: string;
  goal: string;
}

export interface WebsiteStageData {
  homepage: string;
  about: string;
  productServices: string;
  pricingSection: string;
  faq: { question: string; answer: string }[];
  contact: string;
  trustElements: string[];
  primaryCTA: string;
  suggestedHomepageCopy: {
    heroHeadline: string;
    heroSubheadline: string;
    ctaButtonText: string;
    valuePillars: string[];
  };
}

export interface ValidationStageData {
  problemHypothesis: string;
  solutionHypothesis: string;
  targetMarketSize: string;
  riskiestAssumptions: { assumption: string; riskLevel: 'High' | 'Medium' | 'Low'; validationMethod: string }[];
  experiments: { name: string; type: string; metric: string; target: string; status: 'planned' | 'running' | 'validated' | 'invalidated' }[];
  customerInterviewQuestions: string[];
  validationScore: number;
  killCriteria: string;
}

export interface CustomerStageData {
  idealCustomerProfile: {
    segment: string;
    demographics: string;
    role: string;
    dayInTheLife: string;
    currentWorkaround: string;
  };
  topPainPoints: { pain: string; severity: number; frequency: string; willingnessToPay: string }[];
  buyingTriggers: string[];
  decisionCriteria: string[];
  antiPersona: { whoNotToSellTo: string; reason: string };
}

export interface BusinessModelStageData {
  valueProposition: string;
  unfairAdvantage: string;
  keyActivities: string[];
  keyPartners: string[];
  costStructure: { category: string; estimatedMonthly: number }[];
  revenueStreams: { stream: string; model: string; projectedShare: number }[];
  unitEconomics: {
    arpuMonthly: number;
    cacEstimated: number;
    ltvMonths: number;
    grossMarginPercent: number;
  };
}

export interface PricingStageData {
  valueMetric: string;
  strategyType: 'value-based' | 'competitive' | 'cost-plus' | 'freemium';
  tiers: {
    name: string;
    priceMonthly: number;
    priceAnnual: number;
    targetBuyer: string;
    coreFeatures: string[];
    isPopular?: boolean;
  }[];
  discountStrategy: string;
  breakEvenMonthlyUnits: number;
  marginSafetyBuffer: string;
}

export interface BrandStageData {
  brandName: string;
  tagline: string;
  positioningStatement: string;
  brandVoiceTone: string[];
  coreValues: string[];
  visualIdentity: {
    primaryColor: string;
    secondaryColor: string;
    fontPairing: string;
    aestheticVibe: string;
  };
  elevatorPitch30s: string;
}

export interface MarketingStageData {
  primaryChannels: { channel: string; priority: 'Primary' | 'Secondary' | 'Testing'; expectedCAC: string; tactic: string }[];
  contentPillars: { pillar: string; cadence: string; exampleTopic: string }[];
  acquisitionFunnel: {
    topOfFunnelLeadMagnet: string;
    middleOfFunnelNurture: string;
    bottomOfFunnelConversionCTA: string;
  };
  thirtyDayContentSchedule: { week: number; focus: string; contentHooks: string[] }[];
}

export interface OperationsStageData {
  techStack: { category: string; toolName: string; purpose: string; monthlyCost: number }[];
  legalReadiness: { item: string; completed: boolean; notes: string }[];
  founderWeeklyCadence: { day: string; coreFocus: string }[];
  keySOPs: { title: string; trigger: string; steps: string[] }[];
}

export interface LaunchStageData {
  targetLaunchDate: string;
  preLaunchWaitlistGoal: number;
  countdownChecklist: { timing: 'T-14' | 'T-7' | 'T-1' | 'Launch Day' | 'T+3'; task: string; completed: boolean }[];
  distributionKit: {
    productHuntTagline: string;
    productHuntMakerComment: string;
    twitterAnnouncementThread: string;
    linkedInPostDraft: string;
  };
}

export interface CustomersStageData {
  first10CustomersTarget: string;
  first100CustomersStrategy: string;
  coldOutreachTemplates: {
    channel: 'Cold Email' | 'LinkedIn DM' | 'Community Forum';
    subject?: string;
    body: string;
  }[];
  objectionPlaybook: { objection: string; counterArgument: string }[];
}

export interface GrowthStageData {
  northStarMetric: string;
  pirateMetricsTargets: {
    acquisitionGoal: string;
    activationBenchmark: string;
    retentionMonth1Percent: number;
    referralKFactor: number;
    revenueMRRTarget: number;
  };
  viralReferralEngine: { incentive: string; loopMechanism: string };
  retentionCadence: { milestone: string; engagementAction: string }[];
}

export interface BuildStageDefinition {
  id: BuildStageId;
  stageNumber: string;
  title: string;
  subtitle: string;
  description?: string;
  category: 'Strategic' | 'Tactical' | 'Execution';
  outputName: string;
}

export interface BuildMyBusinessRoadmap {
  id: string;
  userId: string;
  ventureName: string;
  industry: string;
  stageSummary: string;
  createdAt: number;
  updatedAt: number;
  completedStages: BuildStageId[];
  activeStageId: BuildStageId;
  stages: {
    idea?: { status: BuildStageStatus; data: IdeaStageData; generatedOutput?: string };
    validation: { status: BuildStageStatus; data: ValidationStageData; generatedOutput?: string };
    customer: { status: BuildStageStatus; data: CustomerStageData; generatedOutput?: string };
    business_model: { status: BuildStageStatus; data: BusinessModelStageData; generatedOutput?: string };
    pricing: { status: BuildStageStatus; data: PricingStageData; generatedOutput?: string };
    brand: { status: BuildStageStatus; data: BrandStageData; generatedOutput?: string };
    website?: { status: BuildStageStatus; data: WebsiteStageData; generatedOutput?: string };
    marketing: { status: BuildStageStatus; data: MarketingStageData; generatedOutput?: string };
    operations: { status: BuildStageStatus; data: OperationsStageData; generatedOutput?: string };
    launch: { status: BuildStageStatus; data: LaunchStageData; generatedOutput?: string };
    customers: { status: BuildStageStatus; data: CustomersStageData; generatedOutput?: string };
    growth: { status: BuildStageStatus; data: GrowthStageData; generatedOutput?: string };
  };
}

// ==========================================
// PHASE 1 — FOUNDER COMMAND CENTER & LAUNCH OS
// ==========================================

export type LaunchTaskCategory = 
  | 'Business Foundation' 
  | 'Online Presence' 
  | 'Brand' 
  | 'Operations' 
  | 'Marketing' 
  | 'Sales' 
  | 'Launch';

export type LaunchTaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface LaunchTask {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: LaunchTaskCategory;
  status: LaunchTaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  createdAt: number;
  updatedAt?: number;
  completedAt?: number;
}

export interface FounderDecision {
  id: string;
  userId: string;
  decision: string;
  reason: string;
  date: string;
  status: 'Decided' | 'Testing' | 'Validated' | 'Reversed';
  notes?: string;
  createdAt: number;
}

export type FounderGoal = 
  | 'validate_idea' 
  | 'build_mvp' 
  | 'launch_30_days' 
  | 'first_customers' 
  | 'increase_revenue' 
  | 'improve_business' 
  | 'prepare_investment';

export interface FounderMilestone {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedDate?: string;
}

export interface BusinessMemory {
  businessName: string;
  businessIdea: string;
  problem?: string;
  solution?: string;
  targetCustomer: string;
  market: string;
  businessType: string;
  stage: string;
  goal: FounderGoal;
  businessModel?: string;
  pricing?: string;
  positioning?: string;
  brand?: string;
  marketing?: string;
  sales?: string;
  launchPlanNotes?: string;
  financialAssumptions?: string;
  importantDecisionsCount?: number;
  completedTasksCount?: number;
  currentTopPriority?: string;
  updatedAt: number;
}

export interface StartupReadinessCategory {
  id: 
    | 'problem' 
    | 'customer' 
    | 'market' 
    | 'business_model' 
    | 'pricing' 
    | 'product_mvp' 
    | 'brand' 
    | 'marketing' 
    | 'sales' 
    | 'operations' 
    | 'finance' 
    | 'launch';
  name: string;
  score: number;
  status: 'Ready' | 'In Progress' | 'Needs Attention' | 'Not Assessed';
  explanation: string;
  actionLabel: string;
  actionTab: string;
  actionStageId?: BuildStageId;
}

export interface StartupReadinessResult {
  overallScore: number;
  hasSufficientData: boolean;
  message?: string;
  categories: StartupReadinessCategory[];
}

export interface BusinessHealthCategory {
  name: string;
  score: number | null; // null if not assessed yet
  status: 'Strong' | 'Healthy' | 'Needs Attention' | 'Not Assessed';
  actionLabel?: string;
  actionTab?: string;
  actionStageId?: BuildStageId;
}

export interface NextBestActionItem {
  id: string;
  title: string;
  whyItMatters: string;
  whatToDo: string;
  expectedOutcome: string;
  ctaLabel: string;
  targetTab: string;
  targetStageId?: BuildStageId;
}

export interface PriorityActionItem {
  id: string;
  number: number;
  title: string;
  shortExplanation: string;
  ctaLabel: string;
  targetTab: string;
  targetStageId?: BuildStageId;
}

// =========================================================================
// PHASE 2 — FOUNDER PRODUCT & GO-TO-MARKET DOMAIN TYPES
// =========================================================================

export type FeaturePriority = 'Must Have' | 'Should Have' | 'Later';
export type FeatureComplexity = 'Low' | 'Medium' | 'High';

export interface MVPFeatureItem {
  id: string;
  name: string;
  priority: FeaturePriority;
  reason: string;
  userValue: string;
  complexity: FeatureComplexity;
}

export interface MVPPlan {
  id?: string;
  userId: string;
  businessName: string;
  mvpGoal: string;
  targetUser: string;
  coreProblem: string;
  coreValueProposition: string;
  features: MVPFeatureItem[];
  userFlow: string[];
  coreScreens: string[];
  successCriteria: string[];
  launchCriteria: string[];
  keyAssumptions: string[];
  taskCountCreated?: number;
  updatedAt: number;
}

export interface PRDUserStory {
  id: string;
  asA: string;
  iWant: string;
  soThat: string;
  acceptanceCriteria: string[];
}

export interface PRDDocument {
  id?: string;
  userId: string;
  businessName: string;
  productOverview: string;
  problem: string;
  targetUsers: string;
  goals: string[];
  nonGoals: string[];
  userStories: PRDUserStory[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  coreFeatures: string[];
  userFlows: string[];
  acceptanceCriteria: string[];
  edgeCases: string[];
  successMetrics: string[];
  launchCriteria: string[];
  futureEnhancements: string[];
  updatedAt: number;
}

export type HypothesisStatus = 'Assumption to validate' | 'Confirmed' | 'Uncertain' | 'Rejected';

export interface CustomerHypothesis {
  id: string;
  statement: string;
  status: HypothesisStatus;
  evidenceNote?: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'Current Workflow' | 'Pain Points' | 'Alternative Solutions' | 'Willingness to Pay' | 'Decision Making';
  goal: string;
}

export interface CustomerInterviewRecord {
  id: string;
  interviewee: string;
  date: string;
  customerSegment: string;
  problemConfirmed: boolean;
  problemRejected: boolean;
  keyInsight: string;
  quoteNote: string;
  followUp: string;
  status: 'Planned' | 'Completed' | 'Needs Follow-Up';
}

export interface CustomerDiscoveryData {
  id?: string;
  userId: string;
  businessName: string;
  hypotheses: CustomerHypothesis[];
  interviewQuestions: InterviewQuestion[];
  interviews: CustomerInterviewRecord[];
  validationSummary: {
    problemValidation: 'Confirmed' | 'Uncertain' | 'Rejected';
    customerValidation: 'Confirmed' | 'Uncertain' | 'Rejected';
    solutionValidation: 'Confirmed' | 'Uncertain' | 'Rejected';
    pricingValidation: 'Confirmed' | 'Uncertain' | 'Rejected';
  };
  updatedAt: number;
}

export interface OfferPackage {
  id: string;
  name: string; // e.g. Starter, Growth, Premium
  price: string;
  billing: string; // e.g. /month, one-time
  targetUser: string;
  features: string[];
  isRecommended?: boolean;
}

export interface OfferPlan {
  id?: string;
  userId: string;
  businessName: string;
  offerName: string;
  targetCustomer: string;
  problem: string;
  desiredOutcome: string;
  coreValue: string;
  deliverables: string[];
  pricingStructure: string;
  packages: OfferPackage[];
  differentiation: string;
  objections: string[];
  cta: string;
  guaranteeTermsSuggestion: string; // Clearly labeled suggested terms
  updatedAt: number;
}

export interface BrandColor {
  name: string;
  hex: string;
  role: string;
}

export interface BrandPlan {
  id?: string;
  userId: string;
  businessName: string;
  tagline: string;
  positioning: string;
  mission: string;
  vision: string;
  values: string[];
  targetAudience: string;
  brandPersonality: string[];
  brandVoice: string[]; // Professional, Friendly, Bold, Technical, Premium, Playful, Educational
  visualDirection: string;
  colorPalette: BrandColor[];
  typographyDirection: {
    heading: string;
    body: string;
    notes: string;
  };
  logoPrompt: string;
  socialBio: string;
  shortDescription: string;
  updatedAt: number;
}

export interface WebsitePage {
  name: string;
  path: string;
  purpose: string;
  keySections: string[];
}

export interface WebsitePlan {
  id?: string;
  userId: string;
  businessName: string;
  sitePurpose: string;
  targetAudience: string;
  primaryCTA: string;
  pages: WebsitePage[];
  homepageCopy: {
    heroHeadline: string;
    heroSubheadline: string;
    ctaText: string;
    problemSection: { heading: string; body: string };
    solutionSection: { heading: string; body: string };
    features: Array<{ title: string; description: string }>;
    benefits: string[];
    howItWorks: Array<{ step: number; title: string; description: string }>;
    socialProofPlaceholder: string; // "Add customer proof here"
    pricingSummary: string;
    faq: Array<{ q: string; a: string }>;
    finalCTA: { heading: string; subtext: string; buttonText: string };
  };
  updatedAt: number;
}

export interface MarketingChannelRec {
  channel: string;
  whyItFits: string;
  priority: 'Primary' | 'Secondary' | 'Experimental';
  estimatedBudget: string;
}

export interface ContentCalendarItem {
  id: string;
  dayNumber: number;
  date?: string;
  channel: string;
  topic: string;
  contentType: string;
  hook: string;
  cta: string;
  status: 'Idea' | 'Draft' | 'Ready' | 'Published';
}

export interface MarketingPlan {
  id?: string;
  userId: string;
  businessName: string;
  targetAudience: string;
  positioning: string;
  marketingGoal: string;
  recommendedChannels: MarketingChannelRec[];
  contentStrategy: string;
  contentPillars: string[];
  leadMagnet: {
    title: string;
    format: string;
    hook: string;
  };
  acquisitionStrategy: string;
  launchCampaign: {
    preLaunch: string[];
    launchDay: string[];
    postLaunch: string[];
  };
  contentCalendar: ContentCalendarItem[];
  updatedAt: number;
}

export interface PipelineLead {
  id: string;
  contactName: string;
  company: string;
  emailOrSocial: string;
  stage: 'Lead' | 'Contacted' | 'Interested' | 'Qualified' | 'Proposal' | 'Won' | 'Lost';
  dealValue?: string;
  notes: string;
  lastContactDate: string;
}

export interface SalesPlan {
  id?: string;
  userId: string;
  businessName: string;
  idealCustomerProfile: string;
  salesProposition: string;
  leadSources: string[];
  outreachStrategy: string;
  discoveryQuestions: string[];
  salesScript: {
    opening: string;
    discovery: string;
    pitch: string;
    handlingObjection: string;
    nextSteps: string;
  };
  objectionHandling: Array<{ objection: string; reframing: string; response: string }>;
  followUpSequence: Array<{ stepNumber: number; timing: string; subject: string; body: string }>;
  closingCTA: string;
  pipelineLeads: PipelineLead[];
  updatedAt: number;
}

export type BusinessDocumentCategory = 'Business' | 'Sales' | 'Marketing' | 'Operations' | 'Product';

export interface GeneratedBusinessDocument {
  id: string;
  userId: string;
  category: BusinessDocumentCategory;
  docType: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export type BusinessDocument = GeneratedBusinessDocument;

export interface Phase2ProgressSummary {
  mvp: number; // 0 - 100
  customerValidation: number; // 0 - 100
  brand: number; // 0 - 100
  website: number; // 0 - 100
  marketing: number; // 0 - 100
  sales: number; // 0 - 100
  documents: number; // 0 - 100
}

