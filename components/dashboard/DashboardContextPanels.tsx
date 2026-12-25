import React from 'react';
import {
  BrainCircuit,
  Edit3,
  GitCommit,
  Plus,
  FileText,
  ChevronRight,
  Bot,
  ArrowRight,
} from 'lucide-react';
import { BusinessMemory, FounderDecision, SavedStrategy } from '../../types';

interface DashboardContextPanelsProps {
  memory: BusinessMemory;
  decisions: FounderDecision[];
  recentStrategies: SavedStrategy[];
  onEditContext: () => void;
  onOpenDecisions: () => void;
  onOpenStrategy: (strategy: SavedStrategy) => void;
  onViewAllStrategies: () => void;
  onStartNewAnalysis: () => void;
  onOpenAdvisor: (initialPrompt?: string) => void;
}

export const DashboardContextPanels: React.FC<DashboardContextPanelsProps> = ({
  memory,
  decisions,
  recentStrategies,
  onEditContext,
  onOpenDecisions,
  onOpenStrategy,
  onViewAllStrategies,
  onStartNewAnalysis,
  onOpenAdvisor,
}) => {
  return (
    <>
      {/* Business Memory & Founder Decisions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Your Business Context</h3>
                  <p className="text-xs text-slate-400">Persisted memory informing live AI guidance</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onEditContext}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Context</span>
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                <span className="text-slate-400 block mb-0.5 font-medium">Core Business Concept</span>
                <p className="text-slate-200 leading-relaxed line-clamp-2">{memory.businessIdea}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                  <span className="text-slate-400 block mb-0.5 font-medium">Target Customer</span>
                  <p className="text-slate-200 truncate">{memory.targetCustomer}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60">
                  <span className="text-slate-400 block mb-0.5 font-medium">Market Segment</span>
                  <p className="text-slate-200 truncate">{memory.market}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/40">
                <span className="text-indigo-300 block mb-0.5 font-medium">Immediate Top Priority</span>
                <p className="text-slate-200 truncate">{memory.currentTopPriority}</p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Shared across all StratIQ modules</span>
            <button
              type="button"
              onClick={onEditContext}
              className="text-indigo-400 hover:text-indigo-300 font-semibold whitespace-nowrap"
            >
              Update Context
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <GitCommit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Founder Decisions</h3>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    {decisions.length} strategic decisions recorded
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenDecisions}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Decision</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {decisions.slice(0, 2).map((dec) => (
                <div
                  key={dec.id}
                  className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-white truncate">{dec.decision}</span>
                    <span className="text-xs text-indigo-300 font-medium shrink-0">{dec.status}</span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{dec.reason}</p>
                </div>
              ))}

              {decisions.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No decisions logged yet. Track your key pivots and pricing choices here.
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Auditable record of strategic bets</span>
            <button
              type="button"
              onClick={onOpenDecisions}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
            >
              View Decision Log
            </button>
          </div>
        </div>
      </div>

      {/* Recent Strategies & AI Co-Founder Quick Launch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Recent Strategies</h3>
              </div>
              <button
                type="button"
                onClick={onViewAllStrategies}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 whitespace-nowrap"
              >
                <span>View All ({recentStrategies.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recentStrategies.slice(0, 3).map((strat) => (
                <button
                  key={strat.id}
                  type="button"
                  onClick={() => onOpenStrategy(strat)}
                  className="w-full text-left p-3.5 bg-slate-800/40 hover:bg-slate-800 border border-slate-700/60 hover:border-indigo-500/40 rounded-xl transition-colors flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm shrink-0">
                      {strat.businessName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-xs group-hover:text-indigo-400 transition-colors truncate">
                        {strat.businessName}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">
                        {strat.industry} ·{' '}
                        {new Date(strat.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono tabular-nums font-bold text-emerald-400">
                      {strat.score > 10 ? `${strat.score}/100` : `${strat.score || '—'}/10`}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                  </div>
                </button>
              ))}

              {recentStrategies.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No saved business strategies yet. Start your first analysis above.
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Exportable to Pitch Deck, PDF, and CSV</span>
            <button
              type="button"
              onClick={onStartNewAnalysis}
              className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/25 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Bot className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white">AI Co-Founder</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Your AI Co-Founder reads your active stage, saved context, and launch priorities in real time.
            </p>

            <div className="space-y-2 mb-4">
              {[
                'How do I acquire my first 100 paying customers?',
                'Review my 3-tier pricing model and margin buffer',
                'What is my biggest launch risk right now?',
              ].map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => onOpenAdvisor(prompt)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300 hover:text-white transition-colors flex items-center justify-between gap-2"
                >
                  <span className="truncate">{prompt}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenAdvisor()}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            <span>Ask AI Co-Founder</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
};
