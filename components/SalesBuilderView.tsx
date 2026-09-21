import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  PhoneCall, 
  ShieldAlert, 
  FileCheck, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Copy, 
  ArrowRight, 
  Check, 
  Sparkles,
  DollarSign,
  Calendar
} from 'lucide-react';
import { SalesPlaybook, SalesLeadItem, SalesLeadStage, BusinessMemory } from '../types';
import { loadSales, saveSales, generateInitialSales } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface SalesBuilderViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const SalesBuilderView: React.FC<SalesBuilderViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [sales, setSales] = useState<SalesPlaybook | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'scripts' | 'objections' | 'proposal'>('pipeline');

  // Lead modal
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [leadName, setLeadName] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadValue, setLeadValue] = useState('$500');
  const [leadStage, setLeadStage] = useState<SalesLeadStage>('Lead');
  const [leadFollowUp, setLeadFollowUp] = useState('');
  const [leadNotes, setLeadNotes] = useState('');

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadSales(userId);
      if (mounted) {
        if (existing) {
          setSales(existing);
        } else {
          const generated = generateInitialSales(businessMemory);
          setSales(generated);
          await saveSales(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: SalesPlaybook) => {
    setSaving(true);
    setSales(updated);
    await saveSales(userId, updated);
    setSaving(false);
    showToast('Sales Playbook saved!', 'success');
  };

  const handleOpenAddLead = () => {
    setEditingLeadId(null);
    setLeadName('');
    setLeadCompany('');
    setLeadValue('$500');
    setLeadStage('Lead');
    setLeadFollowUp(new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]);
    setLeadNotes('');
    setIsLeadModalOpen(true);
  };

  const handleOpenEditLead = (lead: SalesLeadItem) => {
    setEditingLeadId(lead.id);
    setLeadName(lead.name);
    setLeadCompany(lead.company);
    setLeadValue(lead.value);
    setLeadStage(lead.stage);
    setLeadFollowUp(lead.nextFollowUp);
    setLeadNotes(lead.notes);
    setIsLeadModalOpen(true);
  };

  const handleSaveLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sales) return;

    if (editingLeadId) {
      const updatedLeads = sales.leads.map(l =>
        l.id === editingLeadId
          ? {
              ...l,
              name: leadName,
              company: leadCompany,
              value: leadValue,
              stage: leadStage,
              nextFollowUp: leadFollowUp,
              notes: leadNotes
            }
          : l
      );
      handleSave({ ...sales, leads: updatedLeads });
    } else {
      const newLead: SalesLeadItem = {
        id: `lead_${Date.now()}`,
        name: leadName,
        company: leadCompany,
        value: leadValue,
        stage: leadStage,
        nextFollowUp: leadFollowUp,
        notes: leadNotes
      };
      handleSave({ ...sales, leads: [newLead, ...sales.leads] });
    }
    setIsLeadModalOpen(false);
  };

  const handleDeleteLead = (id: string) => {
    if (!sales) return;
    const filtered = sales.leads.filter(l => l.id !== id);
    handleSave({ ...sales, leads: filtered });
  };

  const copyScript = (title: string, text: string) => {
    navigator.clipboard.writeText(text);
    showToast(`Copied ${title} to clipboard!`, 'success');
  };

  if (loading || !sales) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <TrendingUp className="w-8 h-8 text-emerald-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Loading Sales Builder & CRM...</p>
        </div>
      </div>
    );
  }

  const pipelineStages: SalesLeadStage[] = ['Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Sales Builder"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Sales Builder & CRM Lite
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Prospect pipeline tracking, discovery call frameworks, objection battlecards, and proposal templates.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="btn-add-sales-lead"
            type="button"
            onClick={handleOpenAddLead}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Prospect / Lead
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('pipeline')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'pipeline'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Prospect Pipeline ({sales.leads.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('scripts')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'scripts'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Discovery & Closing Scripts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('objections')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'objections'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Objection Battlecards ({sales.objectionBattlecards.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('proposal')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'proposal'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Client Proposal Template
        </button>
      </div>

      {/* Tab 1: Pipeline */}
      {activeTab === 'pipeline' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {pipelineStages.map(stg => {
              const leadsInStage = sales.leads.filter(l => l.stage === stg);
              return (
                <div key={stg} className="rounded-xl border border-slate-800 bg-slate-900 p-3 flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{stg}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                      {leadsInStage.length}
                    </span>
                  </div>

                  <div className="space-y-2 flex-1 min-h-[120px]">
                    {leadsInStage.map(lead => (
                      <div
                        key={lead.id}
                        className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1 hover:border-slate-700 transition-all"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <strong className="text-slate-200 truncate">{lead.name}</strong>
                          <span className="text-[10px] font-semibold text-emerald-400">{lead.value}</span>
                        </div>
                        <p className="text-slate-400 text-[11px] truncate">{lead.company}</p>
                        {lead.nextFollowUp && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-500">
                            <Calendar className="w-2.5 h-2.5" />
                            <span>{lead.nextFollowUp}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-end gap-1 pt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditLead(lead)}
                            className="p-1 text-slate-500 hover:text-slate-200"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="p-1 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Scripts */}
      {activeTab === 'scripts' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                1. Cold Outreach / Direct Message Opener
              </h3>
              <button
                type="button"
                onClick={() => copyScript('Cold Script', sales.coldOutreachScript)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-300 hover:bg-slate-700"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
            <textarea
              value={sales.coldOutreachScript}
              onChange={(e) => setSales({ ...sales, coldOutreachScript: e.target.value })}
              rows={4}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                2. Discovery Call Framework (BANT: Budget, Authority, Need, Timeline)
              </h3>
              <button
                type="button"
                onClick={() => copyScript('Discovery Script', sales.discoveryCallFramework)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-300 hover:bg-slate-700"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
            <textarea
              value={sales.discoveryCallFramework}
              onChange={(e) => setSales({ ...sales, discoveryCallFramework: e.target.value })}
              rows={5}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                3. High-Converting Closing Question
              </h3>
              <button
                type="button"
                onClick={() => copyScript('Closing Question', sales.closingQuestion)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-300 hover:bg-slate-700"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
            <textarea
              value={sales.closingQuestion}
              onChange={(e) => setSales({ ...sales, closingQuestion: e.target.value })}
              rows={3}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleSave(sales)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Scripts'}
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Objections */}
      {activeTab === 'objections' && (
        <div className="space-y-4">
          {sales.objectionBattlecards.map(card => (
            <div key={card.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                  Objection: "{card.objection}"
                </span>
                <span className="text-[11px] text-slate-400 italic">
                  Root Issue: {card.underlyingIssue}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono">
                <strong className="text-emerald-400 block mb-1">Recommended Response / Pivot:</strong>
                {card.pivotResponse}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Proposal */}
      {activeTab === 'proposal' && (
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              High-Converting Proposal / Pitch Outline
            </h3>
            <button
              type="button"
              onClick={() => copyScript('Proposal Outline', sales.proposalTemplate)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-300 hover:bg-slate-700"
            >
              <Copy className="w-3 h-3" /> Copy Outline
            </button>
          </div>
          <textarea
            value={sales.proposalTemplate}
            onChange={(e) => setSales({ ...sales, proposalTemplate: e.target.value })}
            rows={10}
            className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleSave(sales)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Proposal'}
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
            Generate essential commercial documents (Privacy Policy, Terms, NDA, Contractor Agreement).
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <FileCheck className="w-3.5 h-3.5" />
              Business Documents
              <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          )}
        </div>
      </div>

      {/* Add / Edit Lead Modal */}
      {isLeadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">
              {editingLeadId ? 'Edit Prospect' : 'Add Prospect / Lead'}
            </h3>

            <form onSubmit={handleSaveLead} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Name</label>
                <input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="e.g. Rachel Chen"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={leadCompany}
                    onChange={(e) => setLeadCompany(e.target.value)}
                    placeholder="e.g. Acme Health"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Estimated Value</label>
                  <input
                    type="text"
                    value={leadValue}
                    onChange={(e) => setLeadValue(e.target.value)}
                    placeholder="e.g. $1,200"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Pipeline Stage</label>
                  <select
                    value={leadStage}
                    onChange={(e) => setLeadStage(e.target.value as SalesLeadStage)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  >
                    {pipelineStages.map(stg => (
                      <option key={stg} value={stg}>{stg}</option>
                    ))}
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Next Follow-Up Date</label>
                  <input
                    type="date"
                    value={leadFollowUp}
                    onChange={(e) => setLeadFollowUp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notes & Context</label>
                <textarea
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  rows={2}
                  placeholder="Met at tech conference; interested in reducing churn"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsLeadModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
