/**
 * StratIQ Privacy-Conscious Product Analytics
 * Tracks high-level product actions without transmitting passwords,
 * tokens, Razorpay secrets, payment credentials, or sensitive business text.
 */

export type AnalyticsEventType = 
  | 'signup'
  | 'login'
  | 'strategy_created'
  | 'analysis_completed'
  | 'mvp_created'
  | 'customer_added'
  | 'brand_created'
  | 'website_plan_created'
  | 'marketing_plan_created'
  | 'sales_plan_created'
  | 'document_created'
  | 'task_completed'
  | 'launch_started'
  | 'launch_completed'
  | 'ai_advisor_used'
  | 'upgrade_clicked'
  | 'view_pricing'
  | 'upgrade_modal_opened'
  | 'upgrade_cta_clicked'
  | 'plan_selected'
  | 'checkout_started'
  | 'checkout_succeeded'
  | 'checkout_failed'
  | 'subscription_started'
  | 'subscription_activated'
  | 'subscription_cancelled'
  | 'export_created';

export interface AnalyticsEventParams {
  category?: string;
  label?: string;
  value?: number;
  mode?: string;
  stage?: string;
  plan?: string;
  source?: string;
}

// Deduplication guard to avoid duplicate events on rapid re-renders
const recentEvents = new Map<string, number>();

export const trackProductEvent = (
  eventName: AnalyticsEventType, 
  params: AnalyticsEventParams = {}
): void => {
  if (typeof window === 'undefined') return;

  const dedupKey = `${eventName}_${params.label || ''}_${params.stage || ''}`;
  const now = Date.now();
  const lastTime = recentEvents.get(dedupKey);

  // Debounce identical events within 1.5 seconds
  if (lastTime && now - lastTime < 1500) {
    return;
  }
  recentEvents.set(dedupKey, now);

  // Clean payload: exclude any undefined values or overly large payloads
  const payload: Record<string, string | number | boolean> = {
    event_category: params.category || 'product',
  };

  if (params.label) payload.event_label = String(params.label).slice(0, 100);
  if (params.value !== undefined) payload.value = Number(params.value);
  if (params.mode) payload.mode = String(params.mode);
  if (params.stage) payload.stage = String(params.stage);
  if (params.plan) payload.plan = String(params.plan);
  if (params.source) payload.source = String(params.source);

  // Google Analytics / GTag dispatch if available
  if ((window as any).gtag) {
    try {
      (window as any).gtag('event', eventName, payload);
    } catch {}
  }

  // Developer mode telemetry logging
  if (import.meta.env.DEV) {
    console.debug(`[StratIQ Analytics] ${eventName}`, payload);
  }
};

// Backward-compatible wrapper for legacy trackEvent calls
export const trackEvent = (action: string, category: string, label?: string, value?: number) => {
  trackProductEvent(action as AnalyticsEventType, {
    category,
    label,
    value,
  });
};

// Conversion funnel tracking helpers
export const trackViewPricing = (source: string = 'app'): void => {
  trackProductEvent('view_pricing', { source, category: 'monetization' });
};

export const trackUpgradeModalOpened = (featureName: string, source?: string): void => {
  trackProductEvent('upgrade_modal_opened', { 
    label: featureName, 
    source: source || 'feature_gate', 
    category: 'monetization' 
  });
};

export const trackUpgradeCtaClicked = (featureName: string, plan: string = 'pro'): void => {
  trackProductEvent('upgrade_cta_clicked', { 
    label: featureName, 
    plan, 
    category: 'monetization' 
  });
};

export const trackPlanSelected = (plan: string): void => {
  trackProductEvent('plan_selected', { plan, category: 'monetization' });
};

export const trackCheckoutStarted = (plan: string): void => {
  trackProductEvent('checkout_started', { plan, category: 'monetization' });
};

export const trackCheckoutSucceeded = (plan: string): void => {
  trackProductEvent('checkout_succeeded', { plan, category: 'monetization' });
};

export const trackCheckoutFailed = (plan: string, reason?: string): void => {
  trackProductEvent('checkout_failed', { plan, label: reason, category: 'monetization' });
};

