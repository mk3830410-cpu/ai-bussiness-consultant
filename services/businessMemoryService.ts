import { 
  BusinessMemory, 
  FounderGoal, 
  BuildMyBusinessRoadmap, 
  StrategyResponse, 
  SavedStrategy, 
  LaunchTask, 
  FounderDecision 
} from '../types';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const LOCAL_STORAGE_KEY_PREFIX = 'stratiq_memory_';

export const FOUNDER_GOAL_LABELS: Record<FounderGoal, string> = {
  validate_idea: 'Validate my idea',
  build_mvp: 'Build my MVP',
  launch_30_days: 'Launch in 30 days',
  first_customers: 'Get my first customers',
  increase_revenue: 'Increase revenue',
  improve_business: 'Improve my existing business',
  prepare_investment: 'Prepare for investment'
};

/**
 * Aggregates business memory from all existing stores
 */
export function aggregateBusinessMemory(
  userId: string,
  activeStrategy: SavedStrategy | null,
  analysisResult: StrategyResponse | null,
  roadmap: BuildMyBusinessRoadmap | null,
  tasks: LaunchTask[] = [],
  decisions: FounderDecision[] = [],
  cachedMemory?: Partial<BusinessMemory>
): BusinessMemory {
  const strat = analysisResult || activeStrategy?.result;
  const stages = roadmap?.stages;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const incompleteTasks = tasks.filter(t => t.status !== 'completed');

  // Business Name
  const businessName = 
    cachedMemory?.businessName ||
    activeStrategy?.businessName ||
    roadmap?.ventureName ||
    strat?.brandIdentity?.name ||
    'My Venture';

  // Business Idea
  const businessIdea = 
    cachedMemory?.businessIdea ||
    stages?.idea?.data?.businessIdea ||
    activeStrategy?.inputs?.businessIdea ||
    activeStrategy?.inputs?.userInput ||
    strat?.executiveSummary?.concept ||
    'An innovative venture designed to solve critical customer pain points.';

  // Target Customer
  const targetCustomer = 
    cachedMemory?.targetCustomer ||
    stages?.customer?.data?.idealCustomerProfile?.segment ||
    strat?.targetAudience?.demographics ||
    'Target industry professionals and modern founders';

  // Market & Industry
  const market = 
    cachedMemory?.market ||
    activeStrategy?.industry ||
    roadmap?.industry ||
    strat?.targetAudience?.marketSegment ||
    'Technology & Modern Services';

  // Current Stage
  const activeStageDef = roadmap?.activeStageId || 'validation';
  const stage = cachedMemory?.stage || `Stage: ${activeStageDef.toUpperCase()}`;

  // Goal
  const goal: FounderGoal = cachedMemory?.goal || 'launch_30_days';

  // Top Priority
  const firstIncompleteTask = incompleteTasks.find(t => t.priority === 'high') || incompleteTasks[0];
  const currentTopPriority = 
    cachedMemory?.currentTopPriority ||
    firstIncompleteTask?.title ||
    `Complete ${activeStageDef} execution stage`;

  return {
    businessName,
    businessIdea,
    problem: stages?.idea?.data?.problem || strat?.executiveSummary?.problem || undefined,
    solution: stages?.idea?.data?.solution || strat?.executiveSummary?.solution || undefined,
    targetCustomer,
    market,
    businessType: stages?.idea?.data?.businessType || 'B2B Software & Services',
    stage,
    goal,
    businessModel: stages?.business_model?.data?.valueProposition || undefined,
    pricing: stages?.pricing?.data?.valueMetric || undefined,
    positioning: stages?.brand?.data?.positioningStatement || undefined,
    brand: stages?.brand?.data?.tagline || undefined,
    marketing: stages?.marketing?.data?.primaryChannels?.[0]?.channel || undefined,
    sales: stages?.customers?.data?.first10CustomersTarget || undefined,
    launchPlanNotes: `${completedTasks} of ${tasks.length} launch checklist items completed.`,
    financialAssumptions: stages?.business_model?.data?.unitEconomics ? `ARPU: $${stages.business_model.data.unitEconomics.arpuMonthly}/mo, LTV: ${stages.business_model.data.unitEconomics.ltvMonths} mos` : undefined,
    importantDecisionsCount: decisions.length,
    completedTasksCount: completedTasks,
    currentTopPriority,
    updatedAt: Date.now()
  };
}

/**
 * Fetch persisted business memory
 */
export async function fetchBusinessMemory(userId: string): Promise<Partial<BusinessMemory> | null> {
  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;

  // 1. Check Firestore
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'businessMemory', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as Partial<BusinessMemory>;
        localStorage.setItem(localKey, JSON.stringify(data));
        return data;
      }
    } catch (e) {
      console.warn('Firestore fetchBusinessMemory failed:', e);
    }
  }

  // 2. Local storage fallback
  try {
    const raw = localStorage.getItem(localKey);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Local storage memory parse failed:', e);
  }

  return null;
}

/**
 * Persist business memory
 */
export async function saveBusinessMemory(userId: string, memory: BusinessMemory): Promise<void> {
  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;
  try {
    localStorage.setItem(localKey, JSON.stringify(memory));
  } catch (e) {
    console.warn('Local storage memory save failed:', e);
  }

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'businessMemory', 'current');
      await setDoc(docRef, {
        ...memory,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore saveBusinessMemory failed:', e);
    }
  }
}

/**
 * Updates partial fields of business memory and persists
 */
export async function updateBusinessMemory(userId: string, partial: Partial<BusinessMemory>): Promise<BusinessMemory> {
  const existing = await fetchBusinessMemory(userId);
  const memory = aggregateBusinessMemory(
    userId,
    null,
    null,
    null,
    [],
    [],
    {
      ...(existing || {}),
      ...partial
    }
  );
  await saveBusinessMemory(userId, memory);
  return memory;
}

/**
 * Formats full Business Memory context for the AI Co-Founder system prompt
 */
export function formatBusinessMemoryPromptContext(
  memory: BusinessMemory,
  roadmap?: BuildMyBusinessRoadmap | null,
  tasks: LaunchTask[] = []
): string {
  const completedStages = roadmap?.completedStages?.join(', ') || 'idea';
  const activeStage = roadmap?.activeStageId || 'validation';
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const pendingHighPriority = tasks.filter(t => t.status !== 'completed' && t.priority === 'high').map(t => `- ${t.title}`).slice(0, 3).join('\n');

  return `
--- CURRENT BUSINESS CONTEXT (FOUNDER MEMORY) ---
VENTURE NAME: ${memory.businessName}
CORE IDEA: ${memory.businessIdea}
PROBLEM: ${memory.problem || 'Not specified'}
SOLUTION: ${memory.solution || 'Not specified'}
TARGET CUSTOMER: ${memory.targetCustomer}
INDUSTRY / MARKET: ${memory.market}
BUSINESS TYPE: ${memory.businessType}
CURRENT ACTIVE STAGE: ${activeStage.toUpperCase()} (Completed stages: ${completedStages})
PRIMARY FOUNDER GOAL: ${FOUNDER_GOAL_LABELS[memory.goal] || memory.goal}
TOP IMMEDIATE PRIORITY: ${memory.currentTopPriority}
LAUNCH PROGRESS: ${completedTasks} / ${tasks.length} launch checklist tasks completed.
PENDING HIGH-PRIORITY TASKS:
${pendingHighPriority || 'None currently pending.'}
------------------------------------------------
Always answer as a practical, empathetic, and ruthlessly execution-oriented AI Co-Founder who knows this exact context. Never hallucinate fake metrics. Reference their specific venture name and immediate priorities when making recommendations.`;
}
