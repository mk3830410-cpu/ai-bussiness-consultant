import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  RotateCcw,
  Briefcase,
  Cloud,
  Lock,
  Zap,
  Square,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  ChatMessage,
  SavedStrategy,
  AnalysisResult,
  UserSubscription,
  BuildMyBusinessRoadmap,
  LaunchTask,
  BusinessMemory,
} from '../types';
import { askBusinessAdvisorStream } from '../services/geminiService';
import { auth } from '../services/authService';
import { fetchChatHistory, saveChatMessage, clearChatHistory } from '../services/firestoreService';
import { PLAN_CONFIGS, UserUsage, isFounderProActive, isTeamScaleActive } from '../subscriptionConfig';
import { recordAdvisorMessage } from '../services/usageService';

interface BusinessAdvisorChatProps {
  currentStrategy?: SavedStrategy | null;
  activeAnalysisResult?: AnalysisResult | null;
  businessName?: string;
  businessIdea?: string;
  industry?: string;
  subscription?: UserSubscription | null;
  usage?: UserUsage | null;
  onUpgradePro?: () => void;
  initialPrompt?: string;
  roadmap?: BuildMyBusinessRoadmap | null;
  launchTasks?: LaunchTask[];
  businessMemory?: BusinessMemory | null;
}

export const BusinessAdvisorChat: React.FC<BusinessAdvisorChatProps> = ({
  currentStrategy,
  activeAnalysisResult,
  businessName,
  businessIdea,
  industry,
  subscription,
  usage,
  onUpgradePro,
  initialPrompt,
  roadmap,
  launchTasks,
  businessMemory,
}) => {
  const isPaidActive = isFounderProActive(subscription) || isTeamScaleActive(subscription);
  const starterLimit = PLAN_CONFIGS.starter.limits.maxAdvisorMessagesPerMonth;
  const [localUsageCount, setLocalUsageCount] = useState<number>(usage?.advisorMessagesCount || 0);

  useEffect(() => {
    setLocalUsageCount(usage?.advisorMessagesCount || 0);
  }, [usage?.advisorMessagesCount]);

  const isStarterLimitReached = !isPaidActive && localUsageCount >= starterLimit;

  const activeName = currentStrategy?.businessName || businessName || businessMemory?.businessName || 'Your Startup';
  const activeIndustry = currentStrategy?.industry || industry || businessMemory?.market || 'Technology & Services';
  const activeIdea =
    currentStrategy?.inputs?.businessIdea ||
    currentStrategy?.inputs?.userInput ||
    businessIdea ||
    businessMemory?.businessIdea ||
    '';
  const activeScore = currentStrategy?.score || 0;
  const currentUid = auth.currentUser?.uid;
  const chatId = currentStrategy?.id || 'main';

  const quickPrompts = [
    'How do I get my first 100 customers?',
    'What should I charge for this product?',
    'How can I beat my strongest competitors?',
    'Create a step-by-step marketing launch plan',
    'What are my biggest execution risks?',
    'What exact tasks should I accomplish this week?',
  ];

  const initialMessage: ChatMessage = useMemo(
    () => ({
      id: 'msg_welcome',
      role: 'assistant',
      content: `Hello! I'm **StratIQ**, your AI co-founder and venture advisor.\n\nI'm grounded in context for **${activeName}** (${activeIndustry}). Ask me anything about customer acquisition, pricing psychology, growth loops, investor pitches, or execution priorities.`,
      timestamp: Date.now(),
    }),
    [activeName, activeIndustry]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const [input, setInput] = useState(initialPrompt || '');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState<{ message: string; retryQuery: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt);
  }, [initialPrompt]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    let isMounted = true;
    async function loadChat() {
      if (currentUid) {
        try {
          const history = await fetchChatHistory(chatId);
          if (isMounted && history && history.length > 0) {
            setMessages(
              history.map((h) => ({
                id: h.id,
                role: h.role,
                content: h.content,
                timestamp: h.timestamp,
              }))
            );
            return;
          }
        } catch (e) {
          console.warn('Could not load chat history from Firestore:', e);
        }
      }

      try {
        const saved = localStorage.getItem(`stratiq_chat_${activeName.replace(/\s+/g, '_')}`);
        if (saved && isMounted) {
          setMessages(JSON.parse(saved));
        }
      } catch {}
    }

    loadChat();
    return () => {
      isMounted = false;
      abortRef.current?.abort();
    };
  }, [currentUid, chatId, activeName]);

  useEffect(() => {
    try {
      localStorage.setItem(`stratiq_chat_${activeName.replace(/\s+/g, '_')}`, JSON.stringify(messages));
    } catch {}
  }, [messages, activeName]);

  const buildMemorySummary = () => {
    if (!businessMemory) return '';
    return [
      businessMemory.goal ? `Goal: ${businessMemory.goal}` : '',
      businessMemory.positioning ? `Positioning: ${businessMemory.positioning}` : '',
      businessMemory.pricing ? `Pricing: ${businessMemory.pricing}` : '',
      businessMemory.currentTopPriority ? `Top Priority: ${businessMemory.currentTopPriority}` : '',
      roadmap?.activeStageId ? `Current Build Stage: ${roadmap.activeStageId}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
  };

  const buildOpenTasksSummary = () => {
    if (!launchTasks || launchTasks.length === 0) return '';
    return launchTasks
      .filter((t) => t.status !== 'completed')
      .slice(0, 5)
      .map((t) => `${t.title} (${t.priority})`)
      .join('; ');
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleSendMessage = async (textToSend?: string, isRetry = false) => {
    const query = (textToSend ?? input).trim();
    if (!query || isStreaming) return;

    if (isStarterLimitReached) {
      onUpgradePro?.();
      return;
    }

    setStreamError(null);
    const assistantMsgId = `ai_${Date.now()}`;
    const historySnapshot = messages
      .filter((m) => m.id !== 'msg_welcome' && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content }));

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `usr_${Date.now()}`,
        role: 'user',
        content: query,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      if (!textToSend) setInput('');
      if (currentUid) {
        saveChatMessage(chatId, userMsg).catch((err) =>
          console.warn('Could not save user message:', err)
        );
      }
    }

    setMessages((prev) => [
      ...prev,
      { id: assistantMsgId, role: 'assistant', content: '', timestamp: Date.now() },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const result = await askBusinessAdvisorStream(
        query,
        {
          name: activeName,
          industry: activeIndustry,
          idea: activeIdea,
          stage: currentStrategy?.stage || businessMemory?.stage || 'Validation',
          targetMarket: currentStrategy?.targetMarket || businessMemory?.targetCustomer,
          score: activeScore || undefined,
          strategy: activeAnalysisResult || currentStrategy?.result,
          memorySummary: buildMemorySummary(),
          openTasksSummary: buildOpenTasksSummary(),
        },
        historySnapshot,
        {
          signal: controller.signal,
          onDelta: (_delta, fullText) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, content: fullText } : m))
            );
          },
        }
      );

      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, content: result.content } : m))
      );

      if (currentUid) {
        saveChatMessage(chatId, {
          id: assistantMsgId,
          role: 'assistant',
          content: result.content,
          timestamp: Date.now(),
        }).catch((err) => console.warn('Could not save AI message:', err));
      }

      if (result.usage) {
        setLocalUsageCount(result.usage.advisorMessagesCount);
      } else {
        setLocalUsageCount((prev) => prev + 1);
        recordAdvisorMessage().catch((err) => {
          console.warn('Could not record advisor message usage:', err);
        });
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantMsgId && !m.content.trim()))
        );
        return;
      }

      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));

      if (err?.statusCode === 403 && err?.code === 'LIMIT_REACHED') {
        setLocalUsageCount(starterLimit);
        onUpgradePro?.();
      } else {
        setStreamError({
          message: err?.message || 'Unable to reach the live AI Advisor right now. Please try again.',
          retryQuery: query,
        });
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleResetChat = async () => {
    handleStopStreaming();
    setStreamError(null);
    setMessages([initialMessage]);
    try {
      localStorage.removeItem(`stratiq_chat_${activeName.replace(/\s+/g, '_')}`);
    } catch {}
    if (currentUid) {
      try {
        await clearChatHistory(chatId);
      } catch (e) {
        console.warn('Could not clear Firestore chat:', e);
      }
    }
  };

  return (
    <div className="flex flex-col h-[700px] max-h-[82vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg dark:shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-slate-900 dark:text-white text-base whitespace-nowrap">
                StratIQ Business Advisor
              </h3>
              <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">·</span>
              {isPaidActive ? (
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                  <Zap size={12} /> Priority 24/7
                </span>
              ) : (
                <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {localUsageCount}/{starterLimit} this month
                </span>
              )}
              {currentUid && (
                <span className="hidden md:inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  · <Cloud size={12} /> Synced
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 truncate max-w-md">
              <Briefcase className="w-3 h-3 text-indigo-500 dark:text-indigo-400 shrink-0" />
              <span className="truncate">{activeName}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeIndustry}</span>
              {activeScore > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-mono tabular-nums font-medium shrink-0">
                    {activeScore}/100
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetChat}
          className="px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="Reset chat history"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => {
          const isEmptyStreaming = isStreaming && msg.role === 'assistant' && !msg.content;
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200'
                }`}
              >
                {isEmptyStreaming ? (
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 py-0.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    <span>Thinking through {activeName}...</span>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          );
        })}

        {streamError && (
          <div className="flex items-start justify-between gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Live AI response failed</p>
                <p className="mt-0.5 opacity-90">{streamError.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleSendMessage(streamError.retryQuery, true)}
              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <RefreshCw size={12} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
        <span className="text-slate-500 shrink-0 flex items-center gap-1 font-medium whitespace-nowrap">
          <Sparkles size={12} className="text-indigo-500 dark:text-indigo-400" /> Prompts:
        </span>
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(prompt)}
            disabled={isStreaming}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 whitespace-nowrap transition disabled:opacity-50 shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form or Limit Reached Banner */}
      {isStarterLimitReached ? (
        <div className="p-5 bg-slate-50 dark:bg-slate-950 border-t border-indigo-200 dark:border-indigo-500/40 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-400/20 border border-amber-300 dark:border-amber-500/40 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Lock size={18} />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Monthly Starter Message Limit Reached ({starterLimit}/{starterLimit})
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upgrade to Founder Pro for priority 24/7 AI Advisor support and unlimited conversations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onUpgradePro}
            className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Zap size={14} />
            <span>Upgrade to Founder Pro — $29/mo</span>
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask StratIQ about scaling ${activeName}...`}
            disabled={isStreaming}
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={handleStopStreaming}
              className="bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-xl transition-colors shrink-0 cursor-pointer"
              title="Stop generating"
              aria-label="Stop generating"
            >
              <Square size={16} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0 cursor-pointer"
              title="Send message"
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          )}
        </form>
      )}
    </div>
  );
};

export default BusinessAdvisorChat;
