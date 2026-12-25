import React, { useMemo, useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Presentation,
  Maximize2,
  Minimize2,
  Edit3,
  Check,
  Plus,
  Trash2,
  Copy,
  Users,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import {
  AnalysisResult,
  BusinessMemory,
  SavedStrategy,
  StrategyResponse,
  TeamMember,
} from '../types';
import { parseFinancialString, formatCurrency } from './FinancialCharts';
import { AnimatedCurrencyCounter, AnimatedCounter } from './AnimatedCounter';
import {
  DeckTheme,
  SlideData,
  SlideFinancialRow,
  SlideTeamMember,
  downloadGoogleSlidesDeck,
  downloadPitchDeckMarkdown,
  downloadPitchDeckPdf,
} from '../services/slidesExportService';
import { GoogleSlidesExportModal } from './GoogleSlidesExportModal';
import { useToast } from './Toast';

interface PitchDeckGeneratorViewProps {
  activeStrategy: SavedStrategy | null;
  analysisResult: AnalysisResult | null;
  savedStrategies: SavedStrategy[];
  businessMemory: BusinessMemory | null;
  teamMembers: TeamMember[];
  founderName?: string;
  onStartNewAnalysis: () => void;
}

const SLIDE_ACCENTS = [
  '#6366f1',
  '#f43f5e',
  '#10b981',
  '#0284c7',
  '#8b5cf6',
  '#f59e0b',
  '#10b981',
  '#6366f1',
  '#06b6d4',
  '#8b5cf6',
];

function buildInitialTeamRoster(teamMembers: TeamMember[], founderName: string): SlideTeamMember[] {
  const roster: SlideTeamMember[] = [
    {
      name: founderName || 'Founder & CEO',
      role: 'CEO & Product Lead',
      focus: 'Strategy, customer discovery, fundraising, and product execution.',
      status: 'Active',
    },
  ];

  teamMembers.forEach((m) => {
    roster.push({
      name: m.email.split('@')[0].replace(/[._-]/g, ' '),
      role: m.role === 'editor' ? 'Core Collaborator' : 'Advisor / Reviewer',
      focus: `Workspace member (${m.email})`,
      status: m.status === 'active' ? 'Active' : 'Hiring',
    });
  });

  if (roster.length < 3) {
    roster.push({
      name: 'Planned Hire',
      role: 'Founding Engineer',
      focus: 'Build core MVP, API architecture, and analytics pipeline.',
      status: 'Hiring',
    });
  }
  if (roster.length < 4) {
    roster.push({
      name: 'Planned Hire',
      role: 'Head of Growth / GTM',
      focus: 'Own early adopter acquisition, outbound pipeline, and launch campaigns.',
      status: 'Hiring',
    });
  }

  return roster;
}

export const PitchDeckGeneratorView: React.FC<PitchDeckGeneratorViewProps> = ({
  activeStrategy,
  analysisResult,
  savedStrategies,
  businessMemory,
  teamMembers,
  founderName = 'Founder',
  onStartNewAnalysis,
}) => {
  const { showToast } = useToast();

  // Source strategy selection
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>(
    activeStrategy?.id || savedStrategies[0]?.id || 'active'
  );
  const [deckTheme, setDeckTheme] = useState<DeckTheme>('dark');
  const [includeNotesInPdf, setIncludeNotesInPdf] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showGoogleSlidesModal, setShowGoogleSlidesModal] = useState(false);
  const [copiedOutline, setCopiedOutline] = useState(false);
  const [slideOverrides, setSlideOverrides] = useState<Record<number, Partial<SlideData>>>({});

  const [teamRoster, setTeamRoster] = useState<SlideTeamMember[]>(() =>
    buildInitialTeamRoster(teamMembers, founderName)
  );
  const [newMember, setNewMember] = useState<SlideTeamMember>({
    name: '',
    role: '',
    focus: '',
    status: 'Hiring',
  });

  const resolvedStrategy: StrategyResponse | null = useMemo(() => {
    if (selectedStrategyId === 'active' && analysisResult && 'ideaValidation' in analysisResult) {
      return analysisResult as StrategyResponse;
    }
    const found = savedStrategies.find((s) => s.id === selectedStrategyId);
    if (found?.result && 'ideaValidation' in found.result) {
      return found.result as StrategyResponse;
    }
    if (activeStrategy?.result && 'ideaValidation' in activeStrategy.result) {
      return activeStrategy.result as StrategyResponse;
    }
    if (analysisResult && 'ideaValidation' in analysisResult) {
      return analysisResult as StrategyResponse;
    }
    return null;
  }, [selectedStrategyId, analysisResult, savedStrategies, activeStrategy]);

  const companyName =
    resolvedStrategy?.brandIdentity?.companyNameSuggestions?.[0] ||
    savedStrategies.find((s) => s.id === selectedStrategyId)?.businessName ||
    activeStrategy?.businessName ||
    businessMemory?.businessName ||
    'StratIQ Venture';

  const financialRows: SlideFinancialRow[] = useMemo(() => {
    const projs = resolvedStrategy?.financialProjections || [];
    if (projs.length > 0) {
      return projs.map((p) => {
        const revNum = parseFinancialString(p.revenue);
        const costNum = parseFinancialString(p.costs);
        const profitNum = revNum - costNum;
        return {
          label: `Year ${p.year}`,
          revenue: p.revenue || formatCurrency(revNum),
          revenueNum: revNum,
          costs: p.costs || formatCurrency(costNum),
          costsNum: costNum,
          profit: formatCurrency(profitNum),
        };
      });
    }
    return [
      { label: 'Year 1', revenue: '$120k', revenueNum: 120000, costs: '$95k', costsNum: 95000, profit: '$25k' },
      { label: 'Year 2', revenue: '$480k', revenueNum: 480000, costs: '$260k', costsNum: 260000, profit: '$220k' },
      { label: 'Year 3', revenue: '$1.4M', revenueNum: 1400000, costs: '$590k', costsNum: 590000, profit: '$810k' },
    ];
  }, [resolvedStrategy]);

  const financialTotals = useMemo(() => {
    const rev = financialRows.reduce((s, r) => s + r.revenueNum, 0);
    const costs = financialRows.reduce((s, r) => s + r.costsNum, 0);
    const profit = rev - costs;
    const margin = rev > 0 ? Math.round((profit / rev) * 100) : 0;
    return { rev, costs, profit, margin };
  }, [financialRows]);

  const baseSlides: SlideData[] = useMemo(() => {
    const raw = resolvedStrategy as any;
    const tagline =
      resolvedStrategy?.brandIdentity?.sloganSuggestions?.[0] ||
      resolvedStrategy?.uniqueValueProposition ||
      businessMemory?.positioning ||
      'Focused execution blueprint compiled from live strategy data.';

    const scoreRaw = resolvedStrategy?.ideaValidation?.score;
    const normalizedScore =
      typeof scoreRaw === 'number'
        ? scoreRaw > 10
          ? `${Math.round(scoreRaw)}/100`
          : `${scoreRaw.toFixed(1)}/10`
        : '—';

    const targetAudience =
      resolvedStrategy?.marketAnalysis?.targetAudience ||
      businessMemory?.targetCustomer ||
      'Early-stage teams and underserved buyers';

    const actionPlan = resolvedStrategy?.actionPlan as any;
    const day30: string[] = actionPlan?.day30 || actionPlan?.days30 || [];
    const day60: string[] = actionPlan?.day60 || actionPlan?.days60 || [];
    const day90: string[] = actionPlan?.day90 || actionPlan?.days90 || [];

    const competitors = (resolvedStrategy?.marketAnalysis?.competitors || []).slice(0, 4);
    const pricing = (resolvedStrategy?.pricingModels || []).slice(0, 4);
    const funding = raw?.fundingStrategy;

    return [
      {
        id: 1,
        kind: 'cover',
        badge: 'Cover & Vision',
        title: companyName,
        subtitle: tagline,
        accentColor: SLIDE_ACCENTS[0],
        kpis: [
          { label: 'Validation Score', value: normalizedScore },
          { label: '3-Yr Projected Revenue', value: formatCurrency(financialTotals.rev) },
          { label: 'Team Plan', value: `${teamRoster.length} roles` },
          { label: 'Stage', value: businessMemory?.stage || 'Seed / MVP' },
        ],
        points: [
          `Target Audience: ${targetAudience}`,
          `Core Positioning: ${resolvedStrategy?.marketAnalysis?.uniqueSellingProposition || tagline}`,
        ],
        speakerNotes: `Introduce ${companyName} in one clear sentence: who you serve, the friction you remove, and the milestone you are targeting next.`,
      },
      {
        id: 2,
        kind: 'standard',
        badge: 'Problem Statement',
        title: 'The Market Friction',
        subtitle: 'Why current alternatives leave customers underserved',
        accentColor: SLIDE_ACCENTS[1],
        points:
          resolvedStrategy?.targetAudienceDetails?.customerPainPoints?.slice(0, 4) ||
          (businessMemory?.problem
            ? [
                businessMemory.problem,
                'Fragmented workflows slow down execution and increase operational cost.',
                'Existing tools lack tailored guidance aligned with early-stage resource constraints.',
              ]
            : [
                'Run a Deep Dive strategy analysis to populate validated customer pain points.',
                'Highlight concrete time, revenue, or compliance costs customers experience today.',
                'Tie every pain point to a measurable buyer priority.',
              ]),
        speakerNotes: 'Lead with a vivid customer story so investors immediately feel the urgency of the problem.',
      },
      {
        id: 3,
        kind: 'standard',
        badge: 'Solution & Product',
        title: 'Our Solution',
        subtitle: resolvedStrategy?.marketAnalysis?.uniqueSellingProposition || 'Streamlined product built for measurable outcomes',
        accentColor: SLIDE_ACCENTS[2],
        points: [
          ...(resolvedStrategy?.executiveSummary ? [resolvedStrategy.executiveSummary.slice(0, 190)] : []),
          ...(resolvedStrategy?.ideaValidation?.suggestions?.slice(0, 3) || [
            businessMemory?.solution || 'Deliver an end-to-end workflow that replaces manual coordination.',
            'Built for fast onboarding and immediate measurable ROI.',
            'Designed to compound value as customer data and history grow.',
          ]),
        ].slice(0, 4),
        speakerNotes: 'Explain how the product directly eliminates the pain points from Slide 2 and what makes the experience 10x faster.',
      },
      {
        id: 4,
        kind: 'standard',
        badge: 'Market Opportunity',
        title: 'Target Customer & Market',
        subtitle: 'Who buys first and how the account expands',
        accentColor: SLIDE_ACCENTS[3],
        points: [
          `Primary Audience: ${targetAudience}`,
          `Ideal Persona: ${
            resolvedStrategy?.customerPersonas?.[0]
              ? `${resolvedStrategy.customerPersonas[0].name || 'Primary Buyer'} — ${
                  resolvedStrategy.customerPersonas[0].segment ||
                  (resolvedStrategy.customerPersonas[0] as any).role ||
                  resolvedStrategy.customerPersonas[0].demographics ||
                  'Decision Maker'
                }`
              : businessMemory?.targetCustomer || 'Operational decision-maker with clear budget ownership'
          }`,
          `Buying Behavior: ${
            resolvedStrategy?.targetAudienceDetails?.buyingBehavior || 'Evaluates payback speed, ease of rollout, and low switching risk.'
          }`,
        ],
        speakerNotes: 'Be specific about the initial wedge segment before expanding into adjacent markets.',
      },
      {
        id: 5,
        kind: 'standard',
        badge: 'Competitive Landscape',
        title: 'Competition & Differentiation',
        subtitle: 'Clear positioning against incumbents and status-quo workarounds',
        accentColor: SLIDE_ACCENTS[4],
        points:
          competitors.length > 0
            ? competitors.map((c) => `${c.name}: ${c.analysis}`)
            : [
                'Status quo spreadsheets and ad-hoc templates create high error rates and low accountability.',
                'Differentiate through focused workflow depth, faster time-to-value, and transparent pricing.',
              ],
        speakerNotes: 'Acknowledge real competitors respectfully and spotlight the specific edge buyers switch for.',
      },
      {
        id: 6,
        kind: 'standard',
        badge: 'Business Model',
        title: 'Pricing & Monetization',
        subtitle: businessMemory?.pricing || 'Repeatable revenue model aligned with customer value',
        accentColor: SLIDE_ACCENTS[5],
        points:
          pricing.length > 0
            ? pricing.map((p: any) => {
                const label = p.name || p.tier || 'Tier';
                const extra = p.price || p.targetCustomer || '';
                return extra ? `${label} (${extra}): ${p.description}` : `${label}: ${p.description}`;
              })
            : [
                'Self-serve entry tier drives low-CAC acquisition and fast product activation.',
                'Paid core tier monetizes teams unlocking full workflow automation and exports.',
                'Higher-tier advisory or multi-seat packages support expansion revenue.',
              ],
        speakerNotes: 'Walk through unit economics, gross margin profile, and expansion triggers across tiers.',
      },
      {
        id: 7,
        kind: 'financial',
        badge: 'Financial Summary',
        title: '3-Year Financial Projections',
        subtitle: 'Summary compiled directly from your strategy model',
        accentColor: SLIDE_ACCENTS[6],
        financialRows,
        kpis: [
          { label: 'Cumulative Revenue', value: formatCurrency(financialTotals.rev) },
          { label: 'Cumulative Costs', value: formatCurrency(financialTotals.costs) },
          { label: 'Net Operating Margin', value: formatCurrency(financialTotals.profit) },
          { label: 'Overall Margin', value: `${financialTotals.margin}%` },
        ],
        points: resolvedStrategy?.financialProjections?.map(
          (f) => `Year ${f.year}: ${f.revenue} revenue vs ${f.costs} costs — ${f.assumptions}`
        ) || ['Projections shown reflect baseline planning estimates.'],
        speakerNotes: 'Anchor the conversation on the underlying growth assumptions and path to capital efficiency.',
      },
      {
        id: 8,
        kind: 'standard',
        badge: 'Execution Roadmap',
        title: '30 / 60 / 90-Day Plan',
        subtitle: 'Near-term milestones proving traction before scaling spend',
        accentColor: SLIDE_ACCENTS[7],
        points: [
          `Days 1–30: ${day30[0] || 'Ship core MVP and validate onboarding with initial design partners.'}`,
          `Days 31–60: ${day60[0] || 'Measure retention, iterate on feedback, and launch repeatable acquisition.'}`,
          `Days 61–90: ${day90[0] || 'Scale winning channel, lock pricing tiers, and prepare investor metrics.'}`,
          ...(actionPlan?.keyMilestones?.slice(0, 1) || []),
        ].slice(0, 4),
        speakerNotes: 'Show investors concrete execution discipline with measurable gates every 30 days.',
      },
      {
        id: 9,
        kind: 'team',
        badge: 'Team & Hiring Plan',
        title: 'Team & Planned Key Hires',
        subtitle: `${teamRoster.filter((m) => m.status === 'Active').length} active · ${
          teamRoster.filter((m) => m.status === 'Hiring').length
        } planned roles`,
        accentColor: SLIDE_ACCENTS[8],
        teamMembers: teamRoster,
        points: teamRoster.map((m) => `${m.name} — ${m.role} (${m.status}): ${m.focus}`),
        speakerNotes: 'Highlight relevant domain expertise on the founding team and why each planned hire unlocks the next milestone.',
      },
      {
        id: 10,
        kind: 'ask',
        badge: 'The Ask & Funds',
        title: funding?.recommendedStage || 'Funding & Use of Funds',
        subtitle: funding?.estimatedRaiseAmount
          ? `Estimated Target Raise: ${funding.estimatedRaiseAmount}`
          : 'Capital plan aligned to reaching next commercial milestone',
        accentColor: SLIDE_ACCENTS[9],
        points:
          funding?.useOfFunds?.length > 0
            ? funding.useOfFunds
            : [
                'Product & Engineering (45%): accelerate roadmap delivery and reliability.',
                'Go-To-Market & Growth (35%): customer acquisition, partnerships, and launch campaigns.',
                'Operations & Reserve (20%): compliance, infrastructure, and runway buffer.',
              ],
        speakerNotes: 'Close cleanly with how much you are raising, runway length, and the exact milestones the round unlocks.',
      },
    ];
  }, [resolvedStrategy, businessMemory, companyName, financialRows, financialTotals, teamRoster]);

  const slides: SlideData[] = useMemo(
    () => baseSlides.map((s) => ({ ...s, ...(slideOverrides[s.id] || {}) })),
    [baseSlides, slideOverrides]
  );

  const currentSlide = slides[currentIndex] || slides[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') setCurrentIndex((i) => (i + 1) % slides.length);
      if (e.key === 'ArrowLeft') setCurrentIndex((i) => (i - 1 + slides.length) % slides.length);
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slides.length, isFullscreen]);

  const updateCurrentSlide = (patch: Partial<SlideData>) => {
    setSlideOverrides((prev) => ({
      ...prev,
      [currentSlide.id]: { ...(prev[currentSlide.id] || {}), ...patch },
    }));
  };

  const handleAddTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.role.trim()) return;
    setTeamRoster((prev) => [...prev, { ...newMember, name: newMember.name.trim(), role: newMember.role.trim(), focus: newMember.focus.trim() || 'Core venture execution.' }]);
    setNewMember({ name: '', role: '', focus: '', status: 'Hiring' });
    showToast('Added role to team plan slide', 'success');
  };

  const handleRemoveTeamMember = (index: number) => {
    setTeamRoster((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDownloadPdf = () => {
    try {
      downloadPitchDeckPdf(companyName, slides, {
        theme: deckTheme,
        includeSpeakerNotes: includeNotesInPdf,
      });
      showToast(`Downloaded ${companyName} 10-slide PDF deck`, 'success', 'download');
    } catch (err: any) {
      showToast('PDF download failed: ' + (err?.message || 'Unexpected error'), 'error');
    }
  };

  const handleDownloadHtml = () => {
    downloadGoogleSlidesDeck(companyName, slides, deckTheme);
    showToast('Downloaded HTML pitch deck presentation', 'success', 'download');
  };

  const handleDownloadMarkdown = () => {
    downloadPitchDeckMarkdown(companyName, slides);
    showToast('Downloaded Markdown pitch deck outline', 'success', 'download');
  };

  const handleCopyOutline = () => {
    const text = slides
      .map(
        (s, i) =>
          `Slide ${i + 1}: ${s.title} (${s.badge})\n${
            s.subtitle ? s.subtitle + '\n' : ''
          }${s.points.map((p) => `- ${p}`).join('\n')}\nNotes: ${s.speakerNotes}`
      )
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedOutline(true);
    showToast('Copied full deck outline to clipboard', 'success', 'copy');
    setTimeout(() => setCopiedOutline(false), 2000);
  };

  // Explicit slide surface palette so preview matches exported PDF/HTML theme
  const slideCanvasClasses =
    deckTheme === 'light'
      ? 'bg-white text-slate-900 border-slate-200'
      : deckTheme === 'indigo'
        ? 'bg-[#121638] text-slate-50 border-indigo-500/35'
        : 'bg-[#0f172a] text-slate-50 border-slate-700';

  const slideSurfaceClasses =
    deckTheme === 'light'
      ? 'bg-slate-50 border-slate-200 text-slate-800'
      : deckTheme === 'indigo'
        ? 'bg-indigo-950/60 border-indigo-500/30 text-slate-100'
        : 'bg-slate-800/80 border-slate-700 text-slate-100';

  const slideMutedClasses =
    deckTheme === 'light' ? 'text-slate-600' : 'text-slate-300';

  const slideTitleClasses =
    deckTheme === 'light' ? 'text-slate-900' : 'text-white';

  const maxFinancialBar = Math.max(
    1,
    ...financialRows.map((r) => Math.max(r.revenueNum, r.costsNum))
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Primary Export Toolbar */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-5 md:p-6 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-indigo-400 mb-1">Automated Slide Compiler</p>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Investor Pitch Deck Generator
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Compiles your active strategy, 3-year financial summary, and team hiring plan into 10 widescreen downloadable slides.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF Slides</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>HTML Deck</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGoogleSlidesModal(true)}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Presentation className="w-4 h-4 text-amber-400" />
              <span>Google Slides</span>
            </button>
          </div>
        </div>

        {/* Source Strategy, Slide Theme & Utility Controls */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {savedStrategies.length > 0 && (
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-medium">Source:</span>
                <select
                  value={selectedStrategyId}
                  onChange={(e) => {
                    setSelectedStrategyId(e.target.value);
                    setSlideOverrides({});
                  }}
                  className="bg-slate-800 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5"
                >
                  {analysisResult && 'ideaValidation' in analysisResult && (
                    <option value="active">Current Analysis Session</option>
                  )}
                  {savedStrategies.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.businessName}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="flex items-center gap-1 p-1 bg-slate-800/80 border border-slate-700 rounded-lg">
              {(['dark', 'light', 'indigo'] as DeckTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDeckTheme(t)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                    deckTheme === t
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeNotesInPdf}
                onChange={(e) => setIncludeNotesInPdf(e.target.checked)}
                className="accent-indigo-500 rounded"
              />
              <span>Notes in PDF</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                isEditing
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:text-white'
              }`}
            >
              {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
              <span>{isEditing ? 'Done Editing' : 'Edit Slide'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700 hover:text-white transition-colors whitespace-nowrap"
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={handleCopyOutline}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:text-white transition-colors"
              title="Copy deck outline"
            >
              {copiedOutline ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            {Object.keys(slideOverrides).length > 0 && (
              <button
                type="button"
                onClick={() => setSlideOverrides({})}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:text-white transition-colors"
                title="Reset edits to compiled strategy"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:text-white transition-colors"
              title="Present fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty Strategy Banner */}
      {!resolvedStrategy && (
        <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
            <p className="text-xs sm:text-sm text-slate-200">
              Showing a baseline deck compiled from your Business Memory. Run a Deep Dive Strategy Analysis to automatically populate validated competitors, pricing, and 3-year projections.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold whitespace-nowrap shrink-0"
          >
            New Analysis
          </button>
        </div>
      )}

      {/* Main Stage + Filmstrip */}
      <div className={isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-6 md:p-10 flex flex-col justify-between overflow-y-auto' : 'space-y-4'}>
        {isFullscreen && (
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-white">
              {companyName} · Slide {currentIndex + 1} of {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="px-3.5 py-1.5 bg-slate-800 text-white border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Exit Fullscreen</span>
            </button>
          </div>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="absolute left-2 md:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/95 border border-slate-600 text-white hover:bg-indigo-600 flex items-center justify-center shadow-lg transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* 16:9 Widescreen Slide Preview */}
          <div
            data-preserve-white={deckTheme !== 'light' ? 'true' : undefined}
            className={`w-full min-h-[420px] md:aspect-[16/9] rounded-2xl border shadow-xl overflow-hidden flex flex-col justify-between p-6 md:p-10 relative ${slideCanvasClasses}`}
          >
            <div
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{ backgroundColor: currentSlide.accentColor || '#6366f1' }}
            />

            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-4 mb-4">
                <span
                  className="text-xs font-bold tracking-wide"
                  style={{ color: currentSlide.accentColor || '#6366f1' }}
                >
                  {String(currentIndex + 1).padStart(2, '0')} · {currentSlide.badge}
                </span>
                <span className={`text-xs font-mono tabular-nums ${slideMutedClasses}`}>
                  {companyName}
                </span>
              </div>

              {isEditing ? (
                <div className="space-y-3 mb-4">
                  <input
                    type="text"
                    value={currentSlide.title}
                    onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                    className="w-full text-xl md:text-2xl font-bold px-3 py-2 rounded-lg border bg-slate-950/60 border-slate-600 text-white"
                  />
                  <input
                    type="text"
                    value={currentSlide.subtitle || ''}
                    onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                    placeholder="Slide subtitle"
                    className="w-full text-sm px-3 py-1.5 rounded-lg border bg-slate-950/60 border-slate-600 text-slate-200"
                  />
                </div>
              ) : (
                <>
                  <h2
                    className={`font-extrabold tracking-tight leading-tight ${
                      currentSlide.kind === 'cover'
                        ? 'text-3xl md:text-5xl mt-4 mb-3'
                        : 'text-2xl md:text-4xl mb-2'
                    } ${slideTitleClasses}`}
                  >
                    {currentSlide.title}
                  </h2>
                  {currentSlide.subtitle && (
                    <p className={`text-sm md:text-base max-w-3xl mb-5 leading-relaxed ${slideMutedClasses}`}>
                      {currentSlide.subtitle}
                    </p>
                  )}
                </>
              )}

              {/* Optional KPI strip */}
              {currentSlide.kpis && currentSlide.kpis.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                  {currentSlide.kpis.map((kpi, idx) => {
                    const isCurrency = currentSlide.kind === 'financial' && idx < 3;
                    const isPct = currentSlide.kind === 'financial' && idx === 3;
                    return (
                      <div key={kpi.label} className={`p-3 rounded-xl border ${slideSurfaceClasses}`}>
                        <p className={`text-[11px] font-medium ${slideMutedClasses}`}>{kpi.label}</p>
                        <p className={`text-lg md:text-xl font-bold font-mono tabular-nums mt-0.5 ${slideTitleClasses}`}>
                          {isCurrency ? (
                            <AnimatedCurrencyCounter
                              value={
                                idx === 0
                                  ? financialTotals.rev
                                  : idx === 1
                                    ? financialTotals.costs
                                    : financialTotals.profit
                              }
                            />
                          ) : isPct ? (
                            <AnimatedCounter value={financialTotals.margin} suffix="%" />
                          ) : (
                            kpi.value
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Slide Body by Type */}
              {isEditing ? (
                <div className="space-y-2 flex-1">
                  <label className="text-xs font-semibold text-slate-300 block">
                    Bullet Points (one per line)
                  </label>
                  <textarea
                    rows={5}
                    value={currentSlide.points.join('\n')}
                    onChange={(e) =>
                      updateCurrentSlide({
                        points: e.target.value.split('\n').filter((line) => line.trim().length > 0),
                      })
                    }
                    className="w-full text-sm px-3 py-2 rounded-lg border bg-slate-950/60 border-slate-600 text-slate-100"
                  />
                  <label className="text-xs font-semibold text-slate-300 block mt-2">
                    Speaker Notes
                  </label>
                  <textarea
                    rows={2}
                    value={currentSlide.speakerNotes}
                    onChange={(e) => updateCurrentSlide({ speakerNotes: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border bg-slate-950/60 border-slate-600 text-slate-200"
                  />
                </div>
              ) : currentSlide.kind === 'financial' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-center">
                  <div className={`lg:col-span-6 p-4 rounded-xl border ${slideSurfaceClasses}`}>
                    <p className={`text-xs font-semibold mb-3 ${slideMutedClasses}`}>
                      Revenue vs Operating Costs
                    </p>
                    <div className="flex items-end justify-around h-36 gap-4 pt-2">
                      {financialRows.map((row) => (
                        <div key={row.label} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                          <div className="flex items-end gap-1.5 h-28 w-full justify-center">
                            <div
                              className="w-5 md:w-7 rounded-t bg-emerald-500 transition-all duration-700"
                              style={{ height: `${Math.max(8, (row.revenueNum / maxFinancialBar) * 100)}%` }}
                              title={`Revenue: ${row.revenue}`}
                            />
                            <div
                              className="w-5 md:w-7 rounded-t bg-rose-500 transition-all duration-700"
                              style={{ height: `${Math.max(8, (row.costsNum / maxFinancialBar) * 100)}%` }}
                              title={`Costs: ${row.costs}`}
                            />
                          </div>
                          <span className={`text-xs font-semibold ${slideMutedClasses}`}>{row.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={`lg:col-span-6 p-4 rounded-xl border overflow-x-auto ${slideSurfaceClasses}`}>
                    <table className="w-full text-xs md:text-sm">
                      <thead>
                        <tr className={`border-b ${deckTheme === 'light' ? 'border-slate-200' : 'border-slate-700'} ${slideMutedClasses}`}>
                          <th className="text-left pb-2 font-semibold">Year</th>
                          <th className="text-right pb-2 font-semibold">Revenue</th>
                          <th className="text-right pb-2 font-semibold">Costs</th>
                          <th className="text-right pb-2 font-semibold">Net</th>
                        </tr>
                      </thead>
                      <tbody className="font-mono tabular-nums">
                        {financialRows.map((row) => (
                          <tr key={row.label} className={`border-b last:border-b-0 ${deckTheme === 'light' ? 'border-slate-200' : 'border-slate-700/60'}`}>
                            <td className={`py-2.5 font-sans font-semibold ${slideTitleClasses}`}>{row.label}</td>
                            <td className="py-2.5 text-right text-emerald-500 font-bold">{row.revenue}</td>
                            <td className="py-2.5 text-right text-rose-500 font-bold">{row.costs}</td>
                            <td className={`py-2.5 text-right font-semibold ${slideTitleClasses}`}>{row.profit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : currentSlide.kind === 'team' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {teamRoster.slice(0, 6).map((member, mIdx) => (
                    <div key={`${member.name}-${mIdx}`} className={`p-4 rounded-xl border relative group ${slideSurfaceClasses}`}>
                      {teamRoster.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTeamMember(mIdx)}
                          className="absolute top-2.5 right-2.5 p-1 rounded opacity-0 group-hover:opacity-100 text-rose-400 hover:bg-rose-500/15 transition-opacity"
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <h3 className={`text-sm font-bold pr-6 ${slideTitleClasses}`}>{member.name}</h3>
                      <p
                        className="text-xs font-semibold mt-0.5"
                        style={{ color: currentSlide.accentColor || '#6366f1' }}
                      >
                        {member.role} · {member.status}
                      </p>
                      <p className={`text-xs mt-2 leading-relaxed ${slideMutedClasses}`}>
                        {member.focus}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 my-auto">
                  {currentSlide.points.map((point, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3.5 p-3.5 md:p-4 rounded-xl border ${slideSurfaceClasses}`}
                    >
                      <span
                        className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: currentSlide.accentColor || '#6366f1' }}
                      >
                        {idx + 1}
                      </span>
                      <p className="text-sm md:text-base leading-relaxed">{point}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Slide Footer */}
            <div
              className={`pt-4 mt-4 border-t flex items-center justify-between text-xs ${
                deckTheme === 'light' ? 'border-slate-200' : 'border-slate-700/70'
              } ${slideMutedClasses}`}
            >
              <span>{companyName} · Confidential Investor Deck</span>
              <span className="font-mono tabular-nums">
                {currentIndex + 1} / {slides.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentIndex((i) => (i + 1) % slides.length)}
            className="absolute right-2 md:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/95 border border-slate-600 text-white hover:bg-indigo-600 flex items-center justify-center shadow-lg transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Speaker Notes */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-700/80">
          <p className="text-xs font-semibold text-indigo-400 mb-1">Presenter Script & Speaker Notes</p>
          <p className="text-sm text-slate-200 leading-relaxed">{currentSlide.speakerNotes}</p>
        </div>

        {/* Slide Filmstrip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors shrink-0 flex items-center gap-2 ${
                idx === currentIndex
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
              }`}
            >
              <span className="font-mono tabular-nums opacity-80">{String(idx + 1).padStart(2, '0')}</span>
              <span className="whitespace-nowrap">{s.badge}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Team Plan Quick Editor */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-white">Team & Hiring Plan (Slide 9)</h3>
              <p className="text-xs text-slate-300">Add founders, advisors, or planned hires directly to your downloadable pitch deck.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCurrentIndex(8)}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 whitespace-nowrap"
          >
            Jump to Team Slide
          </button>
        </div>

        <form onSubmit={handleAddTeamMember} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            placeholder="Name (e.g. Priya Rao)"
            value={newMember.name}
            onChange={(e) => setNewMember((p) => ({ ...p, name: e.target.value }))}
            className="sm:col-span-3 px-3 py-2 rounded-lg border text-xs"
          />
          <input
            type="text"
            placeholder="Role (e.g. CTO / Founding Eng)"
            value={newMember.role}
            onChange={(e) => setNewMember((p) => ({ ...p, role: e.target.value }))}
            className="sm:col-span-3 px-3 py-2 rounded-lg border text-xs"
          />
          <input
            type="text"
            placeholder="Focus / responsibility"
            value={newMember.focus}
            onChange={(e) => setNewMember((p) => ({ ...p, focus: e.target.value }))}
            className="sm:col-span-3 px-3 py-2 rounded-lg border text-xs"
          />
          <select
            value={newMember.status}
            onChange={(e) => setNewMember((p) => ({ ...p, status: e.target.value as 'Active' | 'Hiring' }))}
            className="sm:col-span-1 px-2 py-2 rounded-lg border text-xs"
          >
            <option value="Active">Active</option>
            <option value="Hiring">Hiring</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Role</span>
          </button>
        </form>
      </div>

      <GoogleSlidesExportModal
        isOpen={showGoogleSlidesModal}
        onClose={() => setShowGoogleSlidesModal(false)}
        companyName={companyName}
        slides={slides}
      />
    </div>
  );
};

export default PitchDeckGeneratorView;
