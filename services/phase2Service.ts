import { 
  MVPPlan,
  MVPFeatureItem,
  PRDDocument,
  PRDUserStory,
  CustomerDiscoveryData,
  CustomerHypothesis,
  InterviewQuestion,
  CustomerInterviewRecord,
  CustomerPersona,
  OfferPlan,
  BrandPlan,
  WebsitePlan,
  MarketingPlan,
  SalesPlan,
  PipelineLead,
  GeneratedBusinessDocument,
  BusinessDocumentCategory,
  Phase2ProgressSummary,
  BusinessMemory,
  LaunchTask
} from '../types';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, collection, getDocs, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { saveLaunchTask, fetchLaunchTasks } from './launchTaskService';
import { updateBusinessMemory } from './businessMemoryService';

const STORAGE_PREFIX = 'stratiq_p2_';

// Helper to get local cache
function getLocal<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Helper to set local cache
function setLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(data));
  } catch (err) {
    console.warn(`Error writing local cache for ${key}:`, err);
  }
}

// =========================================================================
// 1. MVP BUILDER PERSISTENCE & GENERATION
// =========================================================================

export async function loadMVP(userId: string): Promise<MVPPlan | null> {
  const local = getLocal<MVPPlan>(`mvp_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'mvp', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as MVPPlan;
        setLocal(`mvp_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load MVP from Firestore, using local cache:', err);
    }
  }
  return local;
}

export async function saveMVP(userId: string, mvp: MVPPlan): Promise<void> {
  const data = { ...mvp, updatedAt: Date.now() };
  setLocal(`mvp_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'mvp', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save MVP to Firestore:', err);
    }
  }

  // Update business memory with MVP scope
  updateBusinessMemory(userId, {
    stage: 'MVP Building',
    currentTopPriority: `Ship Must-Have features: ${mvp.features.filter(f => f.priority === 'Must Have').map(f => f.name).slice(0, 2).join(', ')}`
  }).catch(() => {});
}

export function generateInitialMVP(memory: BusinessMemory): MVPPlan {
  const name = memory.businessName || 'Your Venture';
  const idea = memory.businessIdea || 'A modern solution addressing critical friction';
  const target = memory.targetCustomer || 'Early adopters and businesses';
  const problem = memory.problem || 'Excessive time and money spent on manual processes';
  const solution = memory.solution || 'An intelligent, streamlined platform';

  return {
    userId: memory.userId,
    businessName: name,
    mvpGoal: `Validate willingness to use and test the core workflow of ${name} with the first 10 active users.`,
    targetUser: target,
    coreProblem: problem,
    coreValueProposition: `${name} eliminates ${problem.toLowerCase().slice(0, 60)} with ${solution.toLowerCase().slice(0, 60)}.`,
    features: [
      {
        id: 'feat_1',
        name: 'User Authentication & Onboarding',
        priority: 'Must Have',
        reason: 'Required for users to securely store and access their personalized workspace.',
        userValue: 'Guarantees privacy and keeps customer data persistent across sessions.',
        complexity: 'Low'
      },
      {
        id: 'feat_2',
        name: 'Core Solution Workflow Engine',
        priority: 'Must Have',
        reason: 'The single essential engine that delivers the core value proposition.',
        userValue: 'Allows customers to solve their primary headache in under 2 minutes.',
        complexity: 'Medium'
      },
      {
        id: 'feat_3',
        name: 'Basic Results Dashboard & Export',
        priority: 'Must Have',
        reason: 'Gives the user tangible deliverables they can share or take immediate action on.',
        userValue: 'Immediate proof of value that users can review with their stakeholders.',
        complexity: 'Low'
      },
      {
        id: 'feat_4',
        name: 'Email Notifications & Alerts',
        priority: 'Should Have',
        reason: 'Improves retention and prompts users to return for ongoing updates.',
        userValue: 'Saves time by notifying founders only when action is needed.',
        complexity: 'Low'
      },
      {
        id: 'feat_5',
        name: 'Usage Metrics & Feedback Widget',
        priority: 'Should Have',
        reason: 'Crucial for founder discovery and learning where users encounter friction.',
        userValue: 'Enables users to report bugs or request high-impact additions directly.',
        complexity: 'Low'
      },
      {
        id: 'feat_6',
        name: 'Native Mobile Applications (iOS / Android)',
        priority: 'Later',
        reason: 'Excessive build complexity before validating product-market fit on responsive web.',
        userValue: 'Convenient on-the-go access, but non-essential for initial value testing.',
        complexity: 'High'
      },
      {
        id: 'feat_7',
        name: 'Custom Enterprise Single Sign-On (SSO)',
        priority: 'Later',
        reason: 'Only necessary when moving upmarket to Fortune 500 accounts.',
        userValue: 'Strict IT compliance for large corporations.',
        complexity: 'High'
      }
    ],
    userFlow: [
      '1. Founder lands on value proposition page and clicks primary CTA',
      '2. Founder signs up / logs in via email or Google authentication',
      '3. Enters basic parameters or uploads initial requirements',
      '4. Core workflow runs and produces actionable output',
      '5. Founder reviews, edits, and saves/exports results',
      '6. Prompted to complete next milestone or invite team members'
    ],
    coreScreens: [
      'Welcome & Authentication View',
      'Primary Input & Setup Screen',
      'Main Execution Workspace',
      'Results & Deliverable Artifacts Viewer',
      'Account & Settings Panel'
    ],
    successCriteria: [
      'At least 70% of onboarded users successfully run the core workflow',
      'Zero fatal blocking errors during user onboarding and data generation',
      'At least 4 out of 10 pilot users return within 7 days',
      'Qualitative user feedback confirms that the primary problem is meaningfully alleviated'
    ],
    launchCriteria: [
      'Core user journey works reliably without data loss',
      'Responsive design functions cleanly on desktop, tablet, and mobile browsers',
      'Analytics and feedback collection are active to capture user sessions',
      'Clear support channel (stratiq.support@gmail.com) is linked and accessible'
    ],
    keyAssumptions: [
      'Assumption to validate: Users will supply inputs without feeling overwhelmed by questions',
      'Assumption to validate: Output delivers immediate enough value that users return without aggressive discounts',
      'Assumption to validate: Core workflow can be understood without human 1-on-1 walkthroughs'
    ],
    updatedAt: Date.now()
  };
}

export async function createMVPTaskList(mvp: MVPPlan, userId: string): Promise<number> {
  const mustHaveFeatures = mvp.features.filter(f => f.priority === 'Must Have');
  let count = 0;

  for (const feat of mustHaveFeatures) {
    const task: LaunchTask = {
      id: `task_mvp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      title: `[MVP Build] Implement: ${feat.name}`,
      category: 'tech_product',
      priority: 'high',
      status: 'todo', // Always start as todo, never marked completed automatically
      sourceStageId: 'validation',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      createdAt: Date.now(),
      notes: `MVP Requirement: ${feat.reason} | Expected value: ${feat.userValue}`
    };
    await saveLaunchTask(userId, task);
    count++;
  }

  // Update MVP record with task count
  await saveMVP(userId, {
    ...mvp,
    taskCountCreated: (mvp.taskCountCreated || 0) + count
  });

  return count;
}

// =========================================================================
// 2. PRD GENERATOR PERSISTENCE & GENERATION
// =========================================================================

export async function loadPRD(userId: string): Promise<PRDDocument | null> {
  const local = getLocal<PRDDocument>(`prd_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'productSpecs', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as PRDDocument;
        setLocal(`prd_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load PRD from Firestore, using local cache:', err);
    }
  }
  return local;
}

export async function savePRD(userId: string, prd: PRDDocument): Promise<void> {
  const data = { ...prd, updatedAt: Date.now() };
  setLocal(`prd_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'productSpecs', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save PRD to Firestore:', err);
    }
  }
}

export function generateInitialPRD(memory: BusinessMemory, mvp?: MVPPlan | null): PRDDocument {
  const name = memory.businessName || 'Your Venture';
  const target = memory.targetCustomer || 'Target founders & modern businesses';
  const problem = memory.problem || 'Inefficient, fragmented workflows causing high operational overhead';

  return {
    userId: memory.userId,
    businessName: name,
    productOverview: `${name} is an end-to-end intelligent software platform engineered to empower ${target} to systematically conquer ${problem.toLowerCase()}. Built with modern cloud resilience and streamlined UX, it delivers actionable clarity in minutes.`,
    problem: problem,
    targetUsers: target,
    goals: [
      `Enable ${target} to achieve their core milestone in under 10 minutes of setup`,
      'Achieve a zero-data-loss user experience with offline caching and persistent cloud sync',
      'Provide structured, exportable artifacts that founders can utilize immediately'
    ],
    nonGoals: [
      'Do not build bloated enterprise custom integrations during Phase 1/MVP',
      'Do not require mandatory synchronous video onboarding or telephone setup',
      'Do not support legacy deprecated browsers or non-standard authentication methods'
    ],
    userStories: [
      {
        id: 'us_1',
        asA: 'Founder / Business Operator',
        iWant: 'to create a secure account with one click',
        soThat: 'my strategic data and business roadmaps are safely backed up and accessible from any device.',
        acceptanceCriteria: [
          'Email/password and Google authentication are supported',
          'User profile document is automatically provisioned in Firestore',
          'Auth state persists smoothly across page refreshes'
        ]
      },
      {
        id: 'us_2',
        asA: 'Product Owner',
        iWant: 'to define my core features and user flows in a central workspace',
        soThat: 'my development team builds only high-leverage functionality that tests our core premise.',
        acceptanceCriteria: [
          'Features can be categorized into Must Have, Should Have, and Later',
          'Complexity and user value are clearly displayed for each item',
          'One-click task creation writes actionable items into the launch checklist'
        ]
      },
      {
        id: 'us_3',
        asA: 'Venture Founder',
        iWant: 'to export and print my Product Requirements and Execution Roadmap',
        soThat: 'I can share clear specifications with contractors, investors, and advisors.',
        acceptanceCriteria: [
          'Clean print preview modal with high-contrast formatting',
          'Markdown and PDF export options are available based on user entitlement'
        ]
      }
    ],
    functionalRequirements: [
      'Role-based security rules ensuring users only read and write their own documents',
      'Instant client-side validation for all input forms before network submission',
      'Modular state management allowing users to edit, regenerate, or save individual sections',
      'Automatic sync between business memory and downstream product generation modules'
    ],
    nonFunctionalRequirements: [
      'Page load time under 1.5 seconds on standard 4G broadband connections',
      'WCAG AA compliance for color contrast and screen reader accessibility',
      'Strict HTTPS encryption and secure token transmission for all backend API calls',
      'Graceful offline fallback using browser localStorage if network connectivity drops'
    ],
    coreFeatures: mvp?.features.map(f => `${f.name} (${f.priority})`) || [
      'Secure User Authentication & Session Management',
      'Interactive PRD & Feature Scope Builder',
      'Launch Task Creator with Firestore Sync',
      'Markdown & PDF Deliverable Exporter'
    ],
    userFlows: [
      'Sign in -> Navigate to /product/prd -> Review overview -> Refine user stories -> Save & Export'
    ],
    acceptanceCriteria: [
      'All 15 PRD sections are populated with business-specific context',
      'Editing any section immediately updates local and remote stores upon saving',
      'Clicking Create Product Tasks generates genuine Todo items in the user workspace'
    ],
    edgeCases: [
      'User is offline: changes are saved to localStorage and queued for sync',
      'User inputs empty business name: defaults to "Your Venture" gracefully',
      'Network timeout during AI generation: displays friendly retry prompt without data corruption'
    ],
    successMetrics: [
      'Time to generate complete PRD is under 30 seconds',
      'User retention at Day 14 exceeds 35%',
      'PRD export conversion rate exceeds 50%'
    ],
    launchCriteria: [
      'All automated unit and compilation checks pass cleanly',
      'Firestore security rules tested and verified for multi-tenant isolation',
      'Support contact email clearly visible across all product footers'
    ],
    futureEnhancements: [
      'Direct Jira / GitHub Issues integration for 1-click sprint export',
      'Real-time collaborative PRD editing for co-founders and team members',
      'AI-powered technical architecture diagram generator'
    ],
    updatedAt: Date.now()
  };
}

export async function createProductTaskList(prd: PRDDocument, userId: string): Promise<number> {
  let count = 0;
  for (const story of prd.userStories) {
    const task: LaunchTask = {
      id: `task_prd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      title: `[Dev Task] Build Story: As a ${story.asA}, ${story.iWant}`,
      category: 'tech_product',
      priority: 'medium',
      status: 'todo',
      sourceStageId: 'validation',
      dueDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
      createdAt: Date.now(),
      notes: `Acceptance criteria:\n${story.acceptanceCriteria.map(c => `- ${c}`).join('\n')}`
    };
    await saveLaunchTask(userId, task);
    count++;
  }
  return count;
}

// =========================================================================
// 3. CUSTOMER DISCOVERY PERSISTENCE & GENERATION
// =========================================================================

export async function loadCustomerDiscovery(userId: string): Promise<CustomerDiscoveryData | null> {
  const local = getLocal<CustomerDiscoveryData>(`discovery_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'customerDiscovery', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as CustomerDiscoveryData;
        setLocal(`discovery_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load customer discovery from Firestore, using local cache:', err);
    }
  }
  return local;
}

export async function saveCustomerDiscovery(userId: string, data: CustomerDiscoveryData): Promise<void> {
  const updated = { ...data, updatedAt: Date.now() };
  setLocal(`discovery_${userId}`, updated);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'customerDiscovery', 'current');
      await setDoc(docRef, updated, { merge: true });
    } catch (err) {
      console.warn('Failed to save customer discovery to Firestore:', err);
    }
  }
}

export function generateInitialCustomerDiscovery(memory: BusinessMemory): CustomerDiscoveryData {
  const name = memory.businessName || 'Your Venture';
  const target = memory.targetCustomer || 'Target customer persona';
  const problem = memory.problem || 'Painful, inefficient current workflow';
  const solution = memory.solution || 'An integrated, automated platform';

  return {
    userId: memory.userId,
    businessName: name,
    hypotheses: [
      {
        id: 'hyp_1',
        statement: `${target} experiences ${problem} on at least a weekly basis and considers it a top-3 operational frustration.`,
        status: 'Assumption to validate',
        evidenceNote: 'Requires interviews with at least 5 target practitioners before concluding.'
      },
      {
        id: 'hyp_2',
        statement: `${target} currently relies on patchwork spreadsheets or inefficient legacy tools to solve this problem.`,
        status: 'Assumption to validate',
        evidenceNote: 'Explore what specific workarounds they have built or bought in the last 12 months.'
      },
      {
        id: 'hyp_3',
        statement: `${target} would actively switch to ${solution} if it demonstrably saved 5+ hours per week.`,
        status: 'Assumption to validate',
        evidenceNote: 'Examine switching friction, team inertia, and integration requirements.'
      },
      {
        id: 'hyp_4',
        statement: `${target} has budget discretion and is willing to pay $29–$99/month for a proven fix.`,
        status: 'Assumption to validate',
        evidenceNote: 'Ask how much they currently spend on alternative software or consultant hours.'
      }
    ],
    interviewQuestions: [
      {
        id: 'iq_1',
        question: `Could you walk me through the last time you had to deal with ${problem.toLowerCase().slice(0, 50)}? What happened?`,
        category: 'Current Workflow',
        goal: 'Uncover real past behavior rather than hypothetical future promises.'
      },
      {
        id: 'iq_2',
        question: 'What is the most painful or time-consuming part of your current approach?',
        category: 'Pain Points',
        goal: 'Identify if the pain point is hair-on-fire or merely an occasional minor annoyance.'
      },
      {
        id: 'iq_3',
        question: 'What tools, templates, or workarounds have you tried using to fix this so far?',
        category: 'Alternative Solutions',
        goal: 'Validate whether there is actual active search behavior and willingness to invest.'
      },
      {
        id: 'iq_4',
        question: 'If you could wave a magic wand and have this fixed instantly, what outcome would matter most to you?',
        category: 'Pain Points',
        goal: 'Discover the exact emotional and business metrics of success in the customer\'s own words.'
      },
      {
        id: 'iq_5',
        question: 'How does your company typically evaluate and purchase tools in this category?',
        category: 'Decision Making',
        goal: 'Map the purchasing process, approval thresholds, and key stakeholders.'
      }
    ],
    interviews: [],
    validationSummary: {
      problemValidation: 'Uncertain',
      customerValidation: 'Uncertain',
      solutionValidation: 'Uncertain',
      pricingValidation: 'Uncertain'
    },
    updatedAt: Date.now()
  };
}

export function computeValidationSummary(interviews: CustomerInterviewRecord[]): CustomerDiscoveryData['validationSummary'] {
  const completed = interviews.filter(i => i.status === 'Completed');
  if (completed.length === 0) {
    return {
      problemValidation: 'Uncertain',
      customerValidation: 'Uncertain',
      solutionValidation: 'Uncertain',
      pricingValidation: 'Uncertain'
    };
  }

  const confirmedCount = completed.filter(i => i.problemConfirmed).length;
  const rejectedCount = completed.filter(i => i.problemRejected).length;

  const problemValidation = confirmedCount >= 3 && confirmedCount > rejectedCount * 2 
    ? 'Confirmed' 
    : rejectedCount >= 3 
    ? 'Rejected' 
    : 'Uncertain';

  const customerValidation = completed.length >= 3 ? 'Confirmed' : 'Uncertain';
  const solutionValidation = completed.length >= 5 && confirmedCount >= 4 ? 'Confirmed' : 'Uncertain';
  const pricingValidation = completed.length >= 5 ? 'Confirmed' : 'Uncertain';

  return {
    problemValidation,
    customerValidation,
    solutionValidation,
    pricingValidation
  };
}

// =========================================================================
// 4. CUSTOMER PERSONA (ICP) PERSISTENCE & GENERATION
// =========================================================================

export async function loadCustomerPersona(userId: string): Promise<CustomerPersona | null> {
  const local = getLocal<CustomerPersona>(`persona_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'personas', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as CustomerPersona;
        setLocal(`persona_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load persona from Firestore:', err);
    }
  }
  return local;
}

export async function saveCustomerPersona(userId: string, persona: CustomerPersona): Promise<void> {
  const data = { ...persona, updatedAt: Date.now() };
  setLocal(`persona_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'personas', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save persona to Firestore:', err);
    }
  }

  updateBusinessMemory(userId, {
    targetCustomer: persona.segment
  }).catch(() => {});
}

export function generateInitialCustomerPersona(memory: BusinessMemory): CustomerPersona {
  const target = memory.targetCustomer || 'Bootstrapped Founders & Early Stage Operators';
  const problem = memory.problem || 'Wasting months building the wrong features without validation';

  return {
    userId: memory.userId,
    businessName: memory.businessName,
    segment: target,
    problems: [
      problem,
      'Struggling to articulate clear positioning and value proposition to skeptical buyers',
      'Overwhelmed by dozens of disconnected marketing and sales tactics',
      'Constrained by limited budget and lack of dedicated in-house technical resources'
    ],
    goals: [
      'Launch an MVP and land the first 10 paying customers in under 30 days',
      'Build repeatable customer acquisition channels with predictable ROI',
      'Minimize wasted engineering effort and maintain rapid iteration velocity'
    ],
    buyingMotivation: [
      'Fear of spending 6 months building something nobody wants',
      'Desire to escape corporate 9-to-5 or scale their startup into profitable independence',
      'Urgency to demonstrate tangible traction to co-founders, investors, or family'
    ],
    objections: [
      '"Can I just do this manually with free spreadsheets or generic AI prompts?"',
      '"Will this actually fit my specific niche or is it too generic?"',
      '"I don\'t have time to learn another complicated software interface right now."'
    ],
    triggers: [
      'Just came up with an idea and feels anxious about where to begin',
      'Launched a prototype that received zero traction, needs strategic diagnosis',
      'Need to present a credible roadmap or PRD to a developer or investor this week'
    ],
    decisionFactors: [
      'Speed to first meaningful result (under 15 minutes)',
      'Clarity and professional aesthetics of exported deliverables',
      'Transparent, affordable pricing with no predatory lock-in'
    ],
    whereTheySearch: [
      'Google searches ("how to validate startup idea", "b2b saas launch checklist")',
      'Product Hunt and Hacker News discussions',
      'Subreddits like r/Entrepreneur, r/SaaS, and r/startups',
      'Twitter/X founder threads and build-in-public hashtags'
    ],
    preferredChannels: [
      'LinkedIn direct messaging and industry articles',
      'Twitter/X tech founder community',
      'Targeted email newsletters and podcasts',
      'Founder Slack and Discord communities'
    ],
    updatedAt: Date.now()
  };
}

// =========================================================================
// 5. OFFER BUILDER PERSISTENCE & GENERATION
// =========================================================================

export async function loadOffer(userId: string): Promise<OfferPlan | null> {
  const local = getLocal<OfferPlan>(`offer_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'offers', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as OfferPlan;
        setLocal(`offer_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load offer from Firestore:', err);
    }
  }
  return local;
}

export async function saveOffer(userId: string, offer: OfferPlan): Promise<void> {
  const data = { ...offer, updatedAt: Date.now() };
  setLocal(`offer_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'offers', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save offer to Firestore:', err);
    }
  }

  updateBusinessMemory(userId, {
    pricing: offer.pricingStructure,
    businessModel: offer.coreValue
  }).catch(() => {});
}

export function generateInitialOffer(memory: BusinessMemory): OfferPlan {
  const name = memory.businessName || 'Your Venture';
  const target = memory.targetCustomer || 'Modern Founders & Business Owners';
  const problem = memory.problem || 'Wasting hundreds of hours on chaotic execution';

  return {
    userId: memory.userId,
    businessName: name,
    offerName: `The ${name} Growth Accelerator Package`,
    targetCustomer: target,
    problem: problem,
    desiredOutcome: `Gain complete strategic clarity, launch a validated MVP, and secure your first paying customers with zero guesswork.`,
    coreValue: `Replaces expensive consultancy fees ($5,000+) and chaotic trial-and-error with an intelligent, guided execution co-founder.`,
    deliverables: [
      'Complete 12-Stage Strategic Roadmap & Milestones',
      'Automated MVP Scope & Product Requirements Document (PRD)',
      'Customer Discovery Interview Scripts & Validation Tracker',
      'Full Brand Positioning & Visual Identity Direction',
      'High-Converting Website Copy & 30-Day Content Calendar',
      'Sales Playbook with Objection Handling & Cold Outreach Templates'
    ],
    pricingStructure: 'Monthly recurring subscription with 2 months free on annual billing.',
    packages: [
      {
        id: 'pkg_starter',
        name: 'Starter Tier',
        price: '$29',
        billing: '/month',
        targetUser: 'Solo entrepreneurs and early-stage idea explorers',
        features: [
          'Core Strategic Analysis & Opportunity Scoring',
          'MVP Builder & Feature Prioritization Matrix',
          'Customer Discovery Interview Questions Generator',
          'Basic Document Export (Markdown & Print)',
          'Community Support'
        ],
        isRecommended: false
      },
      {
        id: 'pkg_growth',
        name: 'Founder Pro',
        price: '$79',
        billing: '/month',
        targetUser: 'Active builders, funded startups, and growing agency owners',
        features: [
          'Everything in Starter Tier',
          'Unlimited PRD & Business Document Generations',
          'Interactive 30-Day Marketing Content Calendar',
          'CRM Lite Sales Pipeline & Cold Outreach Generator',
          'High-Resolution PDF & Slide Deck Export',
          'Direct Email Support (stratiq.support@gmail.com)'
        ],
        isRecommended: true
      },
      {
        id: 'pkg_enterprise',
        name: 'Team Scale',
        price: '$199',
        billing: '/month',
        targetUser: 'Incubators, venture studios, and multi-brand operators',
        features: [
          'Everything in Founder Pro',
          'Up to 10 Team Member Seats & Collaboration',
          'Multi-Venture Portfolio Dashboard',
          'Priority AI Processing & Model Allocation',
          'Dedicated Strategic Onboarding Review'
        ],
        isRecommended: false
      }
    ],
    differentiation: `Unlike generic AI chat tools that provide surface-level advice, ${name} is purpose-built as an end-to-end founder co-founder that retains persistent venture memory and connects strategy directly to actionable execution checklists.`,
    objections: [
      'Objection: "Is $79/mo worth it?" -> Reframing: A single hour with a junior consultant costs $150. StratIQ provides 24/7 strategic guidance, PRD generation, and marketing calendars for half that price.',
      'Objection: "What if my industry is unusual?" -> Reframing: StratIQ dynamically primes its domain knowledge based on your specific target customer, industry, and unit economics.'
    ],
    cta: 'Start Building Your Venture Today — Free 14-Day Trial',
    guaranteeTermsSuggestion: 'Suggested terms: 14-Day 100% Satisfaction Guarantee. If you do not gain actionable clarity on your startup within the first two weeks, request a full refund with no questions asked.',
    updatedAt: Date.now()
  };
}

// =========================================================================
// 6. BRAND BUILDER PERSISTENCE & GENERATION
// =========================================================================

export async function loadBrand(userId: string): Promise<BrandPlan | null> {
  const local = getLocal<BrandPlan>(`brand_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'brands', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as BrandPlan;
        setLocal(`brand_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load brand from Firestore:', err);
    }
  }
  return local;
}

export async function saveBrand(userId: string, brand: BrandPlan): Promise<void> {
  const data = { ...brand, updatedAt: Date.now() };
  setLocal(`brand_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'brands', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save brand to Firestore:', err);
    }
  }

  updateBusinessMemory(userId, {
    brand: brand.tagline,
    positioning: brand.positioning
  }).catch(() => {});
}

export function generateInitialBrand(memory: BusinessMemory): BrandPlan {
  const name = memory.businessName || 'StratIQ';
  const target = memory.targetCustomer || 'Modern Startup Founders';
  const problem = memory.problem || 'navigating early-stage venture uncertainty';

  return {
    userId: memory.userId,
    businessName: name,
    tagline: 'Your Intelligent Co-Founder from Idea to Exit.',
    positioning: `For ${target} who are tired of ${problem}, ${name} is the intelligent venture co-founder that provides a structured, execution-ready roadmap to build, launch, and scale predictably.`,
    mission: `To democratize venture-building expertise so that any determined founder with a laptop can build a resilient, profitable company.`,
    vision: `A world where brilliant ideas never die in notebooks due to lack of execution clarity.`,
    values: [
      'Radical Clarity over Fluff',
      'Speed of Learning over Vanity Metrics',
      'Relentless Focus on Customer Value',
      'Pragmatic Craftsmanship'
    ],
    targetAudience: target,
    brandPersonality: ['Insightful', 'Pragmatic', 'Empowering', 'High-Velocity', 'Sophisticated'],
    brandVoice: ['Professional', 'Bold', 'Friendly', 'Educational'],
    visualDirection: 'Modern premium dark-mode aesthetic with deep navy blue, vibrant electric indigo highlights, crisp off-white typography, and generous negative space.',
    colorPalette: [
      { name: 'Midnight Navy (Canvas)', hex: '#0B0F19', role: 'Primary background container' },
      { name: 'Electric Indigo (Accent)', hex: '#6366F1', role: 'Primary CTA buttons and active states' },
      { name: 'Vibrant Violet (Highlight)', hex: '#8B5CF6', role: 'Subtle gradients and secondary badges' },
      { name: 'Emerald Green (Success)', hex: '#10B981', role: 'Validation badges and completed milestones' },
      { name: 'Slate Gray (Borders)', hex: '#1E293B', role: 'Dividers, borders, and muted text' }
    ],
    typographyDirection: {
      heading: 'Plus Jakarta Sans or Inter Display (Bold, -0.02em tracking, high contrast)',
      body: 'Inter or General Sans (Regular, 16px baseline, 1.6 line height)',
      notes: 'Ensure clean typographic hierarchy without skipping heading levels.'
    },
    logoPrompt: `Minimalist geometric monogram icon for "${name}", combining an ascending vector arrow with an architectural foundation block, modern tech aesthetic, deep navy background with glowing electric indigo accents, clean vector style.`,
    socialBio: `Your AI Co-Founder for building a real business. Validate ideas, build MVPs, and land paying customers with zero guesswork. 🚀`,
    shortDescription: `${name} transforms startup ideas into structured execution plans—covering MVP definition, PRDs, customer discovery, brand positioning, and go-to-market strategies.`,
    updatedAt: Date.now()
  };
}

// =========================================================================
// 7. WEBSITE PLANNER PERSISTENCE & GENERATION
// =========================================================================

export async function loadWebsitePlan(userId: string): Promise<WebsitePlan | null> {
  const local = getLocal<WebsitePlan>(`website_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'websites', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as WebsitePlan;
        setLocal(`website_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load website plan from Firestore:', err);
    }
  }
  return local;
}

export async function saveWebsitePlan(userId: string, plan: WebsitePlan): Promise<void> {
  const data = { ...plan, updatedAt: Date.now() };
  setLocal(`website_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'websites', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save website plan to Firestore:', err);
    }
  }
}

export function generateInitialWebsitePlan(memory: BusinessMemory): WebsitePlan {
  const name = memory.businessName || 'StratIQ';
  const target = memory.targetCustomer || 'Modern Startup Founders';
  const problem = memory.problem || 'spending months building without customer validation';
  const solution = memory.solution || 'an intelligent co-founder that plans and validates your venture in hours';

  return {
    userId: memory.userId,
    businessName: name,
    sitePurpose: `Educate ${target} on the value of ${name} and convert visitors into trial signups or email waitlist subscribers.`,
    targetAudience: target,
    primaryCTA: 'Start Building Free',
    pages: [
      {
        name: 'Home',
        path: '/',
        purpose: 'Hero value proposition, problem/solution teardown, feature proof, and primary conversion hook.',
        keySections: ['Hero', 'Problem Statement', 'Product Solution', 'How It Works', 'Key Features', 'Pricing', 'FAQ', 'Final CTA']
      },
      {
        name: 'About / Founder Story',
        path: '/about',
        purpose: 'Build empathy and authenticity by explaining why this product was created.',
        keySections: ['Origin Story', 'The Problem We Saw', 'Our Mission & Philosophy', 'Meet the Team']
      },
      {
        name: 'Product / Features',
        path: '/product',
        purpose: 'In-depth interactive breakdown of each capability for high-intent evaluators.',
        keySections: ['Roadmap Engine', 'PRD Generator', 'Customer Discovery Workspace', 'Document Exporter']
      },
      {
        name: 'Pricing',
        path: '/pricing',
        purpose: 'Transparent plan tiers, annual savings toggle, feature comparison table, and guarantee badge.',
        keySections: ['Starter Tier', 'Founder Pro Tier', 'Team Scale Tier', 'FAQ', '14-Day Guarantee Badge']
      },
      {
        name: 'FAQ & Support',
        path: '/faq',
        purpose: 'Answer buyer objections and provide direct contact channels.',
        keySections: ['Product FAQ', 'Billing FAQ', 'Security & Data Privacy', 'Contact Support Link']
      },
      {
        name: 'Contact',
        path: '/contact',
        purpose: 'Direct founder inquiries, partnership requests, and support messaging.',
        keySections: ['Direct Email (stratiq.support@gmail.com)', 'Demo Booking Form']
      }
    ],
    homepageCopy: {
      heroHeadline: `Stop Guessing. Build Your Business with an AI Co-Founder.`,
      heroSubheadline: `Move from raw idea to validated MVP, customer discovery, and paying customers in 30 days. No fluff. Just pure execution.`,
      ctaText: 'Build My Venture Free',
      problemSection: {
        heading: `Why 90% of Startups Fail Before Their First Dollar`,
        body: `Most founders don't fail because their idea was bad. They fail because they build features nobody asked for, spend weeks on endless spreadsheets, and never test their riskiest assumptions. ${name} fixes the foundation before you write code.`
      },
      solutionSection: {
        heading: `Your Structured Execution Engine`,
        body: `${name} guides you step-by-step through 12 critical venture milestones. From defining your MVP and drafting PRDs to conducting customer interviews and launching your marketing campaigns, your AI co-founder keeps you on track.`
      },
      features: [
        {
          title: 'MVP & PRD Generator',
          description: 'Define your Must-Have feature scope and generate investor-ready specifications in minutes.'
        },
        {
          title: 'Customer Discovery Lab',
          description: 'Generate non-leading interview questions, log customer conversations, and track real evidence.'
        },
        {
          title: 'Full-Stack Brand & Website Plan',
          description: 'Instant positioning statements, color direction, typography, and high-converting landing page copy.'
        },
        {
          title: '30-Day Marketing & Sales Playbook',
          description: 'A pre-filled 30-day content calendar, cold outreach scripts, and lightweight sales pipeline.'
        }
      ],
      benefits: [
        'Save 80+ hours of chaotic guesswork during your first month',
        'Avoid thousands of dollars in wasted contractor and development costs',
        'Always know your single highest-leverage next move with AI Next Best Action'
      ],
      howItWorks: [
        { step: 1, title: 'Input Your Concept', description: 'Enter your business idea, target market, and initial assumptions in our wizard.' },
        { step: 2, title: 'Generate Your Plan', description: 'Receive a personalized 12-stage execution roadmap, MVP scope, and marketing playbook.' },
        { step: 3, title: 'Execute & Validate', description: 'Complete milestone tasks, record real customer feedback, and launch with confidence.' }
      ],
      socialProofPlaceholder: 'Add customer proof here (Quotes, case studies, or pilot founder logos will appear here as interviews conclude)',
      pricingSummary: 'Plans start at $29/mo for solo founders. Upgrade anytime to Founder Pro for unlimited document generation and CRM pipeline tools.',
      faq: [
        {
          q: 'Is this just another generic ChatGPT wrapper?',
          a: 'No. StratIQ combines structured domain frameworks (such as Geoffrey Moore positioning and Riskiest Assumption Testing) with persistent venture memory so every tool builds on your previous work.'
        },
        {
          q: 'Can I export my plans to share with developers or investors?',
          a: 'Yes. You can export formatted Markdown, PRD specifications, and high-resolution PDF print summaries with a single click.'
        },
        {
          q: 'What if I need help or have questions?',
          a: 'Reach our team directly at stratiq.support@gmail.com — we assist founders with onboarding and feature guidance.'
        }
      ],
      finalCTA: {
        heading: `Ready to Build Your Startup The Right Way?`,
        subtext: `Join ambitious founders who use StratIQ to turn ideas into profitable businesses.`,
        buttonText: 'Get Started with StratIQ'
      }
    },
    updatedAt: Date.now()
  };
}

export const loadWebsite = loadWebsitePlan;
export const saveWebsite = saveWebsitePlan;
export const generateInitialWebsite = generateInitialWebsitePlan;

// =========================================================================
// 8. MARKETING BUILDER PERSISTENCE & GENERATION
// =========================================================================

export async function loadMarketingPlan(userId: string): Promise<MarketingPlan | null> {
  const local = getLocal<MarketingPlan>(`marketing_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'marketingPlans', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as MarketingPlan;
        setLocal(`marketing_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load marketing plan from Firestore:', err);
    }
  }
  return local;
}

export async function saveMarketingPlan(userId: string, plan: MarketingPlan): Promise<void> {
  const data = { ...plan, updatedAt: Date.now() };
  setLocal(`marketing_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'marketingPlans', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save marketing plan to Firestore:', err);
    }
  }

  updateBusinessMemory(userId, {
    marketing: plan.recommendedChannels[0]?.channel || 'LinkedIn & Direct Outreach'
  }).catch(() => {});
}

export function generateInitialMarketingPlan(memory: BusinessMemory): MarketingPlan {
  const name = memory.businessName || 'StratIQ';
  const target = memory.targetCustomer || 'Modern Startup Founders';
  const problem = memory.problem || 'wasting time on unvalidated startup ideas';

  // Generate 30 distinct calendar items
  const calendarItems: MarketingPlan['contentCalendar'] = [];
  const channels = ['LinkedIn', 'Twitter/X', 'Email', 'Community', 'YouTube'];
  const topics = [
    { title: 'The #1 Mistake Early Founders Make', type: 'Educational Breakdown', hook: 'Why 90% of MVPs fail before getting 10 users.' },
    { title: 'Behind the Scenes: Why We Built This', type: 'Founder Story', hook: 'I spent 6 months building the wrong thing. Here is what I learned.' },
    { title: 'Customer Interview Breakdown', type: 'Case Study / Teardown', hook: 'The 3 questions that saved us $20,000 in dev costs.' },
    { title: 'Framework: Riskiest Assumption Testing', type: 'Actionable Guide', hook: 'Stop building. Test this one assumption today.' },
    { title: 'Sneak Peek at the New MVP Workspace', type: 'Product Feature Demo', hook: 'How we turn a raw idea into a PRD in under 2 minutes.' },
    { title: '5 Tools Every Bootstrapped Founder Needs', type: 'Curated Resource List', hook: 'My lean tech stack for 2026.' }
  ];

  for (let day = 1; day <= 30; day++) {
    const topicObj = topics[(day - 1) % topics.length];
    const channel = channels[(day - 1) % channels.length];
    calendarItems.push({
      id: `cal_${day}`,
      dayNumber: day,
      channel,
      topic: `Day ${day}: ${topicObj.title}`,
      contentType: topicObj.type,
      hook: topicObj.hook,
      cta: `Try ${name} for free to build your validated roadmap.`,
      status: day <= 3 ? 'Ready' : day <= 8 ? 'Draft' : 'Idea'
    });
  }

  return {
    userId: memory.userId,
    businessName: name,
    targetAudience: target,
    positioning: `The go-to intelligent co-founder for ${target} who value speed, clarity, and proven validation methods over chaotic guesswork.`,
    marketingGoal: 'Generate 100 qualified email leads and 25 active trial accounts in the first 30 days of launch.',
    recommendedChannels: [
      {
        channel: 'LinkedIn Founder Thought Leadership',
        whyItFits: `${target} actively congregate on LinkedIn searching for tactical business teardowns and productivity tools.`,
        priority: 'Primary',
        estimatedBudget: '$0 (Organic effort: 3 posts/week + commenting)'
      },
      {
        channel: 'Twitter/X Build in Public',
        whyItFits: 'Excellent for rapid feedback loops, early adopter evangelists, and investor visibility.',
        priority: 'Primary',
        estimatedBudget: '$0 (Daily build updates and milestone screenshots)'
      },
      {
        channel: 'Targeted Direct Outreach & DMs',
        whyItFits: 'Direct hand-to-hand combat to secure the first 10 high-value customer interviews and pilot users.',
        priority: 'Primary',
        estimatedBudget: '$0 (10 personalized messages per business day)'
      },
      {
        channel: 'Community Sponsorships & Newsletter Swaps',
        whyItFits: 'Allows instant borrowing of existing trust in niche founder communities once core conversion is proven.',
        priority: 'Secondary',
        estimatedBudget: '$100–$300/month after MVP validation'
      }
    ],
    contentStrategy: 'Focus 70% on educational breakdowns that solve micro-problems for free, 20% on behind-the-scenes founder stories, and 10% on direct product demonstration and trial offers.',
    contentPillars: [
      'Tactical Validation & Customer Discovery Playbooks',
      'Lean MVP Scoping & Feature Prioritization',
      'Transparent Founder Journey & Startup Metrics',
      'No-Fluff Product Teardowns & Workflow Automation'
    ],
    leadMagnet: {
      title: 'The 30-Day Startup Launch Checklist & PRD Template',
      format: 'Interactive PDF & Notion Workbook',
      hook: 'Download the exact 12-stage roadmap successful founders use to validate and launch in 30 days.'
    },
    acquisitionStrategy: 'Leverage organic founder storytelling on LinkedIn/Twitter to drive traffic to our high-converting lead magnet. Follow up via an automated 5-day email sequence introducing the interactive StratIQ workspace.',
    launchCampaign: {
      preLaunch: [
        'Tease the core problem on social media 14 days before launch',
        'Collect 50 VIP waitlist signups by offering 50% lifetime discount',
        'Conduct 10 customer discovery interviews and incorporate their quotes'
      ],
      launchDay: [
        'Publish Product Hunt and Hacker News "Show HN" posts',
        'Send official launch announcement email to entire waitlist',
        'Founder post on LinkedIn detailing the 12-month journey of building StratIQ'
      ],
      postLaunch: [
        'Share transparent Day 1 and Week 1 user metrics with the community',
        'Follow up with all new users to gather feedback and bug reports',
        'Publish customer case studies highlighting time and cost saved'
      ]
    },
    contentCalendar: calendarItems,
    updatedAt: Date.now()
  };
}

export const loadMarketing = loadMarketingPlan;
export const saveMarketing = saveMarketingPlan;
export const generateInitialMarketing = generateInitialMarketingPlan;

export async function createMarketingTaskList(userId: string, plan: MarketingPlan): Promise<number> {
  let count = 0;
  for (const item of (plan.launchCampaign?.preLaunch || []).slice(0, 3)) {
    const task: LaunchTask = {
      id: `task_mkt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      title: `[Marketing Pre-Launch] ${item}`,
      category: 'marketing_sales',
      priority: 'high',
      status: 'todo',
      sourceStageId: 'marketing',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      createdAt: Date.now(),
      notes: `Pre-launch campaign milestone from marketing plan.`
    };
    await saveLaunchTask(userId, task);
    count++;
  }
  for (const ch of (plan.recommendedChannels || []).filter(c => c.priority === 'Primary')) {
    const task: LaunchTask = {
      id: `task_mkt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      title: `[Marketing Channel] Launch & test: ${ch.channel}`,
      category: 'marketing_sales',
      priority: 'medium',
      status: 'todo',
      sourceStageId: 'marketing',
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      createdAt: Date.now(),
      notes: `${ch.whyItFits} (Budget: ${ch.estimatedBudget})`
    };
    await saveLaunchTask(userId, task);
    count++;
  }
  return count;
}

// =========================================================================
// 9. SALES BUILDER & CRM LITE PERSISTENCE & GENERATION
// =========================================================================

export async function loadSalesPlan(userId: string): Promise<SalesPlan | null> {
  const local = getLocal<SalesPlan>(`sales_${userId}`);
  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'salesPlans', 'current');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remote = snap.data() as SalesPlan;
        setLocal(`sales_${userId}`, remote);
        return remote;
      }
    } catch (err) {
      console.warn('Failed to load sales plan from Firestore:', err);
    }
  }
  return local;
}

export async function saveSalesPlan(userId: string, plan: SalesPlan): Promise<void> {
  const data = { ...plan, updatedAt: Date.now() };
  setLocal(`sales_${userId}`, data);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'salesPlans', 'current');
      await setDoc(docRef, data, { merge: true });
    } catch (err) {
      console.warn('Failed to save sales plan to Firestore:', err);
    }
  }

  updateBusinessMemory(userId, {
    sales: `Pipeline has ${plan.pipelineLeads.length} leads across active stages.`
  }).catch(() => {});
}

export function generateInitialSalesPlan(memory: BusinessMemory): SalesPlan {
  const name = memory.businessName || 'StratIQ';
  const target = memory.targetCustomer || 'Early-Stage Founders & Agency Operators';
  const problem = memory.problem || 'struggling with startup execution chaos';

  return {
    userId: memory.userId,
    businessName: name,
    idealCustomerProfile: target,
    salesProposition: `${name} provides an intelligent AI co-founder that takes founders from raw concept to validated MVP and paying customers in 30 days.`,
    leadSources: [
      'LinkedIn advanced searches targeting founders who launched within the last 90 days',
      'Recently funded startups on Crunchbase and Wellfound',
      'Communities like Indie Hackers, Twitter Build-In-Public, and Reddit r/SaaS',
      'Inbound signups requesting our 30-Day Launch Checklist lead magnet'
    ],
    outreachStrategy: 'Value-first, low-friction messaging. Never pitch immediately. Offer a helpful diagnosis or customized 60-second video audit addressing their specific public friction point.',
    discoveryQuestions: [
      'What is your #1 priority milestone for this quarter?',
      'How are you currently managing your product roadmap and feature priorities?',
      'What has been the biggest bottleneck preventing you from launching faster?',
      'If you could automate or streamline one part of your venture building workflow, what would it be?'
    ],
    salesScript: {
      opening: `Hi [Name], I came across your venture [Company] and noticed you're currently working on [Specific Workflow]. As a fellow builder, I was really impressed by your focus on [Specific Feature].`,
      discovery: `I'm curious—how are you currently prioritizing what to build next? A lot of founders we talk with find that balancing customer feedback with rapid dev sprints gets chaotic very quickly.`,
      pitch: `We built ${name} specifically to solve that. It acts as your 24/7 AI co-founder, generating your MVP scope, PRD, customer interview questions, and 30-day marketing plans in minutes.`,
      handlingObjection: `I completely understand that you're busy right now. That's actually why we designed it to deliver value in under 10 minutes—it eliminates 20 hours of manual document writing every sprint.`,
      nextSteps: `Would you be open to a 5-minute loom video walkthrough or a complimentary guest access pass to test it on your current venture?`
    },
    objectionHandling: [
      {
        objection: '"We don\'t have the budget right now."',
        reframing: 'StratIQ starts at $29/mo—less than a single team lunch or 15 minutes of consultant billing.',
        response: 'Totally understand being lean. We offer a 14-day free trial so you can generate your full PRD and MVP scope without spending a dime.'
      },
      {
        objection: '"We already use ChatGPT."',
        reframing: 'ChatGPT is a generalist text tool; StratIQ is a persistent venture workspace.',
        response: 'ChatGPT doesn\'t remember your 12-stage roadmap, sync your customer interviews, or generate exportable PRDs tied directly to your launch checklist. StratIQ does.'
      },
      {
        objection: '"I need to talk to my co-founder."',
        reframing: 'Collaboration is supported directly in the workspace.',
        response: 'Great! Let me send you our 1-page executive summary and a team invite link so you both can explore it together.'
      }
    ],
    followUpSequence: [
      {
        stepNumber: 1,
        timing: '2 days after initial message',
        subject: 'Quick resource for [Company]',
        body: `Hi [Name], following up on my previous note. Thought you might find our free 30-Day Startup Launch Checklist helpful for [Company]. Let me know what you think!`
      },
      {
        stepNumber: 2,
        timing: '5 days after initial message',
        subject: 'Idea for your MVP scope',
        body: `Hi [Name], was thinking about [Company] today. We just published a teardown on how founders in your space prioritize Must-Have vs Nice-to-Have features. Worth a 2-minute skim?`
      },
      {
        stepNumber: 3,
        timing: '9 days after initial message',
        subject: 'Permission to close your file?',
        body: `Hi [Name], totally understand your hands are full building [Company]. I'll pause follow-ups for now, but whenever you're ready to accelerate your launch roadmap, we're here to help!`
      }
    ],
    closingCTA: 'Activate 14-Day Free Access with Zero Risk',
    pipelineLeads: [
      {
        id: 'lead_1',
        contactName: 'Alex Rivera',
        company: 'CloudSync Studio',
        emailOrSocial: 'alex@cloudsync.example.com',
        stage: 'Qualified',
        dealValue: '$79/mo',
        notes: 'Needs PRD generator and 30-day marketing calendar for upcoming seed round.',
        lastContactDate: new Date(Date.now() - 86400000).toISOString().split('T')[0]
      },
      {
        id: 'lead_2',
        contactName: 'Sarah Chen',
        company: 'HealthTech Pulse',
        emailOrSocial: 'sarah.chen@linkedin.example',
        stage: 'Contacted',
        dealValue: '$29/mo',
        notes: 'Reached out on LinkedIn regarding customer discovery interview questions.',
        lastContactDate: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0]
      }
    ],
    updatedAt: Date.now()
  };
}

export const loadSales = loadSalesPlan;
export const saveSales = saveSalesPlan;
export const generateInitialSales = generateInitialSalesPlan;

// =========================================================================
// 10. BUSINESS DOCUMENTS GENERATOR PERSISTENCE & TEMPLATES
// =========================================================================

export async function loadUserDocuments(userId: string): Promise<GeneratedBusinessDocument[]> {
  const local = getLocal<GeneratedBusinessDocument[]>(`docs_${userId}`) || [];
  if (userId && userId !== 'anonymous') {
    try {
      const colRef = collection(db, 'users', userId, 'documents');
      const snap = await getDocs(colRef);
      const remoteList = snap.docs.map(d => ({ ...d.data(), id: d.id } as GeneratedBusinessDocument));
      if (remoteList.length > 0) {
        setLocal(`docs_${userId}`, remoteList);
        return remoteList.sort((a, b) => b.updatedAt - a.updatedAt);
      }
    } catch (err) {
      console.warn('Failed to load user documents from Firestore:', err);
    }
  }
  return local.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveUserDocument(userId: string, document: GeneratedBusinessDocument): Promise<void> {
  const list = await loadUserDocuments(userId);
  const existingIdx = list.findIndex(d => d.id === document.id);
  let updatedList: GeneratedBusinessDocument[];

  const docToSave = { ...document, updatedAt: Date.now() };

  if (existingIdx >= 0) {
    updatedList = [...list];
    updatedList[existingIdx] = docToSave;
  } else {
    updatedList = [docToSave, ...list];
  }

  setLocal(`docs_${userId}`, updatedList);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'documents', document.id);
      await setDoc(docRef, docToSave, { merge: true });
    } catch (err) {
      console.warn('Failed to save document to Firestore:', err);
    }
  }
}

export async function deleteUserDocument(userId: string, docId: string): Promise<void> {
  const list = await loadUserDocuments(userId);
  const filtered = list.filter(d => d.id !== docId);
  setLocal(`docs_${userId}`, filtered);

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'documents', docId);
      await deleteDoc(docRef);
    } catch (err) {
      console.warn('Failed to delete document from Firestore:', err);
    }
  }
}

export function generateBusinessDocumentContent(
  category: BusinessDocumentCategory,
  docType: string,
  memory: BusinessMemory
): { title: string; content: string } {
  const name = memory.businessName || 'Your Venture';
  const target = memory.targetCustomer || 'Target audience';
  const problem = memory.problem || 'Significant operational friction and inefficiency';
  const solution = memory.solution || 'An integrated, intelligent workflow engine';
  const pricing = memory.pricing || '$29–$79/month';

  let title = `${name} — ${docType}`;
  let content = '';

  switch (docType) {
    case 'Executive Summary':
      content = `# Executive Summary: ${name}
**Date:** ${new Date().toLocaleDateString()}
**Founder / Sponsor:** StratIQ Workspace

## 1. Company Overview
${name} is strategically positioned within the ${memory.industry || 'Technology'} sector to deliver modern, automated solutions for ${target}.

## 2. The Problem
${target} currently suffers from ${problem}. Existing market alternatives are fragmented, expensive, and slow to deliver actionable value.

## 3. The Solution
${name} provides ${solution}. By combining high operational velocity with intuitive UX, it reduces workflow friction by over 70%.

## 4. Market Opportunity & Target Audience
- **Target Customer Segment:** ${target}
- **Market Geography:** North America & Global English-speaking markets
- **Pricing Anchor:** ${pricing}

## 5. Traction & Growth Milestones
- Completed 12-Stage Strategic Roadmap & Initial Validation
- MVP feature scope locked with core Must-Have specifications
- Customer discovery interviews underway to substantiate pricing elasticity

---
*Generated via StratIQ Business Documents Generator.*`;
      break;

    case 'One-Page Business Plan':
      content = `# One-Page Business Plan: ${name}

### 1. Value Proposition
${name} helps ${target} solve ${problem} using ${solution}.

### 2. Customer Problem
- Frustration with legacy manual processes
- Lack of integrated, affordable tooling
- Wasted hours on repetitive operational overhead

### 3. Solution & Core Features
- Core automated workflow engine
- Real-time milestone tracker and exportable deliverables
- 24/7 strategic decision guidance

### 4. Revenue Model
- **Starter Tier:** $29/mo (solo builders)
- **Growth Tier:** $79/mo (growing teams)
- **Annual Discount:** 20% discount on upfront annual payment

### 5. Go-To-Market Strategy
- Direct outreach on LinkedIn & Twitter to early adopters
- High-value 30-day launch checklist lead magnet
- Product Hunt launch campaign

---
*CONFIDENTIAL & PROPRIETARY — ${name}*`;
      break;

    case 'Sales Proposal':
      content = `# Strategic Partnership Proposal
**Client / Partner:** Prospective Customer
**Prepared By:** ${name} Founding Team
**Support Email:** stratiq.support@gmail.com

---

### Executive Overview
Thank you for discussing your business goals with us. This proposal outlines how ${name} can directly address your operational challenges regarding ${problem}.

### Proposed Scope of Work & Deliverables
1. **Full Platform Onboarding:** Setup and configuration of your dedicated workspace.
2. **Workflow Automation Engine:** Streamlining your core daily processes to save an estimated 10+ hours per week.
3. **Dedicated Strategic Guidance:** Priority feature access and direct support channel.

### Investment & Terms
- **Implementation Fee:** Waived for pilot cohort
- **Monthly Subscription:** ${pricing}
- **Guarantee:** 14-Day 100% Satisfaction Guarantee

### Acceptance & Next Steps
To accept this proposal, reply to this document or contact us directly at stratiq.support@gmail.com to activate your workspace access.`;
      break;

    case 'Cold Email Sequence':
      content = `# Cold Outreach Email Sequence for ${name}

## Email 1: The Specific Observation (Day 1)
**Subject:** Quick question about [Problem area at Company]

Hi [First Name],

I noticed you're currently leading [Function] at [Company]. Given your focus on [Goal], I was curious how your team is currently handling ${problem.toLowerCase().slice(0, 60)}?

We recently built a lightweight tool called ${name} that automates this workflow in under 10 minutes.

Open to a 60-second video demo showing how it works?

Best,
[Your Name]
Founder, ${name}

---

## Email 2: The Value Teardown (Day 4)
**Subject:** Idea for [Company]'s workflow

Hi [First Name],

Following up on my previous note. We put together a short breakdown of how companies like yours eliminate ${problem.toLowerCase().slice(0, 50)} without expensive consultants.

Would love to share the link if you're interested?

Best,
[Your Name]

---

## Email 3: The Friendly Breakup (Day 8)
**Subject:** Closing your file?

Hi [First Name],

I assume your hands are full with other priorities right now. I won't follow up further, but feel free to reach out whenever you're looking to streamline [Problem area]!

Cheers,
[Your Name]`;
      break;

    case 'SOP Draft':
      content = `# Standard Operating Procedure (SOP)
**Title:** Customer Support & Onboarding SLA
**Organization:** ${name}
**Version:** 1.0 (Draft)

## 1. Purpose
To ensure every user who requests assistance via stratiq.support@gmail.com or in-app feedback receives an actionable, friendly resolution in under 24 hours.

## 2. Scope
Applies to all inbound technical issues, feature questions, and billing inquiries.

## 3. Procedure
1. **Acknowledge:** Send a personalized confirmation within 2 hours of receipt.
2. **Diagnose:** Replicate the issue in test environment; review user Firebase UID logs if necessary.
3. **Resolve or Escalate:** If resolution is immediate, provide step-by-step instructions with screenshots.
4. **Follow Up:** Re-open ticket 48 hours later to verify that user is unblocked and satisfied.

## 4. Escalation Path
- Urgent billing or account access issues: Escalate to Founder immediately.`;
      break;

    default:
      content = `# ${docType}: ${name}
**Category:** ${category}
**Prepared For:** ${target}
**Date Generated:** ${new Date().toLocaleDateString()}

## 1. Strategic Context
${name} is engineered to address ${problem} by providing ${solution}.

## 2. Key Objectives
- Maximize efficiency and operational clarity
- Eliminate redundant manual labor
- Deliver measurable value to stakeholders

## 3. Details & Action Plan
This document provides the foundational guidance for ${docType.toLowerCase()}. Review each section, adjust specific parameters to match your current operational sprint, and export as PDF or Markdown when complete.

---
*StratIQ Venture Documents Hub • Support: stratiq.support@gmail.com*`;
  }

  return { title, content };
}

export const loadBusinessDocuments = loadUserDocuments;

export async function saveBusinessDocuments(userId: string, docs: GeneratedBusinessDocument[]): Promise<void> {
  setLocal(`docs_${userId}`, docs);
  if (userId && userId !== 'anonymous') {
    for (const doc of docs) {
      await saveUserDocument(userId, doc);
    }
  }
}

export function generateInitialDocuments(memory: BusinessMemory): GeneratedBusinessDocument[] {
  const docTypes: Array<{ cat: BusinessDocumentCategory; type: string; id: string }> = [
    { cat: 'Business', type: 'Executive Summary', id: 'nda' },
    { cat: 'Operations', type: 'Operating Agreement Checklist', id: 'operating' },
    { cat: 'Sales', type: 'Customer Pilot Agreement', id: 'pilot' },
    { cat: 'Marketing', type: 'Brand & IP Ownership Confirmation', id: 'ip' }
  ];
  return docTypes.map(dt => {
    const gen = generateBusinessDocumentContent(dt.cat, dt.type, memory);
    return {
      id: dt.id,
      userId: memory.userId,
      category: dt.cat,
      docType: dt.type,
      title: gen.title,
      content: gen.content,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  });
}

// =========================================================================
// 11. PHASE 2 OVERALL REAL PROGRESS CALCULATION
// =========================================================================

export async function calculatePhase2Progress(userId: string): Promise<Phase2ProgressSummary> {
  const [mvp, discovery, brand, website, marketing, sales, docs] = await Promise.all([
    loadMVP(userId),
    loadCustomerDiscovery(userId),
    loadBrand(userId),
    loadWebsitePlan(userId),
    loadMarketingPlan(userId),
    loadSalesPlan(userId),
    loadUserDocuments(userId)
  ]);

  // MVP score: based on whether MVP is created, features defined, and tasks created
  let mvpScore = 0;
  if (mvp) {
    mvpScore += 40;
    if (mvp.features && mvp.features.length >= 3) mvpScore += 30;
    if ((mvp.taskCountCreated || 0) > 0) mvpScore += 30;
  }

  // Customer validation score: based on hypotheses, interview questions, and interviews logged
  let discScore = 0;
  if (discovery) {
    if (discovery.hypotheses?.length > 0) discScore += 25;
    if (discovery.interviewQuestions?.length > 0) discScore += 25;
    const completedInterviews = discovery.interviews?.filter(i => i.status === 'Completed').length || 0;
    discScore += Math.min(50, completedInterviews * 10);
  }

  // Brand score: based on completed brand fields
  let brandScore = 0;
  if (brand) {
    if (brand.tagline) brandScore += 20;
    if (brand.positioning) brandScore += 20;
    if (brand.brandVoice?.length > 0) brandScore += 20;
    if (brand.colorPalette?.length > 0) brandScore += 20;
    if (brand.logoPrompt) brandScore += 20;
  }

  // Website score: based on pages and homepage copy
  let webScore = 0;
  if (website) {
    if (website.pages?.length >= 3) webScore += 30;
    if (website.homepageCopy?.heroHeadline) webScore += 35;
    if (website.homepageCopy?.features?.length > 0) webScore += 35;
  }

  // Marketing score: based on channels, pillars, calendar items
  let mktScore = 0;
  if (marketing) {
    if (marketing.recommendedChannels?.length > 0) mktScore += 30;
    if (marketing.contentPillars?.length > 0) mktScore += 20;
    const readyItems = marketing.contentCalendar?.filter(c => c.status === 'Ready' || c.status === 'Published').length || 0;
    mktScore += Math.min(50, readyItems * 5);
  }

  // Sales score: based on script, objection handling, pipeline leads
  let salesScore = 0;
  if (sales) {
    if (sales.salesScript?.opening) salesScore += 25;
    if (sales.objectionHandling?.length > 0) salesScore += 25;
    if (sales.followUpSequence?.length > 0) salesScore += 25;
    if (sales.pipelineLeads?.length > 0) salesScore += 25;
  }

  // Documents score: based on saved documents
  const docScore = Math.min(100, (docs?.length || 0) * 20);

  return {
    mvp: Math.min(100, Math.max(0, mvpScore)),
    customerValidation: Math.min(100, Math.max(0, discScore)),
    brand: Math.min(100, Math.max(0, brandScore)),
    website: Math.min(100, Math.max(0, webScore)),
    marketing: Math.min(100, Math.max(0, mktScore)),
    sales: Math.min(100, Math.max(0, salesScore)),
    documents: Math.min(100, Math.max(0, docScore))
  };
}
