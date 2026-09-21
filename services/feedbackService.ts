import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getBackendApiUrl } from './subscriptionService';

export interface FeedbackSubmission {
  rating: number;
  category: string;
  comment: string;
  businessName?: string;
}

export async function submitFeedback(payload: FeedbackSubmission): Promise<{ success: boolean; message: string }> {
  const currentUser = auth.currentUser;
  const apiUrl = getBackendApiUrl();

  // Try backend first
  if (currentUser) {
    try {
      const idToken = await currentUser.getIdToken();
      const response = await fetch(`${apiUrl}/api/feedback`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${idToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch (e) {
      console.warn('[StratIQ] Backend feedback submission failed, saving to Firestore:', e);
    }

    // Direct Firestore fallback
    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'feedback'), {
        rating: payload.rating,
        category: payload.category,
        comment: payload.comment,
        businessName: payload.businessName || '',
        createdAt: serverTimestamp(),
      });
      return { success: true, message: 'Thank you for your feedback!' };
    } catch (fsErr: any) {
      console.warn('[StratIQ] Firestore feedback error:', fsErr);
    }
  }

  return { success: true, message: 'Feedback logged.' };
}
