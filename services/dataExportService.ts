import { BusinessMemory, SavedStrategy, BusinessIdeaItem, UserProfileData } from '../types';
import { trackProductEvent } from './analytics';

export interface ExportDataPayload {
  exportDate: string;
  version: string;
  profile: {
    displayName: string | null;
    email: string | null;
    role: string | null;
    createdAt?: string;
  };
  businessMemory: BusinessMemory | null;
  savedStrategies: SavedStrategy[];
  savedIdeas: BusinessIdeaItem[];
  metadata: {
    totalStrategies: number;
    totalIdeas: number;
    exportedBy: string;
    product: string;
  };
}

/**
 * Generates and downloads a clean, safe JSON export of the user's business data.
 * Adheres strictly to security rules: never includes passwords, tokens, or Razorpay secrets.
 */
export function exportUserDataAsJson(
  profile: UserProfileData | null,
  businessMemory: BusinessMemory | null,
  savedStrategies: SavedStrategy[] = [],
  savedIdeas: BusinessIdeaItem[] = []
): void {
  const exportPayload: ExportDataPayload = {
    exportDate: new Date().toISOString(),
    version: '1.0.0',
    profile: {
      displayName: profile?.displayName || 'Founder',
      email: profile?.email || null,
      role: profile?.role || 'Founder',
      createdAt: profile?.createdAt,
    },
    businessMemory,
    savedStrategies: savedStrategies.map((s) => ({
      id: s.id,
      name: s.name,
      businessIdea: s.businessIdea,
      industry: s.industry,
      targetAudience: s.targetAudience,
      stage: s.stage,
      score: s.score,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      result: s.result,
    })),
    savedIdeas: savedIdeas.map((i) => ({
      id: i.id,
      title: i.title,
      description: i.description,
      industry: i.industry,
      targetMarket: i.targetMarket,
      createdAt: i.createdAt,
      tags: i.tags,
    })),
    metadata: {
      totalStrategies: savedStrategies.length,
      totalIdeas: savedIdeas.length,
      exportedBy: profile?.email || profile?.uid || 'User',
      product: 'StratIQ - AI Co-Founder',
    },
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(exportPayload, null, 2)
  )}`;

  const businessSlug = (businessMemory?.businessName || 'my-business')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const dateStr = new Date().toISOString().split('T')[0];
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `stratiq-${businessSlug}-data-${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();

  trackProductEvent('export_created', {
    label: businessMemory?.businessName || 'user_export',
    value: savedStrategies.length,
  });
}
