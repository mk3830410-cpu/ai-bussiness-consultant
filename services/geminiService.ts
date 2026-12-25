import { AnalysisMode, AnalysisResult } from '../types';
import { auth } from './authService';
import { UserUsage } from '../subscriptionConfig';

export type StrategyResponse = Extract<AnalysisResult, { executiveSummary?: string; ideaValidation: { score: number; justification: string; suggestions: string[] } }>;
export type MarketPulseResponse = Extract<AnalysisResult, { marketSummary: string }>;
export type QuickResponse = Extract<AnalysisResult, { keyStrategies: string[] }>;
export type VisualAnalysisResponse = Extract<AnalysisResult, { analysis: string }>;

export interface ApiEntitlementError extends Error {
  statusCode?: number;
  code?: string;
  requiredPlan?: 'pro' | 'team' | 'enterprise';
}

export interface StrategyApiResponse {
  result: AnalysisResult;
  usage?: UserUsage | null;
  remaining?: number | 'unlimited';
}

export interface AdvisorContextPayload {
  name?: string;
  idea?: string;
  industry?: string;
  stage?: string;
  targetMarket?: string;
  score?: number;
  strategy?: any;
  summary?: string;
  memorySummary?: string;
  openTasksSummary?: string;
}

export interface AdvisorStreamResult {
  content: string;
  usage?: UserUsage | null;
  remaining?: number | 'unlimited';
}

/**
 * Resolves the base URL for server-side Gemini proxy routes.
 * - Uses same-origin `/api/ai/*` during local development and hosted full-stack preview.
 * - Uses `VITE_API_URL` when deployed as a split frontend (e.g., Vercel -> Render).
 */
function getAiApiBaseUrl(): string {
  const configured = (import.meta as any).env?.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocalOrPreview =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.run.app');
    if (isLocalOrPreview) {
      return '';
    }
  }
  if (configured && typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  return '';
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    const err = new Error('Please sign in to run live AI analysis.') as ApiEntitlementError;
    err.statusCode = 401;
    err.code = 'AUTH_REQUIRED';
    throw err;
  }
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

function buildErrorFromResponse(status: number, data: any, fallbackMessage: string): ApiEntitlementError {
  const err = new Error(data?.message || fallbackMessage) as ApiEntitlementError;
  err.statusCode = status;
  err.code = data?.code;
  err.requiredPlan = data?.requiredPlan;
  return err;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Calls the server-side Gemini proxy (`POST /api/ai/analyze`) and returns both
 * the structured strategy output and authoritative updated usage when available.
 */
export const generateStrategyWithUsage = async (
  mode: AnalysisMode,
  inputText: string,
  image?: { b64: string; mimeType: string } | null
): Promise<StrategyApiResponse> => {
  const headers = await getAuthHeaders();
  const baseUrl = getAiApiBaseUrl();

  const response = await fetch(`${baseUrl}/api/ai/analyze`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      mode,
      inputText,
      image: image ? { b64: image.b64, mimeType: image.mimeType } : null,
    }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success || !payload?.result) {
    throw buildErrorFromResponse(
      response.status,
      payload,
      `Live AI strategy generation failed (HTTP ${response.status}).`
    );
  }

  return {
    result: payload.result as AnalysisResult,
    usage: payload.usage || null,
    remaining: payload.remaining,
  };
};

/**
 * Backward-compatible wrapper returning just the structured AnalysisResult.
 */
export const generateStrategy = async (
  mode: AnalysisMode,
  inputText: string,
  image?: { b64: string; mimeType: string } | null
): Promise<AnalysisResult> => {
  const { result } = await generateStrategyWithUsage(mode, inputText, image);
  return result;
};

/**
 * Generates an SVG monogram mark via the backend endpoint (or safe local SVG fallback if offline).
 */
export const generateLogoImage = async (prompt: string): Promise<string> => {
  const companyName = prompt.replace(/^.*?(?:for|of)\s+/i, '').trim().slice(0, 60) || prompt.trim().slice(0, 60) || 'StratIQ';
  try {
    const headers = await getAuthHeaders();
    const baseUrl = getAiApiBaseUrl();
    const response = await fetch(`${baseUrl}/api/ai/logo`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ companyName }),
    });
    if (response.ok) {
      const data = await response.json();
      if (data?.imageBase64) {
        return data.imageBase64 as string;
      }
    }
  } catch {
    // Non-critical visual monogram; fall through to deterministic escaped SVG mark
  }

  const initial = escapeXml((companyName.charAt(0) || 'S').toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6366f1"/>
        <stop offset="100%" stop-color="#a855f7"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" rx="48" fill="#0B0F19"/>
    <circle cx="200" cy="200" r="140" fill="url(#grad)" opacity="0.14"/>
    <circle cx="200" cy="200" r="115" stroke="url(#grad)" stroke-width="5" fill="none" opacity="0.85"/>
    <polygon points="200,95 295,250 105,250" fill="url(#grad)" opacity="0.18"/>
    <text x="200" y="245" font-family="Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="125" font-weight="800" fill="url(#grad)" text-anchor="middle">${initial}</text>
  </svg>`;
  return btoa(svg);
};

/**
 * Streams a live response from the server-side AI Co-Founder Advisor (`POST /api/ai/advisor`).
 */
export const askBusinessAdvisorStream = async (
  question: string,
  businessContext: AdvisorContextPayload | undefined,
  chatHistory: { role: 'user' | 'assistant'; content: string }[] = [],
  options: {
    onDelta?: (delta: string, fullText: string) => void;
    signal?: AbortSignal;
  } = {}
): Promise<AdvisorStreamResult> => {
  const headers = await getAuthHeaders();
  const baseUrl = getAiApiBaseUrl();

  const condensedSummary =
    businessContext?.summary ||
    businessContext?.strategy?.executiveSummary ||
    businessContext?.strategy?.marketSummary ||
    businessContext?.strategy?.ideaValidation?.justification ||
    '';

  const response = await fetch(`${baseUrl}/api/ai/advisor`, {
    method: 'POST',
    headers,
    signal: options.signal,
    body: JSON.stringify({
      question,
      businessContext: {
        name: businessContext?.name,
        idea: businessContext?.idea,
        industry: businessContext?.industry,
        stage: businessContext?.stage,
        targetMarket: businessContext?.targetMarket,
        score: businessContext?.score,
        summary: condensedSummary ? String(condensedSummary).slice(0, 1400) : '',
        memorySummary: businessContext?.memorySummary || '',
        openTasksSummary: businessContext?.openTasksSummary || '',
      },
      chatHistory: chatHistory.slice(-16),
    }),
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => null);
    throw buildErrorFromResponse(
      response.status,
      errPayload,
      `AI Advisor request failed (HTTP ${response.status}).`
    );
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/event-stream') || !response.body) {
    const payload = await response.json().catch(() => null);
    const content = payload?.content || payload?.reply;
    if (!content) {
      throw new Error('The AI Advisor returned an unexpected response.');
    }
    options.onDelta?.(content, content);
    return { content, usage: payload?.usage || null, remaining: payload?.remaining };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';
  let usage: UserUsage | null = null;
  let remaining: number | 'unlimited' | undefined;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const chunk of events) {
      const line = chunk
        .split('\n')
        .map((l) => l.trim())
        .find((l) => l.startsWith('data:'));
      if (!line) continue;

      const jsonText = line.slice(5).trim();
      if (!jsonText) continue;

      let event: any;
      try {
        event = JSON.parse(jsonText);
      } catch {
        continue;
      }

      if (event.type === 'delta' && typeof event.text === 'string') {
        fullText += event.text;
        options.onDelta?.(event.text, fullText);
      } else if (event.type === 'done') {
        if (typeof event.content === 'string' && event.content.length > fullText.length) {
          fullText = event.content;
        }
        usage = event.usage || null;
        remaining = event.remaining;
      } else if (event.type === 'error') {
        throw buildErrorFromResponse(
          event.statusCode || 502,
          event,
          event.message || 'AI Advisor streaming error.'
        );
      }
    }
  }

  if (!fullText.trim()) {
    throw new Error('The AI Advisor returned an empty response. Please try again.');
  }

  return { content: fullText, usage, remaining };
};

/**
 * Convenience non-streaming wrapper over the live SSE Advisor endpoint.
 */
export const askBusinessAdvisor = async (
  question: string,
  businessContext?: AdvisorContextPayload,
  chatHistory: { role: 'user' | 'assistant'; content: string }[] = []
): Promise<string> => {
  const { content } = await askBusinessAdvisorStream(question, businessContext, chatHistory);
  return content;
};
