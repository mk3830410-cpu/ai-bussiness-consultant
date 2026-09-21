import React from 'react';
import { 
  X, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  BarChart3,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { StartupReadinessResult, StartupReadinessCategory, BuildStageId } from '../types';

interface StartupReadinessModalProps {
  isOpen: boolean;
  onClose: () => void;
  readiness: StartupReadinessResult;
  onNavigateAction: (tab: string, stageId?: BuildStageId) => void;
}

export const StartupReadinessModal: React.FC<StartupReadinessModalProps> = ({
  isOpen,
  onClose,
  readiness,
  onNavigateAction
}) => {
  if (!isOpen) return null;

  const getStatusBadge = (status: StartupReadinessCategory['status']) => {
    switch (status) {
      case 'Ready':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-700/60 text-emerald-300">
            <CheckCircle2 className="w-3 h-3" /> Ready
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-950/70 border border-indigo-700/60 text-indigo-300">
            <Sparkles className="w-3 h-3" /> In Progress
          </span>
        );
      case 'Needs Attention':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-950/70 border border-rose-700/60 text-rose-300">
            <AlertTriangle className="w-3 h-3" /> Needs Attention
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
            Not Assessed
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Startup Readiness Assessment
              </h2>
              <p className="text-xs text-slate-400">
                12-dimension empirical evaluation calculated exclusively from your actual business data
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overall Score Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/40 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-full bg-slate-800 border-2 border-indigo-500/40 flex items-center justify-center shadow-inner">
              <span className="text-2xl font-black text-white">{readiness.overallScore}</span>
              <span className="text-[10px] text-slate-400 absolute -bottom-1">/100</span>
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Overall Venture Readiness Score
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {readiness.overallScore >= 80 
                  ? 'Strong execution foundation. You are ready to accelerate customer acquisition.'
                  : readiness.overallScore >= 60
                  ? 'Moderate readiness. Resolve the flagged bottlenecks below to de-risk launch.'
                  : 'Early readiness. Work through the recommended actions to validate core assumptions.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-1 rounded bg-emerald-950/60 border border-emerald-800/40 text-emerald-300">
              Ready (≥80)
            </span>
            <span className="px-2 py-1 rounded bg-indigo-950/60 border border-indigo-800/40 text-indigo-300">
              In Progress (60–79)
            </span>
            <span className="px-2 py-1 rounded bg-rose-950/60 border border-rose-800/40 text-rose-300">
              Needs Attention (&lt;60)
            </span>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {readiness.categories.map((cat) => (
            <div
              key={cat.id}
              className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:border-slate-600 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-bold text-white tracking-tight">
                    {cat.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-300">
                      {cat.score}/100
                    </span>
                    {getStatusBadge(cat.status)}
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {cat.explanation}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Recommended Action
                </span>
                <button
                  onClick={() => {
                    onClose();
                    onNavigateAction(cat.actionTab, cat.actionStageId);
                  }}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 transition-colors group"
                >
                  <span>{cat.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>StratIQ does not guess metrics — every score reflects documented inputs.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
