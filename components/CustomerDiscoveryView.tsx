import React, { useState, useEffect } from 'react';
import { 
  Users, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Copy, 
  ArrowRight, 
  MessageSquare, 
  Calendar, 
  Sparkles,
  Search,
  Check,
  Tag
} from 'lucide-react';
import { 
  CustomerDiscoveryData, 
  CustomerHypothesis, 
  InterviewQuestion, 
  CustomerInterviewRecord, 
  HypothesisStatus, 
  BusinessMemory 
} from '../types';
import { 
  loadCustomerDiscovery, 
  saveCustomerDiscovery, 
  generateInitialCustomerDiscovery, 
  computeValidationSummary 
} from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface CustomerDiscoveryViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const CustomerDiscoveryView: React.FC<CustomerDiscoveryViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [data, setData] = useState<CustomerDiscoveryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'tracker' | 'hypotheses' | 'questions' | 'summary'>('tracker');

  // Interview Modal
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [editingInterviewId, setEditingInterviewId] = useState<string | null>(null);
  const [intName, setIntName] = useState('');
  const [intDate, setIntDate] = useState(new Date().toISOString().split('T')[0]);
  const [intSegment, setIntSegment] = useState(businessMemory.targetCustomer || '');
  const [intProblemConfirmed, setIntProblemConfirmed] = useState(true);
  const [intProblemRejected, setIntProblemRejected] = useState(false);
  const [intInsight, setIntInsight] = useState('');
  const [intQuote, setIntQuote] = useState('');
  const [intFollowUp, setIntFollowUp] = useState('');
  const [intStatus, setIntStatus] = useState<'Planned' | 'Completed' | 'Needs Follow-Up'>('Completed');

  // Hypothesis Modal
  const [isHypModalOpen, setIsHypModalOpen] = useState(false);
  const [hypStatement, setHypStatement] = useState('');
  const [hypStatus, setHypStatus] = useState<HypothesisStatus>('Assumption to validate');
  const [hypEvidence, setHypEvidence] = useState('');

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadCustomerDiscovery(userId);
      if (mounted) {
        if (existing) {
          setData(existing);
        } else {
          const generated = generateInitialCustomerDiscovery(businessMemory);
          setData(generated);
          await saveCustomerDiscovery(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSaveData = async (updated: CustomerDiscoveryData) => {
    // Recompute validation summary dynamically from actual interview evidence
    const computedSummary = computeValidationSummary(updated.interviews);
    const finalized = { ...updated, validationSummary: computedSummary };
    setSaving(true);
    setData(finalized);
    await saveCustomerDiscovery(userId, finalized);
    setSaving(false);
    showToast('Customer discovery updated!', 'success');
  };

  const handleOpenAddInterview = () => {
    setEditingInterviewId(null);
    setIntName('');
    setIntDate(new Date().toISOString().split('T')[0]);
    setIntSegment(businessMemory.targetCustomer || '');
    setIntProblemConfirmed(true);
    setIntProblemRejected(false);
    setIntInsight('');
    setIntQuote('');
    setIntFollowUp('');
    setIntStatus('Completed');
    setIsInterviewModalOpen(true);
  };

  const handleOpenEditInterview = (interview: CustomerInterviewRecord) => {
    setEditingInterviewId(interview.id);
    setIntName(interview.interviewee);
    setIntDate(interview.date);
    setIntSegment(interview.customerSegment);
    setIntProblemConfirmed(interview.problemConfirmed);
    setIntProblemRejected(interview.problemRejected);
    setIntInsight(interview.keyInsight);
    setIntQuote(interview.quoteNote);
    setIntFollowUp(interview.followUp);
    setIntStatus(interview.status);
    setIsInterviewModalOpen(true);
  };

  const handleSaveInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    if (editingInterviewId) {
      const updatedInterviews = data.interviews.map(i =>
        i.id === editingInterviewId
          ? {
              ...i,
              interviewee: intName,
              date: intDate,
              customerSegment: intSegment,
              problemConfirmed: intProblemConfirmed,
              problemRejected: intProblemRejected,
              keyInsight: intInsight,
              quoteNote: intQuote,
              followUp: intFollowUp,
              status: intStatus
            }
          : i
      );
      handleSaveData({ ...data, interviews: updatedInterviews });
    } else {
      const newInterview: CustomerInterviewRecord = {
        id: `int_${Date.now()}`,
        interviewee: intName,
        date: intDate,
        customerSegment: intSegment,
        problemConfirmed: intProblemConfirmed,
        problemRejected: intProblemRejected,
        keyInsight: intInsight,
        quoteNote: intQuote,
        followUp: intFollowUp,
        status: intStatus
      };
      handleSaveData({ ...data, interviews: [newInterview, ...data.interviews] });
    }
    setIsInterviewModalOpen(false);
  };

  const handleDeleteInterview = (id: string) => {
    if (!data) return;
    const filtered = data.interviews.filter(i => i.id !== id);
    handleSaveData({ ...data, interviews: filtered });
  };

  const handleSaveHypothesis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const newHyp: CustomerHypothesis = {
      id: `hyp_${Date.now()}`,
      statement: hypStatement,
      status: hypStatus,
      evidenceNote: hypEvidence
    };
    handleSaveData({ ...data, hypotheses: [...data.hypotheses, newHyp] });
    setIsHypModalOpen(false);
    setHypStatement('');
    setHypEvidence('');
  };

  const handleDeleteHypothesis = (id: string) => {
    if (!data) return;
    const filtered = data.hypotheses.filter(h => h.id !== id);
    handleSaveData({ ...data, hypotheses: filtered });
  };

  const handleUpdateHypothesisStatus = (id: string, newStatus: HypothesisStatus) => {
    if (!data) return;
    const updated = data.hypotheses.map(h => h.id === id ? { ...h, status: newStatus } : h);
    handleSaveData({ ...data, hypotheses: updated });
  };

  const copyQuestions = () => {
    if (!data) return;
    const text = `# Customer Discovery Interview Script: ${data.businessName}
*Non-leading validation questions to uncover real past behavior.*

${data.interviewQuestions.map((q, i) => `${i + 1}. [${q.category}] ${q.question}
   Goal: ${q.goal}`).join('\n\n')}
`;
    navigator.clipboard.writeText(text);
    showToast('Interview script copied to clipboard!', 'success');
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Users className="w-8 h-8 text-sky-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Loading Customer Discovery Lab...</p>
        </div>
      </div>
    );
  }

  const completedCount = data.interviews.filter(i => i.status === 'Completed').length;
  const confirmedCount = data.interviews.filter(i => i.problemConfirmed).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Customer Discovery"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
              <Users className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Customer Discovery Workspace
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Validate assumptions with real people before writing code or spending money.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={copyQuestions}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Copy Interview Script
          </button>

          <button
            id="btn-log-interview"
            type="button"
            onClick={handleOpenAddInterview}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Log Customer Interview
          </button>
        </div>
      </div>

      {/* Validation Scorecard Preview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Interviews Logged
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-100">{completedCount}</span>
            <span className="text-xs text-slate-500">/ 5 target</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Problem Validated
          </span>
          <span className={`text-sm font-bold ${
            data.validationSummary.problemValidation === 'Confirmed' ? 'text-emerald-400' :
            data.validationSummary.problemValidation === 'Rejected' ? 'text-rose-400' : 'text-amber-400'
          }`}>
            {data.validationSummary.problemValidation}
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Customer Profile
          </span>
          <span className={`text-sm font-bold ${
            data.validationSummary.customerValidation === 'Confirmed' ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {data.validationSummary.customerValidation}
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
            Solution Demand
          </span>
          <span className={`text-sm font-bold ${
            data.validationSummary.solutionValidation === 'Confirmed' ? 'text-emerald-400' : 'text-amber-400'
          }`}>
            {data.validationSummary.solutionValidation}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('tracker')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'tracker'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Interview Tracker ({data.interviews.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('hypotheses')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'hypotheses'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Assumptions to Validate ({data.hypotheses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('questions')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'questions'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Non-Leading Questions ({data.interviewQuestions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'summary'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Evidence & Validation Summary
        </button>
      </div>

      {/* Tab 1: Interview Tracker */}
      {activeTab === 'tracker' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Record real customer conversations. StratIQ never invents fake customer validation; your metrics reflect actual evidence.
            </p>
            <button
              type="button"
              onClick={handleOpenAddInterview}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Interview
            </button>
          </div>

          {data.interviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center bg-slate-950/40">
              <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <h4 className="text-sm font-semibold text-slate-300">No customer interviews logged yet</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
                Conduct at least 5 interviews using the non-leading questions script to test whether customers truly have this problem.
              </p>
              <button
                type="button"
                onClick={handleOpenAddInterview}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors"
              >
                Log Your First Interview
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {data.interviews.map(interview => (
                <div 
                  key={interview.id} 
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4 hover:border-slate-700 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-slate-100">{interview.interviewee}</h4>
                      <span className="text-xs text-slate-400">• {interview.customerSegment}</span>
                      <span className="text-xs text-slate-500">• {interview.date}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        interview.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        interview.status === 'Needs Follow-Up' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {interview.status}
                      </span>
                      {interview.problemConfirmed && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                          Problem Confirmed
                        </span>
                      )}
                      {interview.problemRejected && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400">
                          Problem Rejected
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300 mt-2">
                    {interview.keyInsight && (
                      <p><strong className="text-slate-200">Key Insight:</strong> {interview.keyInsight}</p>
                    )}
                    {interview.quoteNote && (
                      <p className="italic text-slate-400">"{interview.quoteNote}"</p>
                    )}
                    {interview.followUp && (
                      <p className="text-sky-300"><strong>Follow-Up:</strong> {interview.followUp}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => handleOpenEditInterview(interview)}
                      className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteInterview(interview.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Assumptions to Validate */}
      {activeTab === 'hypotheses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Crucial: Everything listed here is an <span className="text-amber-400 font-semibold">assumption to validate</span>, not a confirmed fact until supported by interview evidence.
            </p>
            <button
              type="button"
              onClick={() => setIsHypModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add Assumption
            </button>
          </div>

          <div className="space-y-3">
            {data.hypotheses.map(hyp => (
              <div key={hyp.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      hyp.status === 'Confirmed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      hyp.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                      hyp.status === 'Uncertain' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                      'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {hyp.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 font-medium">{hyp.statement}</p>
                  {hyp.evidenceNote && (
                    <p className="text-xs text-slate-400 italic">Evidence: {hyp.evidenceNote}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={hyp.status}
                    onChange={(e) => handleUpdateHypothesisStatus(hyp.id, e.target.value as HypothesisStatus)}
                    className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="Assumption to validate">Assumption to validate</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Uncertain">Uncertain</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDeleteHypothesis(hyp.id)}
                    className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Non-Leading Questions */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-sky-500/20 bg-sky-950/10 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1">
              The Golden Rule of Customer Discovery
            </h4>
            <p className="text-xs text-slate-300">
              Never ask: <em>"Would you buy a tool that does X?"</em> (People will always say yes to be polite). Instead, ask about <strong>real past behavior</strong>: what did they actually do the last time this problem occurred?
            </p>
          </div>

          <div className="space-y-3">
            {data.interviewQuestions.map((q, idx) => (
              <div key={q.id} className="p-4 rounded-xl border border-slate-800 bg-slate-900">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 bg-sky-950 px-2 py-0.5 rounded border border-sky-800/40">
                    {q.category}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">Q{idx + 1}</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-100 mb-1">{q.question}</h4>
                <p className="text-xs text-slate-400 italic">Strategic Goal: {q.goal}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Summary & Results */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-slate-100 mb-4">Evidence-Driven Validation Report</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Problem Validation
                </span>
                <span className={`text-base font-bold ${
                  data.validationSummary.problemValidation === 'Confirmed' ? 'text-emerald-400' :
                  data.validationSummary.problemValidation === 'Rejected' ? 'text-rose-400' : 'text-amber-400'
                }`}>
                  {data.validationSummary.problemValidation}
                </span>
                <p className="text-xs text-slate-400 mt-2">
                  Confirmed by {confirmedCount} of {completedCount} completed customer interviews.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Customer Segment Validation
                </span>
                <span className={`text-base font-bold ${
                  data.validationSummary.customerValidation === 'Confirmed' ? 'text-emerald-400' : 'text-amber-400'
                }`}>
                  {data.validationSummary.customerValidation}
                </span>
                <p className="text-xs text-slate-400 mt-2">
                  Validates whether you are reaching decision makers with budget authority.
                </p>
              </div>
            </div>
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
            Turn customer insights into a refined Customer Persona or build your commercial Offer.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('persona')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                View Customer Persona (ICP)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('offer')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Build My Offer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Log Interview Modal */}
      {isInterviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">
              {editingInterviewId ? 'Edit Customer Interview' : 'Log Customer Interview'}
            </h3>

            <form onSubmit={handleSaveInterview} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Interviewee Name & Title
                  </label>
                  <input
                    type="text"
                    value={intName}
                    onChange={(e) => setIntName(e.target.value)}
                    placeholder="e.g. Marcus Vance, Head of Ops"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={intDate}
                    onChange={(e) => setIntDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Customer Segment
                </label>
                <input
                  type="text"
                  value={intSegment}
                  onChange={(e) => setIntSegment(e.target.value)}
                  placeholder="e.g. Early Stage B2B Founder"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center gap-6 py-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={intProblemConfirmed}
                    onChange={(e) => {
                      setIntProblemConfirmed(e.target.checked);
                      if (e.target.checked) setIntProblemRejected(false);
                    }}
                    className="rounded border-slate-700 text-sky-600 focus:ring-0"
                  />
                  Problem Confirmed (Pain is real)
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={intProblemRejected}
                    onChange={(e) => {
                      setIntProblemRejected(e.target.checked);
                      if (e.target.checked) setIntProblemConfirmed(false);
                    }}
                    className="rounded border-slate-700 text-rose-600 focus:ring-0"
                  />
                  Problem Rejected (Not a real pain)
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Key Insight / Takeaway
                </label>
                <textarea
                  value={intInsight}
                  onChange={(e) => setIntInsight(e.target.value)}
                  rows={2}
                  placeholder="What was the most surprising thing they shared about their current workflow?"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Direct Quote (in their own words)
                </label>
                <input
                  type="text"
                  value={intQuote}
                  onChange={(e) => setIntQuote(e.target.value)}
                  placeholder="e.g. 'I spend every Sunday night updating this spreadsheet manually.'"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Follow-Up Action
                </label>
                <input
                  type="text"
                  value={intFollowUp}
                  onChange={(e) => setIntFollowUp(e.target.value)}
                  placeholder="e.g. Send demo video when MVP launches next Friday"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsInterviewModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                >
                  Save Interview
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Assumption Modal */}
      {isHypModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">Add Assumption to Validate</h3>
            <form onSubmit={handleSaveHypothesis} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Hypothesis Statement
                </label>
                <textarea
                  value={hypStatement}
                  onChange={(e) => setHypStatement(e.target.value)}
                  rows={3}
                  placeholder="e.g. Customers are willing to pay $49/mo to automate this workflow"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Evidence Needed to Confirm
                </label>
                <input
                  type="text"
                  value={hypEvidence}
                  onChange={(e) => setHypEvidence(e.target.value)}
                  placeholder="e.g. At least 3 founders confirm they spend $50+ on alternative tools"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsHypModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                >
                  Save Assumption
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
