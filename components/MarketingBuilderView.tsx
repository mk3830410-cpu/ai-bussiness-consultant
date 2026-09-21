import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  Calendar, 
  Share2, 
  Copy, 
  CheckCircle2, 
  Save, 
  ArrowRight, 
  Check, 
  Plus, 
  Edit3, 
  Send, 
  Sparkles,
  Filter
} from 'lucide-react';
import { MarketingPlan, MarketingCalendarItem, BusinessMemory } from '../types';
import { loadMarketing, saveMarketing, generateInitialMarketing, createMarketingTaskList } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface MarketingBuilderViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const MarketingBuilderView: React.FC<MarketingBuilderViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [mkt, setMkt] = useState<MarketingPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingTasks, setCreatingTasks] = useState(false);
  const [activeTab, setActiveTab] = useState<'calendar' | 'channels' | 'templates'>('calendar');
  const [filterWeek, setFilterWeek] = useState<number>(0); // 0 = all

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadMarketing(userId);
      if (mounted) {
        if (existing) {
          setMkt(existing);
        } else {
          const generated = generateInitialMarketing(businessMemory);
          setMkt(generated);
          await saveMarketing(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: MarketingPlan) => {
    setSaving(true);
    setMkt(updated);
    await saveMarketing(userId, updated);
    setSaving(false);
    showToast('Marketing Plan saved!', 'success');
  };

  const handleToggleDayStatus = (dayNum: number) => {
    if (!mkt) return;
    const updatedCalendar = mkt.calendar30Days.map(item => {
      if (item.day === dayNum) {
        const nextStatus = item.status === 'Completed' ? 'Planned' : 'Completed';
        return { ...item, status: nextStatus as 'Planned' | 'In Progress' | 'Completed' };
      }
      return item;
    });
    handleSave({ ...mkt, calendar30Days: updatedCalendar });
  };

  const handleCreateTasks = async () => {
    if (!mkt) return;
    setCreatingTasks(true);
    try {
      const count = await createMarketingTaskList(mkt, userId);
      showToast(`Created ${count} launch campaign tasks in your workspace!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to create marketing tasks.', 'error');
    } finally {
      setCreatingTasks(false);
    }
  };

  const copyTemplate = (title: string, text: string) => {
    navigator.clipboard.writeText(text);
    showToast(`Copied ${title} to clipboard!`, 'success');
  };

  if (loading || !mkt) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Megaphone className="w-8 h-8 text-indigo-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Loading Marketing & Launch Engine...</p>
        </div>
      </div>
    );
  }

  const completedDays = mkt.calendar30Days.filter(d => d.status === 'Completed').length;
  const filteredDays = filterWeek === 0 
    ? mkt.calendar30Days 
    : mkt.calendar30Days.filter(d => {
        const week = Math.ceil(d.day / 7);
        return week === filterWeek;
      });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Marketing Builder"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Megaphone className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Marketing Builder & 30-Day Launch
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            A step-by-step daily distribution plan, multi-channel growth playbooks, and copy scripts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="btn-create-marketing-tasks"
            type="button"
            disabled={creatingTasks}
            onClick={handleCreateTasks}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {creatingTasks ? 'Generating...' : 'Create Marketing Tasks'}
          </button>
        </div>
      </div>

      {/* 30-Day Progress Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            30-Day Launch Velocity
          </span>
          <span className="text-xs font-bold text-indigo-400">
            {completedDays} / 30 Days Completed ({Math.round((completedDays / 30) * 100)}%)
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${(completedDays / 30) * 100}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'calendar'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          30-Day Launch Calendar
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('channels')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'channels'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Channels & Lead Magnets
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'templates'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Launch Copy & Outreach Templates
        </button>
      </div>

      {/* Tab 1: 30-Day Calendar */}
      {activeTab === 'calendar' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs text-slate-400">
              Click any day to mark complete. Tasks sync directly to your workspace launch metrics.
            </p>
            <div className="flex items-center gap-1">
              {[0, 1, 2, 3, 4].map(wk => (
                <button
                  key={wk}
                  type="button"
                  onClick={() => setFilterWeek(wk)}
                  className={`px-2.5 py-1 text-xs font-medium rounded ${
                    filterWeek === wk ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {wk === 0 ? 'All 30 Days' : `Week ${wk}`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredDays.map(item => (
              <div
                key={item.day}
                onClick={() => handleToggleDayStatus(item.day)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                  item.status === 'Completed'
                    ? 'border-emerald-500/30 bg-emerald-950/10'
                    : 'border-slate-800 bg-slate-900 hover:border-slate-700'
                }`}
              >
                <div className="pt-0.5 shrink-0">
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                    item.status === 'Completed' ? 'border-emerald-500 bg-emerald-500 text-slate-950' : 'border-slate-700 bg-slate-950'
                  }`}>
                    {item.status === 'Completed' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-indigo-400 font-mono">
                      DAY {item.day}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-medium">
                      {item.channel}
                    </span>
                  </div>

                  <h4 className={`text-sm font-semibold mb-1 ${item.status === 'Completed' ? 'text-slate-400 line-through' : 'text-slate-100'}`}>
                    {item.taskTitle}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Channels & Lead Magnets */}
      {activeTab === 'channels' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-2">
                <Share2 className="w-4 h-4" /> Recommended Primary Channels
              </h3>
              <div className="space-y-2">
                {mkt.primaryChannels.map((chan, i) => (
                  <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{chan}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Lead Magnet Concepts
              </h3>
              <div className="space-y-2">
                {mkt.leadMagnetIdeas.map((mag, i) => (
                  <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{mag}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Launch Copy Templates */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          {mkt.copyTemplates.map((template, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    {template.category}
                  </span>
                  <span className="text-xs text-slate-400">• {template.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => copyTemplate(template.title, template.body)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>

              <textarea
                value={template.body}
                onChange={(e) => {
                  const updated = [...mkt.copyTemplates];
                  updated[idx] = { ...updated[idx], body: e.target.value };
                  setMkt({ ...mkt, copyTemplates: updated });
                }}
                rows={5}
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleSave(mkt)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Templates'}
            </button>
          </div>
        </div>
      )}

      {/* No Dead Ends Action Footer */}
      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Action:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Equip your sales pipeline with closing scripts or generate commercial agreements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('sales')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Sales Builder
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('documents')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Business Documents
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
