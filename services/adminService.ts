import { auth } from '../lib/firebase';
import { getBackendApiUrl } from './subscriptionService';

export interface AdminStats {
  totalUsers: number;
  proUsersCount: number;
  teamUsersCount: number;
  activeSubscriptions: number;
  cancelledSubscriptions: number;
  totalFeedback: number;
  systemStatus: string;
  razorpayConfigured: boolean;
  timestamp: string;
}

export interface AdminUserItem {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: string;
  plan: string;
  status: string;
  createdAt: string | null;
  lastLoginAt: string | null;
}

export interface AdminFeedbackItem {
  id: string;
  userId: string;
  userEmail: string;
  displayName: string;
  rating: number;
  category: string;
  comment: string;
  businessName: string;
  createdAt: string | null;
}

/**
 * Checks if the currently signed-in user has server-side admin clearance
 */
export async function checkAdminAccess(): Promise<{ isAdmin: boolean; email?: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser) return { isAdmin: false };

  try {
    const idToken = await currentUser.getIdToken();
    const apiUrl = getBackendApiUrl();

    const response = await fetch(`${apiUrl}/api/admin/check-access`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return { isAdmin: !!data.isAdmin, email: data.email };
    }
    return { isAdmin: false };
  } catch (err) {
    console.warn('[StratIQ Admin] Access check failed:', err);
    return { isAdmin: false };
  }
}

/**
 * Fetches admin overview metrics from backend
 */
export async function fetchAdminOverview(): Promise<AdminStats | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;

  try {
    const idToken = await currentUser.getIdToken();
    const apiUrl = getBackendApiUrl();

    const response = await fetch(`${apiUrl}/api/admin/overview`, {
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return data.stats as AdminStats;
    }
    return null;
  } catch (err) {
    console.warn('[StratIQ Admin] Could not fetch overview:', err);
    return null;
  }
}

/**
 * Fetches safe account-level user directory from backend
 */
export async function fetchAdminUsers(): Promise<AdminUserItem[]> {
  const currentUser = auth.currentUser;
  if (!currentUser) return [];

  try {
    const idToken = await currentUser.getIdToken();
    const apiUrl = getBackendApiUrl();

    const response = await fetch(`${apiUrl}/api/admin/users`, {
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return (data.users || []) as AdminUserItem[];
    }
    return [];
  } catch (err) {
    console.warn('[StratIQ Admin] Could not fetch users:', err);
    return [];
  }
}

/**
 * Fetches user feedback items from backend
 */
export async function fetchAdminFeedback(): Promise<AdminFeedbackItem[]> {
  const currentUser = auth.currentUser;
  if (!currentUser) return [];

  try {
    const idToken = await currentUser.getIdToken();
    const apiUrl = getBackendApiUrl();

    const response = await fetch(`${apiUrl}/api/admin/feedback`, {
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return (data.feedback || []) as AdminFeedbackItem[];
    }
    return [];
  } catch (err) {
    console.warn('[StratIQ Admin] Could not fetch feedback:', err);
    return [];
  }
}
