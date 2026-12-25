import React from 'react';
import { Zap, Target, ArrowRight, ShieldCheck, ChevronRight } from 'lucide-react';
import {
  BuildStageId,
  BusinessHealthCategory,
  NextBestActionItem,
  PriorityActionItem,
} from '../../types';

interface DashboardActionGridProps {
  nextBestAction: NextBestActionItem;
  todayPriorities: PriorityActionItem[];
  businessHealthCategories: BusinessHealthCategory[];
  onActionDispatch: (targetTab?: string, targetStageId?: BuildStageId) => void;
  onOpenLaunchModal: () => void;
  onOpenReadinessModal: () => void;
}

export const DashboardActionGrid: React.FC<DashboardActionGridProps> = ({
  nextBestAction,
  todayPriorities,
  businessHealthCategories,
  onActionDispatch,
  onOpenLaunchModal,
  onOpenReadinessModal,
}) => {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 Cols): AI Next Best Action */}
        <div className="lg:col-span-7 bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 text-indigo-300 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Next Best Action</span>
              </span>
              <span className="text-xs text-slate-400">Dynamic Recommendation</span>
            </div>

            <h3 className="text-xl md:text-2xl font-extrabold text-white tracking-tight mb-4">
              {nextBestAction.title}
            </h3>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60">
                <span className="font-semibold text-slate-200 block mb-0.5">Why this matters:</span>
                <p className="text-slate-400">{nextBestAction.whyItMatters}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60">
                <span className="font-semibold text-slate-200 block mb-0.5">
                  Recommended next step:
                </span>
                <p className="text-slate-400">{nextBestAction.whatToDo}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-800/40">
                <span className="font-semibold text-indigo-300 block mb-0.5">
                  Expected outcome:
                </span>
                <p className="text-slate-300">{nextBestAction.expectedOutcome}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400">Target: {nextBestAction.targetTab}</span>
            <button
              type="button"
              onClick={() =>
                onActionDispatch(nextBestAction.targetTab, nextBestAction.targetStageId)
              }
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{nextBestAction.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right (5 Cols): Today's Priorities */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                <h3 className="text-lg font-bold text-white">Today's Priorities</h3>
              </div>
              <span className="text-xs text-slate-400">Top 3</span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Ranked based on your active stage, incomplete launch tasks, and readiness gaps:
            </p>

            <div className="space-y-3">
              {todayPriorities.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-slate-600 transition-colors flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-lg bg-indigo-600/25 border border-indigo-500/40 text-indigo-300 font-mono tabular-nums font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {item.number}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {item.shortExplanation}
                    </p>
                    <button
                      type="button"
                      onClick={() => onActionDispatch(item.targetTab, item.targetStageId)}
                      className="mt-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Updates as you complete tasks</span>
            <button
              type="button"
              onClick={onOpenLaunchModal}
              className="text-indigo-400 hover:text-indigo-300 font-semibold text-xs whitespace-nowrap"
            >
              View Full List
            </button>
          </div>
        </div>
      </div>

      {/* Business Health Audit Matrix */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white">Business Health Audit</h3>
            </div>
            <p className="text-xs text-slate-400">
              Audit across 8 business dimensions. Weak areas link directly to targeted builders.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenReadinessModal}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors self-start md:self-auto whitespace-nowrap"
          >
            <span>Detailed 12-Dimension Breakdown</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {businessHealthCategories.map((cat, idx) => {
            const isAttention = cat.status === 'Needs Attention';
            const isStrong = cat.status === 'Strong';
            return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-colors flex flex-col justify-between ${
                  isAttention
                    ? 'bg-rose-950/20 border-rose-800/40'
                    : isStrong
                    ? 'bg-emerald-950/20 border-emerald-800/40'
                    : 'bg-slate-800/40 border-slate-700/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-white truncate">{cat.name}</span>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        isAttention
                          ? 'text-rose-300'
                          : isStrong
                          ? 'text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {cat.status}
                    </span>
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-white">
                    {cat.score !== null ? `${cat.score}/100` : '--'}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onActionDispatch(cat.actionTab, cat.actionStageId)}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center justify-between w-full transition-colors"
                  >
                    <span className="truncate">{cat.actionLabel}</span>
                    <ChevronRight className="w-3 h-3 shrink-0" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
