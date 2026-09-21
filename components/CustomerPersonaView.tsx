import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Target, 
  HelpCircle, 
  Edit3, 
  Save, 
  Sparkles, 
  ArrowRight, 
  Search, 
  Radio, 
  Check, 
  Copy,
  Users
} from 'lucide-react';
import { CustomerPersona, BusinessMemory } from '../types';
import { loadCustomerPersona, saveCustomerPersona, generateInitialCustomerPersona } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface CustomerPersonaViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const CustomerPersonaView: React.FC<CustomerPersonaViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [persona, setPersona] = useState<CustomerPersona | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadCustomerPersona(userId);
      if (mounted) {
        if (existing) {
          setPersona(existing);
        } else {
          const generated = generateInitialCustomerPersona(businessMemory);
          setPersona(generated);
          await saveCustomerPersona(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: CustomerPersona) => {
    setSaving(true);
    setPersona(updated);
    await saveCustomerPersona(userId, updated);
    setSaving(false);
    setEditingField(null);
    showToast('Customer Persona updated!', 'success');
  };

  const copyPersona = () => {
    if (!persona) return;
    const text = `# Ideal Customer Profile (ICP): ${persona.segment}
**Venture:** ${persona.businessName}

### Core Frustrations & Pain Points:
${persona.problems.map(p => `- ${p}`).join('\n')}

### Desired Outcomes & Goals:
${persona.goals.map(g => `- ${g}`).join('\n')}

### Buying Motivations:
${persona.buyingMotivation.map(b => `- ${b}`).join('\n')}

### Common Objections:
${persona.objections.map(o => `- ${o}`).join('\n')}

### Purchasing Triggers:
${persona.triggers.map(t => `- ${t}`).join('\n')}

### Where They Search:
${persona.whereTheySearch.map(w => `- ${w}`).join('\n')}

### Preferred Channels:
${persona.preferredChannels.map(c => `- ${c}`).join('\n')}
`;
    navigator.clipboard.writeText(text);
    showToast('Customer Persona copied to clipboard!', 'success');
  };

  if (loading || !persona) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <UserCheck className="w-8 h-8 text-indigo-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Profiling Ideal Customer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Ideal Customer Profile (ICP)"
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <UserCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Ideal Customer Profile (ICP)
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            A precise portrait of the exact buyer who experiences the most urgent pain and has willingness to pay.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={copyPersona}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Copy Profile
          </button>
        </div>
      </div>

      {/* Primary Segment Header */}
      <div className="p-6 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/30 via-slate-900 to-purple-950/30 mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block mb-1">
          Primary Customer Segment
        </span>
        <input
          type="text"
          value={persona.segment}
          onChange={(e) => setPersona({ ...persona, segment: e.target.value })}
          onBlur={() => handleSave(persona)}
          className="text-xl sm:text-2xl font-bold text-slate-100 bg-transparent w-full border-b border-transparent hover:border-slate-700 focus:border-indigo-500 focus:outline-none transition-colors"
        />
        <p className="text-xs text-slate-400 mt-2">
          Click any field below to edit details. Updates sync automatically to your business memory.
        </p>
      </div>

      {/* Grid of 6 Core Dimensions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Urgent Problems */}
        <div className="p-5 rounded-xl border border-rose-500/20 bg-rose-950/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-3 flex items-center gap-1.5">
            <Target className="w-4 h-4" /> Urgent Frustrations & Pains
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {persona.problems.map((prob, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span>{prob}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 2. Desired Outcomes */}
        <div className="p-5 rounded-xl border border-emerald-500/20 bg-emerald-950/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
            <Check className="w-4 h-4" /> Desired Outcomes & Goals
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {persona.goals.map((goal, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 3. Buying Motivations */}
        <div className="p-5 rounded-xl border border-indigo-500/20 bg-indigo-950/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Buying Motivations & Urgency
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {persona.buyingMotivation.map((mot, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>{mot}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 4. Objections & Hesitations */}
        <div className="p-5 rounded-xl border border-amber-500/20 bg-amber-950/10">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" /> Common Objections
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {persona.objections.map((obj, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 5. Where They Search */}
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900">
          <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-3 flex items-center gap-1.5">
            <Search className="w-4 h-4" /> Where They Search For Answers
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {persona.whereTheySearch.map((src, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-sky-400 font-bold">•</span>
                <span>{src}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 6. Preferred Channels */}
        <div className="p-5 rounded-xl border border-slate-800 bg-slate-900">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 mb-3 flex items-center gap-1.5">
            <Radio className="w-4 h-4" /> Preferred Touchpoint Channels
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {persona.preferredChannels.map((chan, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-purple-400 font-bold">•</span>
                <span>{chan}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* No Dead Ends Action Footer */}
      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Action:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Formulate your commercial Offer packages or generate customer interview questions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('discovery')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Customer Discovery
              </button>
              <button
                type="button"
                onClick={() => onNavigate('offer')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Build My Offer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
