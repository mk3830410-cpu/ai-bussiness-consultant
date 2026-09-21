import React, { useState } from 'react';
import { Sparkles, Edit3, X, Check, Building2, Target, HelpCircle } from 'lucide-react';
import { BusinessMemory } from '../types';
import { updateBusinessMemory } from '../services/businessMemoryService';
import { useToast } from './Toast';

interface SharedBusinessContextBannerProps {
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  toolName: string;
}

export const SharedBusinessContextBanner: React.FC<SharedBusinessContextBannerProps> = ({
  businessMemory,
  onMemoryUpdated,
  toolName,
}) => {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(businessMemory.businessName || '');
  const [idea, setIdea] = useState(businessMemory.businessIdea || '');
  const [target, setTarget] = useState(businessMemory.targetCustomer || '');
  const [problem, setProblem] = useState(businessMemory.problem || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleOpenModal = () => {
    setName(businessMemory.businessName || '');
    setIdea(businessMemory.businessIdea || '');
    setTarget(businessMemory.targetCustomer || '');
    setProblem(businessMemory.problem || '');
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated: BusinessMemory = {
        ...businessMemory,
        businessName: name.trim() || 'My Venture',
        businessIdea: idea.trim(),
        targetCustomer: target.trim(),
        problem: problem.trim(),
        updatedAt: Date.now(),
      };

      await updateBusinessMemory(businessMemory.userId, updated);
      if (onMemoryUpdated) {
        onMemoryUpdated(updated);
      }
      showToast('Business context updated across all tools!', 'success');
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update business memory:', err);
      showToast('Could not save business context updates.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {/* Persistent Shared Context Strip */}
      <div 
        id="shared-business-context-banner" 
        className="mb-6 rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-purple-950/40 p-4 backdrop-blur-sm shadow-sm"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Shared Business Context
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {toolName}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-100 mt-0.5">
                <span className="text-indigo-400 font-semibold">{businessMemory.businessName || 'My Venture'}</span>
                {businessMemory.industry && (
                  <span className="text-slate-400"> • {businessMemory.industry}</span>
                )}
                {businessMemory.targetCustomer && (
                  <span className="text-slate-400 hidden md:inline"> • Targeting: {businessMemory.targetCustomer}</span>
                )}
              </p>
            </div>
          </div>

          <button
            id="btn-edit-business-context"
            onClick={handleOpenModal}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700 transition-colors cursor-pointer self-end sm:self-auto"
            title="Update business context applied to all AI builders"
          >
            <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
            Edit Context
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div 
            id="modal-edit-business-context"
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl relative"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-semibold text-slate-100">Edit Business Context</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 mt-3 mb-4">
              Updates here will automatically propagate across the MVP Builder, PRD Generator, Customer Discovery, Brand, Website, Marketing, and Sales playbooks.
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Venture / Product Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. StratIQ"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target Customer Persona
                </label>
                <input
                  type="text"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Bootstrapped SaaS Founders & Early Builders"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Primary Customer Problem
                </label>
                <textarea
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="e.g. Founders waste months building features before customer validation"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Business Idea / Core Concept
                </label>
                <textarea
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Briefly describe what your venture does..."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  {isSaving ? 'Updating...' : 'Save Context'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
