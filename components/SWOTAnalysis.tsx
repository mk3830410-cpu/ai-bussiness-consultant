import React, { useState, useMemo } from 'react';
import { SWOT, StrategyResponse } from '../types';
import { 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  AlertOctagon, 
  Copy, 
  Check, 
  Plus, 
  Search, 
  Filter, 
  Sparkles, 
  Info, 
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  RotateCcw
} from 'lucide-react';
import { useToast } from './Toast';

export interface SWOTAnalysisProps {
  strategy?: StrategyResponse | null;
  swot?: SWOT | null;
  isPrintable?: boolean;
  className?: string;
}

type QuadrantFilter = 'all' | 'strengths' | 'weaknesses' | 'opportunities' | 'threats';

export const SWOTAnalysis: React.FC<SWOTAnalysisProps> = ({
  strategy,
  swot: directSwot,
  isPrintable = false,
  className = '',
}) => {
  const { showToast } = useToast();

  // Extract from direct prop or nested marketAnalysis
  const effectiveSwot: SWOT | null = directSwot || strategy?.marketAnalysis?.swot || null;

  const initialStrengths = effectiveSwot?.strengths || [];
  const initialWeaknesses = effectiveSwot?.weaknesses || [];
  const initialOpportunities = effectiveSwot?.opportunities || [];
  const initialThreats = effectiveSwot?.threats || [];

  const [strengths, setStrengths] = useState<string[]>(initialStrengths);
  const [weaknesses, setWeaknesses] = useState<string[]>(initialWeaknesses);
  const [opportunities, setOpportunities] = useState<string[]>(initialOpportunities);
  const [threats, setThreats] = useState<string[]>(initialThreats);

  // Sync if props update
  React.useEffect(() => {
    setStrengths(effectiveSwot?.strengths || []);
    setWeaknesses(effectiveSwot?.weaknesses || []);
    setOpportunities(effectiveSwot?.opportunities || []);
    setThreats(effectiveSwot?.threats || []);
  }, [effectiveSwot]);

  const [activeFilter, setActiveFilter] = useState<QuadrantFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [addingTo, setAddingTo] = useState<QuadrantFilter | null>(null);
  const [newItemText, setNewItemText] = useState('');

  const hasData = strengths.length > 0 || weaknesses.length > 0 || opportunities.length > 0 || threats.length > 0;

  // Filter items by search query
  const filterItems = (items: string[]) => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(item => item.toLowerCase().includes(q));
  };

  const filteredStrengths = filterItems(strengths);
  const filteredWeaknesses = filterItems(weaknesses);
  const filteredOpportunities = filterItems(opportunities);
  const filteredThreats = filterItems(threats);

  // Total counts
  const totalFactors = strengths.length + weaknesses.length + opportunities.length + threats.length;
  const internalCount = strengths.length + weaknesses.length;
  const externalCount = opportunities.length + threats.length;
  const helpfulCount = strengths.length + opportunities.length;
  const harmfulCount = weaknesses.length + threats.length;

  const handleCopyQuadrant = (title: string, items: string[]) => {
    const text = `${title} (${items.length}):\n${items.map((it, idx) => `  ${idx + 1}. ${it}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    showToast(`Copied ${title} to clipboard`, 'success', 'copy');
  };

  const handleCopyEntireSwot = () => {
    const text = [
      '=== STRATIQ SWOT ANALYSIS ===',
      `Evaluated for: ${(strategy as any)?.brandIdentity?.companyNameSuggestions?.[0] || 'Startup'}`,
      `Total Strategic Factors: ${totalFactors} (${internalCount} Internal, ${externalCount} External)`,
      '',
      `1. STRENGTHS (Internal • Helpful - ${strengths.length} items):`,
      ...strengths.map((s, i) => `  [+] ${s}`),
      '',
      `2. WEAKNESSES (Internal • Harmful - ${weaknesses.length} items):`,
      ...weaknesses.map((w, i) => `  [-] ${w}`),
      '',
      `3. OPPORTUNITIES (External • Helpful - ${opportunities.length} items):`,
      ...opportunities.map((o, i) => `  [+] ${o}`),
      '',
      `4. THREATS (External • Harmful - ${threats.length} items):`,
      ...threats.map((t, i) => `  [-] ${t}`),
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Full SWOT Analysis copied to clipboard!', 'success', 'copy');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddItem = (quadrant: QuadrantFilter) => {
    if (!newItemText.trim()) return;
    const text = newItemText.trim();
    if (quadrant === 'strengths') setStrengths(prev => [...prev, text]);
    else if (quadrant === 'weaknesses') setWeaknesses(prev => [...prev, text]);
    else if (quadrant === 'opportunities') setOpportunities(prev => [...prev, text]);
    else if (quadrant === 'threats') setThreats(prev => [...prev, text]);

    setNewItemText('');
    setAddingTo(null);
    showToast(`Added item to ${quadrant.toUpperCase()}`, 'success');
  };

  const handleResetToGenerated = () => {
    setStrengths(effectiveSwot?.strengths || []);
    setWeaknesses(effectiveSwot?.weaknesses || []);
    setOpportunities(effectiveSwot?.opportunities || []);
    setThreats(effectiveSwot?.threats || []);
    setSearchQuery('');
    showToast('Reset SWOT to AI-generated baseline', 'info');
  };

  if (!hasData) {
    return (
      <div className="p-8 text-center bg-gray-900/60 rounded-2xl border border-gray-800 text-gray-400">
        <Info className="w-8 h-8 mx-auto text-indigo-400 mb-2 opacity-80" />
        <p className="text-sm font-semibold text-white">SWOT insights aren't available for this strategy yet.</p>
        <p className="text-xs text-gray-400 mt-1">Generate a comprehensive strategy analysis to evaluate the 2x2 SWOT quadrants.</p>
      </div>
    );
  }

  // Quadrants configuration
  const quadrants = [
    {
      key: 'strengths' as const,
      letter: 'S',
      title: 'Strengths',
      subtitle: 'Internal Strengths & Advantages',
      axisOrigin: 'Internal Origin',
      axisEffect: 'Helpful',
      items: filteredStrengths,
      rawCount: strengths.length,
      icon: ShieldCheck,
      cardBorder: 'border-emerald-500/40 hover:border-emerald-500/70',
      activeRing: 'ring-2 ring-emerald-500/30',
      cardBg: 'bg-emerald-950/20',
      headerBg: 'bg-emerald-950/40',
      badgeStyle: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      iconColor: 'text-emerald-400',
      bulletColor: 'bg-emerald-400',
      positionTag: 'Top-Left Quadrant',
      definition: 'Attributes of the organization that provide competitive advantage and unique leverage.',
    },
    {
      key: 'weaknesses' as const,
      letter: 'W',
      title: 'Weaknesses',
      subtitle: 'Internal Vulnerabilities & Gaps',
      axisOrigin: 'Internal Origin',
      axisEffect: 'Harmful',
      items: filteredWeaknesses,
      rawCount: weaknesses.length,
      icon: AlertTriangle,
      cardBorder: 'border-rose-500/40 hover:border-rose-500/70',
      activeRing: 'ring-2 ring-rose-500/30',
      cardBg: 'bg-rose-950/20',
      headerBg: 'bg-rose-950/40',
      badgeStyle: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      iconColor: 'text-rose-400',
      bulletColor: 'bg-rose-400',
      positionTag: 'Top-Right Quadrant',
      definition: 'Internal attributes or resource limitations that place the business at a disadvantage.',
    },
    {
      key: 'opportunities' as const,
      letter: 'O',
      title: 'Opportunities',
      subtitle: 'External Market Openings',
      axisOrigin: 'External Origin',
      axisEffect: 'Helpful',
      items: filteredOpportunities,
      rawCount: opportunities.length,
      icon: TrendingUp,
      cardBorder: 'border-sky-500/40 hover:border-sky-500/70',
      activeRing: 'ring-2 ring-sky-500/30',
      cardBg: 'bg-sky-950/20',
      headerBg: 'bg-sky-950/40',
      badgeStyle: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      iconColor: 'text-sky-400',
      bulletColor: 'bg-sky-400',
      positionTag: 'Bottom-Left Quadrant',
      definition: 'External environment trends, industry shifts, or customer demands the startup can exploit.',
    },
    {
      key: 'threats' as const,
      letter: 'T',
      title: 'Threats',
      subtitle: 'External Risks & Headwinds',
      axisOrigin: 'External Origin',
      axisEffect: 'Harmful',
      items: filteredThreats,
      rawCount: threats.length,
      icon: AlertOctagon,
      cardBorder: 'border-amber-500/40 hover:border-amber-500/70',
      activeRing: 'ring-2 ring-amber-500/30',
      cardBg: 'bg-amber-950/20',
      headerBg: 'bg-amber-950/40',
      badgeStyle: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      iconColor: 'text-amber-400',
      bulletColor: 'bg-amber-400',
      positionTag: 'Bottom-Right Quadrant',
      definition: 'External elements and competitor actions that could jeopardize business trajectory.',
    },
  ];

  const displayedQuadrants = activeFilter === 'all'
    ? quadrants
    : quadrants.filter(q => q.key === activeFilter);

  // Clean printable view
  if (isPrintable) {
    return (
      <div className="space-y-4 text-gray-100">
        <div className="border-b border-gray-700 pb-2">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>SWOT Strategic Analysis (2×2 Matrix)</span>
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Total Factors: {totalFactors} ({internalCount} Internal, {externalCount} External)
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {quadrants.map(q => (
            <div key={q.key} className={`p-4 rounded-xl border ${q.cardBorder} bg-gray-900/90`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-white">
                  {q.title} ({q.letter})
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                  {q.axisOrigin}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-gray-300">
                {q.items.map((it, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div id="swot-analysis-component" className={`space-y-5 ${className}`}>
      {/* Top Header & Matrix Overview */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-1">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <span>Strategic 2×2 Matrix</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {totalFactors} Strategic Factors
              </span>
            </h4>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Internal organizational attributes balanced against external market and competitive dynamics.
          </p>
        </div>

        {/* Action Controls: Search, Copy, Reset */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gray-500" />
            <input
              type="text"
              placeholder="Filter SWOT items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-gray-900 border border-gray-700 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-36 sm:w-44"
            />
          </div>

          <button
            type="button"
            onClick={handleCopyEntireSwot}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-750 text-xs font-semibold text-gray-300 hover:text-white border border-gray-700 transition-all shadow-sm"
            title="Copy full 2x2 SWOT analysis"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetToGenerated}
            className="p-1.5 rounded-xl bg-gray-800/80 hover:bg-gray-750 text-gray-400 hover:text-gray-200 border border-gray-700 transition-all"
            title="Reset SWOT to original baseline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Tabs & Strategic Balance Strip */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-gray-950/70 rounded-2xl border border-gray-800">
        {/* Quadrant selector buttons */}
        <div className="inline-flex items-center p-1 rounded-xl bg-gray-900/90 border border-gray-800 text-xs gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-lg font-semibold transition-all ${
              activeFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            All 4 Quadrants
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('strengths')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeFilter === 'strengths'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-gray-400 hover:text-emerald-300'
            }`}
          >
            <span>S</span>
            <span className="text-[10px] opacity-70">({strengths.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('weaknesses')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeFilter === 'weaknesses'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-gray-400 hover:text-rose-300'
            }`}
          >
            <span>W</span>
            <span className="text-[10px] opacity-70">({weaknesses.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('opportunities')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeFilter === 'opportunities'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-gray-400 hover:text-sky-300'
            }`}
          >
            <span>O</span>
            <span className="text-[10px] opacity-70">({opportunities.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('threats')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              activeFilter === 'threats'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-gray-400 hover:text-amber-300'
            }`}
          >
            <span>T</span>
            <span className="text-[10px] opacity-70">({threats.length})</span>
          </button>
        </div>

        {/* Strategic Factor Balance Indicator */}
        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Helpful: <strong className="text-white">{helpfulCount}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            <span>Harmful: <strong className="text-white">{harmfulCount}</strong></span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 border-l border-gray-800 pl-3">
            <span>Internal / External: <strong className="text-indigo-300">{internalCount} / {externalCount}</strong></span>
          </div>
        </div>
      </div>

      {/* Axis Guide (Shown when all 4 quadrants visible) */}
      {activeFilter === 'all' && (
        <div className="grid grid-cols-2 gap-4 text-[11px] font-semibold tracking-wider text-gray-400 uppercase text-center px-1">
          <div className="flex items-center justify-center gap-2 py-1.5 rounded-xl bg-gray-900/60 border border-gray-800">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Helpful (Positive Levers)</span>
          </div>
          <div className="flex items-center justify-center gap-2 py-1.5 rounded-xl bg-gray-900/60 border border-gray-800">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            <span>Harmful (Challenges & Risks)</span>
          </div>
        </div>
      )}

      {/* CLEAN 2x2 QUADRANT GRID */}
      <div 
        id="swot-2x2-grid"
        className={`grid gap-4 ${
          activeFilter === 'all'
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1'
        }`}
      >
        {displayedQuadrants.map((q) => {
          const Icon = q.icon;
          const isAdding = addingTo === q.key;

          return (
            <div
              key={q.key}
              className={`p-5 rounded-2xl border ${q.cardBorder} ${q.cardBg} flex flex-col justify-between transition-all duration-200 shadow-xl relative group`}
            >
              <div>
                {/* Quadrant Header */}
                <div className="flex items-center justify-between gap-3 mb-3.5 border-b border-gray-800/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-gray-900/90 border border-gray-800 shadow-sm">
                      <Icon className={`w-4 h-4 ${q.iconColor}`} />
                    </div>
                    <div>
                      <h4 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                        <span>{q.title}</span>
                        <span className="text-[11px] font-mono font-bold text-gray-400">({q.letter})</span>
                      </h4>
                      <div className="flex items-center gap-1.5 text-[10px] text-gray-400 mt-0.5">
                        <span className="font-semibold text-gray-300">{q.axisOrigin}</span>
                        <span>•</span>
                        <span>{q.axisEffect}</span>
                      </div>
                    </div>
                  </div>

                  {/* Top-Right: Count Badge & Copy Action */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyQuadrant(q.title, q.items)}
                      className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800/80 transition-colors"
                      title={`Copy ${q.title} items`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${q.badgeStyle}`}>
                      {q.rawCount} points
                    </span>
                  </div>
                </div>

                {/* Subtitle / Definition */}
                <p className="text-[11px] text-gray-400 italic mb-3 leading-relaxed">
                  {q.definition}
                </p>

                {/* Items List */}
                {q.items.length > 0 ? (
                  <ul className="space-y-2.5">
                    {q.items.map((item, idx) => (
                      <li key={idx} className="text-xs text-gray-200 flex items-start gap-2.5 leading-relaxed bg-gray-950/40 p-2.5 rounded-xl border border-gray-800/60 hover:border-gray-700/80 transition-colors">
                        <span className={`w-1.5 h-1.5 rounded-full ${q.bulletColor} mt-1.5 shrink-0`} />
                        <span className="flex-1">{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs italic text-gray-500 py-3 text-center">
                    {searchQuery ? 'No matching points found for current filter.' : 'No items identified in this category.'}
                  </p>
                )}
              </div>

              {/* Bottom: Add Custom Point Form */}
              <div className="mt-4 pt-3 border-t border-gray-800/80">
                {isAdding ? (
                  <div className="space-y-2 animate-fadeIn">
                    <input
                      type="text"
                      placeholder={`Add new ${q.title.toLowerCase()} insight...`}
                      value={newItemText}
                      onChange={(e) => setNewItemText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(q.key);
                        }
                      }}
                      autoFocus
                      className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex justify-end gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingTo(null);
                          setNewItemText('');
                        }}
                        className="px-2.5 py-1 text-gray-400 hover:text-white rounded-lg text-[11px]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddItem(q.key)}
                        disabled={!newItemText.trim()}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold rounded-lg text-[11px] shadow-sm"
                      >
                        Add Insight
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingTo(q.key);
                      setNewItemText('');
                    }}
                    className="text-[11px] font-semibold text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors group-hover:text-indigo-300"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Add custom {q.title.toLowerCase().slice(0, -1)}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SWOTAnalysis;
