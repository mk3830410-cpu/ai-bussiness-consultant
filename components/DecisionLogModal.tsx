import React, { useState } from 'react';
import { 
  X, 
  GitCommit, 
  Plus, 
  Trash2, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Sparkles 
} from 'lucide-react';
import { FounderDecision } from '../types';

interface DecisionLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  decisions: FounderDecision[];
  onAddDecision: (decision: Omit<FounderDecision, 'id' | 'createdAt'>) => void;
  onDeleteDecision: (decisionId: string) => void;
  userId: string;
}

export const DecisionLogModal: React.FC<DecisionLogModalProps> = ({
  isOpen,
  onClose,
  decisions,
  onAddDecision,
  onDeleteDecision,
  userId
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [decisionText, setDecisionText] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<FounderDecision['status']>('Decided');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionText.trim()) return;

    onAddDecision({
      userId,
      decision: decisionText.trim(),
      reason: reason.trim(),
      status,
      notes: notes.trim() || undefined,
      date: new Date().toISOString().split('T')[0]
    });

    setDecisionText('');
    setReason('');
    setNotes('');
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
              <GitCommit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Founder Decision Log
              </h2>
              <p className="text-xs text-slate-400">
                Log critical strategic pivots, pricing decisions, and model choices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAdding(prev => !prev)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/30"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Decision</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Add Decision Form */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="p-5 bg-slate-800/60 border-b border-slate-700 space-y-3 animate-fadeIn">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Strategic Decision *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Pivot to B2B SaaS from B2C marketplace"
                value={decisionText}
                onChange={(e) => setDecisionText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Why / Core Justification *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., B2B buyers have larger budgets and higher retention"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as FounderDecision['status'])}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Decided">Decided</option>
                  <option value="Testing">Testing / In Validation</option>
                  <option value="Validated">Validated & Confirmed</option>
                  <option value="Reversed">Reversed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Follow-up Notes / Benchmarks (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Re-evaluate in 30 days if CAC remains under $80"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Save Decision
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Decision List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {decisions.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <GitCommit className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold">No decisions recorded yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Keep an auditable trail of why you chose your pricing, tech stack, or customer segments.
              </p>
            </div>
          ) : (
            decisions.map(dec => (
              <div
                key={dec.id}
                className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:border-slate-600 transition-all flex items-start justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-sm font-bold text-white tracking-tight">
                      {dec.decision}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      dec.status === 'Validated' 
                        ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/60'
                        : dec.status === 'Testing'
                        ? 'bg-amber-950/70 text-amber-300 border border-amber-700/60'
                        : dec.status === 'Reversed'
                        ? 'bg-rose-950/70 text-rose-300 border border-rose-700/60'
                        : 'bg-indigo-950/70 text-indigo-300 border border-indigo-700/60'
                    }`}>
                      {dec.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-medium leading-relaxed">
                    <span className="text-slate-500 mr-1">Why:</span>
                    {dec.reason}
                  </p>

                  {dec.notes && (
                    <p className="text-xs text-slate-400 mt-1">
                      <span className="text-slate-500 mr-1">Notes:</span>
                      {dec.notes}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2">
                    <Calendar className="w-3 h-3" />
                    <span>Logged on {dec.date}</span>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteDecision(dec.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800/60 transition-colors"
                  title="Delete decision"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Decisions inform your AI Co-Founder's contextual memory</span>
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
