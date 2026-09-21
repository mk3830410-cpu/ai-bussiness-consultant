import { FounderDecision } from '../types';
import { db } from '../lib/firebase';
import { collection, doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

const LOCAL_STORAGE_KEY_PREFIX = 'stratiq_decisions_';

/**
 * Fetch founder decisions from Firestore with localStorage fallback
 */
export async function fetchFounderDecisions(userId: string): Promise<FounderDecision[]> {
  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;

  // 1. Try Firestore if authenticated
  if (userId && userId !== 'anonymous') {
    try {
      const colRef = collection(db, 'users', userId, 'decisions');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const list: FounderDecision[] = [];
        snap.forEach(d => list.push(d.data() as FounderDecision));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        localStorage.setItem(localKey, JSON.stringify(list));
        return list;
      }
    } catch (e) {
      console.warn('Firestore fetchFounderDecisions failed:', e);
    }
  }

  // 2. Local storage cache
  try {
    const raw = localStorage.getItem(localKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Local storage decisions read error:', e);
  }

  // 3. Defaults if brand new
  const now = Date.now();
  const sampleDecisions: FounderDecision[] = [
    {
      id: `dec_${now}_1`,
      userId,
      decision: 'Selected B2B Subscription Model over One-Time Fee',
      reason: 'Predictable recurring revenue supports ongoing development and higher LTV.',
      date: new Date(now - 3 * 86400000).toISOString().split('T')[0],
      status: 'Decided',
      notes: 'Initial test at $49/mo baseline with 2 months free on annual.',
      createdAt: now - 3 * 86400000
    },
    {
      id: `dec_${now}_2`,
      userId,
      decision: 'Target Independent Founders Before Enterprise Teams',
      reason: 'Shorter sales cycle and immediate qualitative feedback loop.',
      date: new Date(now - 1 * 86400000).toISOString().split('T')[0],
      status: 'Testing',
      notes: 'Running 5 validation interviews this week.',
      createdAt: now - 1 * 86400000
    }
  ];

  try {
    localStorage.setItem(localKey, JSON.stringify(sampleDecisions));
  } catch {}

  return sampleDecisions;
}

/**
 * Save / Update a decision
 */
export async function saveFounderDecision(
  userId: string,
  decision: FounderDecision,
  allDecisions: FounderDecision[]
): Promise<FounderDecision[]> {
  const updatedList = allDecisions.some(d => d.id === decision.id)
    ? allDecisions.map(d => (d.id === decision.id ? decision : d))
    : [decision, ...allDecisions];

  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;
  try {
    localStorage.setItem(localKey, JSON.stringify(updatedList));
  } catch (e) {
    console.warn('Local storage save decision failed:', e);
  }

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'decisions', decision.id);
      await setDoc(docRef, {
        ...decision,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore saveFounderDecision failed:', e);
    }
  }

  return updatedList;
}

/**
 * Delete a decision
 */
export async function deleteFounderDecision(
  userId: string,
  decisionId: string,
  allDecisions: FounderDecision[]
): Promise<FounderDecision[]> {
  const filtered = allDecisions.filter(d => d.id !== decisionId);
  const localKey = `${LOCAL_STORAGE_KEY_PREFIX}${userId}`;
  try {
    localStorage.setItem(localKey, JSON.stringify(filtered));
  } catch (e) {
    console.warn('Local storage delete decision failed:', e);
  }

  if (userId && userId !== 'anonymous') {
    try {
      const docRef = doc(db, 'users', userId, 'decisions', decisionId);
      await deleteDoc(docRef);
    } catch (e) {
      console.warn('Firestore deleteFounderDecision failed:', e);
    }
  }

  return filtered;
}
