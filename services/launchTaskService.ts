import { LaunchTask, LaunchTaskCategory, LaunchTaskStatus, TaskPriority } from '../types';
import { db } from '../lib/firebase';
import { collection, doc, getDocs, setDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore';

const LOCAL_STORAGE_KEY_PREFIX = 'stratiq_launch_tasks_';

export const LAUNCH_CATEGORIES: LaunchTaskCategory[] = [
  'Business Foundation',
  'Online Presence',
  'Brand',
  'Operations',
  'Marketing',
  'Sales',
  'Launch'
];

/**
 * Generates structured default launch checklist tasks for a venture
 */
export function getDefaultLaunchTasks(userId: string, ventureName: string = 'My Venture'): LaunchTask[] {
  const now = Date.now();
  const dayMs = 86400000;

  const rawTasks: Array<{ title: string; category: LaunchTaskCategory; priority: TaskPriority; daysDue: number; description: string }> = [
    // Business Foundation
    { title: 'Validate target customer problem with 5 discovery interviews', category: 'Business Foundation', priority: 'high', daysDue: 3, description: 'Interview target users to verify pain point severity before building.' },
    { title: 'Draft core Value Proposition and 1-Sentence Positioning', category: 'Business Foundation', priority: 'high', daysDue: 4, description: 'Clarify what you do, who it is for, and how you win against alternatives.' },
    { title: 'Finalize 3-tier pricing strategy and margin safety buffer', category: 'Business Foundation', priority: 'medium', daysDue: 6, description: 'Ensure unit economics support scalable customer acquisition.' },

    // Online Presence
    { title: 'Secure domain name and configure DNS records', category: 'Online Presence', priority: 'high', daysDue: 5, description: 'Claim the shortest .com or relevant TLD for your venture.' },
    { title: 'Publish high-converting landing page with hero copy & email capture', category: 'Online Presence', priority: 'high', daysDue: 9, description: 'Include clear call-to-action, trust signals, and benefit breakdown.' },
    { title: 'Set up Google Analytics / PostHog tracking and goal conversions', category: 'Online Presence', priority: 'medium', daysDue: 10, description: 'Track visitor traffic, page views, and signup conversion rates.' },

    // Brand
    { title: 'Define brand identity, color palette, and typography system', category: 'Brand', priority: 'medium', daysDue: 7, description: 'Create a consistent aesthetic across website, social, and assets.' },
    { title: 'Generate social media banners, favicon, and OpenGraph share card', category: 'Brand', priority: 'low', daysDue: 8, description: 'Ensure rich link previews on Twitter, LinkedIn, and messaging apps.' },
    { title: 'Craft 30-second elevator pitch and founder bio', category: 'Brand', priority: 'medium', daysDue: 8, description: 'Prepare compelling intro for investor/partner outreach.' },

    // Operations
    { title: 'Set up professional business email (Google Workspace / Zoho)', category: 'Operations', priority: 'high', daysDue: 4, description: 'Establish credibility with founder@yourdomain.com.' },
    { title: 'Configure payment gateway (Stripe / Razorpay) in live test mode', category: 'Operations', priority: 'high', daysDue: 11, description: 'Verify end-to-end checkout and receipt generation.' },
    { title: 'Publish Privacy Policy and Terms of Service pages', category: 'Operations', priority: 'high', daysDue: 11, description: 'Ensure legal compliance across user data collection and transactions.' },
    { title: 'Establish customer support channel and founder notification alerts', category: 'Operations', priority: 'medium', daysDue: 12, description: 'Connect Crisp, email routing, or Slack webhook for instant alerts.' },

    // Marketing
    { title: 'Create free lead magnet or interactive teaser tool', category: 'Marketing', priority: 'high', daysDue: 10, description: 'Incentivize early email signups and waitlist growth.' },
    { title: 'Draft 30-day build-in-public content calendar (X / LinkedIn)', category: 'Marketing', priority: 'medium', daysDue: 12, description: 'Schedule 3-5 weekly high-value posts documenting your build process.' },
    { title: 'Compile directory listing submissions (BetaList, LaunchingNext)', category: 'Marketing', priority: 'low', daysDue: 13, description: 'Submit to early-adopter startup directories for initial backlinks.' },

    // Sales
    { title: 'Compile targeted list of 50 dream prospect leads', category: 'Sales', priority: 'high', daysDue: 8, description: 'Find specific buyers matching your Ideal Customer Profile.' },
    { title: 'Draft personalized cold email and LinkedIn connection scripts', category: 'Sales', priority: 'high', daysDue: 9, description: 'Focus on asking for feedback rather than aggressive hard-selling.' },
    { title: 'Conduct initial 10 outreach touches and log responses', category: 'Sales', priority: 'high', daysDue: 12, description: 'Track open rates, reply rates, and common objections.' },

    // Launch
    { title: 'Prepare Product Hunt launch draft (tagline, maker comment, media)', category: 'Launch', priority: 'high', daysDue: 13, description: 'Stage all assets for a midnight PT launch sequence.' },
    { title: 'Coordinate launch day support circle (30 founders & beta users)', category: 'Launch', priority: 'high', daysDue: 13, description: 'Prime your network to engage and give feedback on launch day.' },
    { title: 'Execute Launch Day War Room announcement sequence', category: 'Launch', priority: 'high', daysDue: 14, description: 'Broadcast across email list, LinkedIn, X, and community forums.' }
  ];

  return rawTasks.map((t, idx) => ({
    id: `task_${now}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
    userId,
    title: t.title,
    description: t.description,
    category: t.category,
    status: (idx < 2 ? 'completed' : idx === 2 ? 'in_progress' : 'todo') as LaunchTaskStatus,
    priority: t.priority,
    dueDate: new Date(now + t.daysDue * dayMs).toISOString().split('T')[0],
    createdAt: now - (10 - idx) * 3600000,
    completedAt: idx < 2 ? now - (5 - idx) * 3600000 : undefined
  }));
}

/**
 * Fetch launch tasks for user from Firestore with localStorage fallback
 */
export async function fetchLaunchTasks(userId: string, ventureName?: string): Promise<LaunchTask[]> {
  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;

  // 1. Try Firestore if authenticated
  if (userId && userId !== 'anonymous') {
    try {
      const colRef = collection(db, 'users', userId, 'tasks');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const tasks: LaunchTask[] = [];
        snap.forEach(doc => {
          tasks.push(doc.data() as LaunchTask);
        });
        tasks.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        localStorage.setItem(localKey, JSON.stringify(tasks));
        return tasks;
      }
    } catch (err) {
      console.warn('Firestore fetchLaunchTasks failed, checking local cache:', err);
    }
  }

  // 2. Check local storage cache
  try {
    const raw = localStorage.getItem(localKey);
    if (raw) {
      const parsed: LaunchTask[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error reading cached launch tasks:', e);
  }

  // 3. Generate default launch tasks if empty
  const defaults = getDefaultLaunchTasks(userId, ventureName);
  try {
    localStorage.setItem(localKey, JSON.stringify(defaults));
    if (userId && userId !== 'anonymous') {
      batchSaveTasksToFirestore(userId, defaults);
    }
  } catch (e) {
    console.warn('Failed saving initial defaults:', e);
  }

  return defaults;
}

/**
 * Batch saves tasks into Firestore
 */
async function batchSaveTasksToFirestore(userId: string, tasks: LaunchTask[]): Promise<void> {
  if (!userId || userId === 'anonymous') return;
  try {
    const batch = writeBatch(db);
    tasks.forEach(task => {
      const ref = doc(db, 'users', userId, 'tasks', task.id);
      batch.set(ref, {
        ...task,
        updatedAt: serverTimestamp()
      }, { merge: true });
    });
    await batch.commit();
  } catch (err) {
    console.warn('Firestore batchSaveTasksToFirestore failed:', err);
  }
}

/**
 * Save / Update a single task in Firestore & localStorage
 */
export async function saveLaunchTask(userId: string, task: LaunchTask, allTasks: LaunchTask[]): Promise<LaunchTask[]> {
  const updatedList = allTasks.some(t => t.id === task.id)
    ? allTasks.map(t => (t.id === task.id ? { ...task, updatedAt: Date.now() } : t))
    : [...allTasks, { ...task, createdAt: Date.now(), updatedAt: Date.now() }];

  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;
  try {
    localStorage.setItem(localKey, JSON.stringify(updatedList));
  } catch (e) {
    console.warn('Local storage save failed:', e);
  }

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'tasks', task.id);
      await setDoc(docRef, {
        ...task,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.warn('Firestore saveLaunchTask failed:', err);
    }
  }

  return updatedList;
}

/**
 * Toggle task completion status
 */
export async function toggleTaskCompletion(userId: string, taskId: string, allTasks: LaunchTask[]): Promise<LaunchTask[]> {
  const target = allTasks.find(t => t.id === taskId);
  if (!target) return allTasks;

  const nextStatus: LaunchTaskStatus = target.status === 'completed' ? 'todo' : 'completed';
  const updatedTask: LaunchTask = {
    ...target,
    status: nextStatus,
    completedAt: nextStatus === 'completed' ? Date.now() : undefined,
    updatedAt: Date.now()
  };

  return saveLaunchTask(userId, updatedTask, allTasks);
}

/**
 * Delete a launch task
 */
export async function deleteLaunchTask(userId: string, taskId: string, allTasks: LaunchTask[]): Promise<LaunchTask[]> {
  const filtered = allTasks.filter(t => t.id !== taskId);
  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;
  try {
    localStorage.setItem(localKey, JSON.stringify(filtered));
  } catch (e) {
    console.warn('Local storage delete failed:', e);
  }

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'tasks', taskId);
      await deleteDoc(docRef);
    } catch (err) {
      console.warn('Firestore deleteLaunchTask failed:', err);
    }
  }

  return filtered;
}

/**
 * Calculates progress statistics from actual task state
 */
export function calculateLaunchProgress(tasks: LaunchTask[]): {
  total: number;
  completed: number;
  percentage: number;
  remaining: number;
  highPriorityCount: number;
} {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const remaining = total - completed;
  const highPriorityCount = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;

  return { total, completed, percentage, remaining, highPriorityCount };
}

/**
 * Group tasks by category
 */
export function groupTasksByCategory(tasks: LaunchTask[]): Record<LaunchTaskCategory, LaunchTask[]> {
  const groups: Record<LaunchTaskCategory, LaunchTask[]> = {
    'Business Foundation': [],
    'Online Presence': [],
    'Brand': [],
    'Operations': [],
    'Marketing': [],
    'Sales': [],
    'Launch': []
  };

  tasks.forEach(t => {
    if (groups[t.category]) {
      groups[t.category].push(t);
    } else {
      groups['Launch'].push(t);
    }
  });

  return groups;
}
