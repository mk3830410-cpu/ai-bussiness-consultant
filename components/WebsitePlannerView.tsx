import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Layout, 
  Copy, 
  Save, 
  ArrowRight, 
  Check, 
  Edit3, 
  Sparkles, 
  FileCode, 
  Layers,
  Search
} from 'lucide-react';
import { WebsitePlan, BusinessMemory } from '../types';
import { loadWebsite, saveWebsite, generateInitialWebsite } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface WebsitePlannerViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const WebsitePlannerView: React.FC<WebsitePlannerViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [site, setSite] = useState<WebsitePlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadWebsite(userId);
      if (mounted) {
        if (existing) {
          setSite(existing);
        } else {
          const generated = generateInitialWebsite(businessMemory);
          setSite(generated);
          await saveWebsite(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: WebsitePlan) => {
    setSaving(true);
    setSite(updated);
    await saveWebsite(userId, updated);
    setSaving(false);
    showToast('Website Blueprint saved!', 'success');
  };

  const copyWireframeCopy = () => {
    if (!site) return;
    const hero = site.sections.find(s => s.name === 'Hero');
    const text = `# Website Wireframe Copy: ${site.businessName}

## 1. Hero Section
**Headline:** ${hero?.headline || ''}
**Subheadline:** ${hero?.subheadline || ''}
**Primary CTA:** ${hero?.cta || ''}
**Social Proof Hook:** ${hero?.bodyContent || ''}

## 2. All Homepage Sections
${site.sections.map((s, i) => `### Section ${i + 1}: ${s.name}
${s.headline ? `**Headline:** ${s.headline}\n` : ''}${s.subheadline ? `**Sub:** ${s.subheadline}\n` : ''}**Content:** ${s.bodyContent}
${s.cta ? `**CTA:** ${s.cta}\n` : ''}`).join('\n')}

## 3. SEO Meta Tags
**Title:** ${site.seoTags.metaTitle}
**Description:** ${site.seoTags.metaDescription}
**Keywords:** ${site.seoTags.keywords.join(', ')}
`;
    navigator.clipboard.writeText(text);
    showToast('Website copy copied to clipboard!', 'success');
  };

  if (loading || !site) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Globe className="w-8 h-8 text-indigo-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Architecting Website Blueprint...</p>
        </div>
      </div>
    );
  }

  const heroSection = site.sections.find(s => s.name === 'Hero') || site.sections[0];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Website Planner"
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Globe className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Website Planner
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Conversion-focused homepage copy, section wireframes, and SEO meta tags.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={copyWireframeCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Copy All Copy
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Interactive Hero Section Preview */}
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-950 p-8 text-center space-y-4 shadow-xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400 block">
            Homepage Hero Wireframe (Above the Fold)
          </span>

          <input
            type="text"
            value={heroSection?.headline || ''}
            onChange={(e) => {
              const updated = site.sections.map(s => s.name === 'Hero' ? { ...s, headline: e.target.value } : s);
              setSite({ ...site, sections: updated });
            }}
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-100 bg-transparent text-center w-full focus:outline-none focus:bg-slate-900/60 rounded-lg p-2"
          />

          <textarea
            value={heroSection?.subheadline || ''}
            onChange={(e) => {
              const updated = site.sections.map(s => s.name === 'Hero' ? { ...s, subheadline: e.target.value } : s);
              setSite({ ...site, sections: updated });
            }}
            rows={2}
            className="text-sm text-slate-300 bg-transparent text-center w-full max-w-2xl mx-auto focus:outline-none focus:bg-slate-900/60 rounded-lg p-2"
          />

          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30"
            >
              {heroSection?.cta || 'Get Started Free'}
            </button>
          </div>

          <p className="text-xs text-slate-400 italic pt-2">
            Social Proof Hook: {heroSection?.bodyContent}
          </p>
        </div>

        {/* Section by Section Blueprint */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-100">Section-by-Section Homepage Blueprint</h2>
            <span className="text-xs text-slate-400">{site.sections.length} Sections</span>
          </div>

          <div className="space-y-4">
            {site.sections.map((section, idx) => (
              <div key={section.id} className="rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                      {section.name} Section
                    </h3>
                  </div>
                </div>

                {section.headline && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                      Section Headline
                    </label>
                    <input
                      type="text"
                      value={section.headline}
                      onChange={(e) => {
                        const updated = site.sections.map(s => s.id === section.id ? { ...s, headline: e.target.value } : s);
                        setSite({ ...site, sections: updated });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Content / Layout Instructions
                  </label>
                  <textarea
                    value={section.bodyContent}
                    onChange={(e) => {
                      const updated = site.sections.map(s => s.id === section.id ? { ...s, bodyContent: e.target.value } : s);
                      setSite({ ...site, sections: updated });
                    }}
                    rows={2}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {section.cta && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs text-slate-400 font-semibold">CTA Button:</span>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                      {section.cta}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Site Architecture & SEO Meta */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Site Architecture */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" /> Essential Pages Architecture
            </h3>
            <div className="space-y-2">
              {site.pageArchitecture.map((page, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-xs">
                  <span className="text-slate-200 font-medium">{page}</span>
                  <span className="text-slate-500">Route: /{page.toLowerCase().replace(/\s+/g, '-')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SEO Meta Tags */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-2">
              <Search className="w-4 h-4" /> SEO Meta Tags & OpenGraph
            </h3>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Meta Title (under 60 chars)</label>
              <input
                type="text"
                value={site.seoTags.metaTitle}
                onChange={(e) => setSite({ ...site, seoTags: { ...site.seoTags, metaTitle: e.target.value } })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Meta Description (under 160 chars)</label>
              <textarea
                value={site.seoTags.metaDescription}
                onChange={(e) => setSite({ ...site, seoTags: { ...site.seoTags, metaDescription: e.target.value } })}
                rows={2}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Target Keywords</label>
              <div className="flex flex-wrap gap-1.5">
                {site.seoTags.keywords.map((kw, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleSave(site)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Website Plan'}
          </button>
        </div>
      </div>

      {/* No Dead Ends Action Footer */}
      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Logical Milestone:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Launch customer acquisition campaigns with the Marketing Builder or prepare legal documents.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('marketing')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Marketing Builder
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sales')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Sales Builder
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
