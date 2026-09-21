import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Palette, 
  Copy, 
  Save, 
  Check, 
  ArrowRight, 
  Type, 
  MessageSquare, 
  Compass,
  Edit3
} from 'lucide-react';
import { BrandKit, BusinessMemory } from '../types';
import { loadBrand, saveBrand, generateInitialBrand } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface BrandBuilderViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const BrandBuilderView: React.FC<BrandBuilderViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [brand, setBrand] = useState<BrandKit | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadBrand(userId);
      if (mounted) {
        if (existing) {
          setBrand(existing);
        } else {
          const generated = generateInitialBrand(businessMemory);
          setBrand(generated);
          await saveBrand(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: BrandKit) => {
    setSaving(true);
    setBrand(updated);
    await saveBrand(userId, updated);
    setSaving(false);
    showToast('Brand Kit saved!', 'success');
  };

  const copyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    showToast(`Copied ${hex} to clipboard!`, 'success');
  };

  const copyBrandKit = () => {
    if (!brand) return;
    const text = `# Brand Identity Kit: ${brand.brandName}

## Mission Statement
${brand.missionStatement}

## Taglines
${brand.taglines.map(t => `- "${t}"`).join('\n')}

## Voice & Tone
${brand.toneOfVoice}

## Messaging Pillars
${brand.messagingPillars.map(p => `- ${p}`).join('\n')}

## 1-Sentence Pitch
${brand.oneSentencePitch}

## Elevator Pitch
${brand.elevatorPitch}

## Visual Colors
- Primary: ${brand.visualColors.primary}
- Secondary: ${brand.visualColors.secondary}
- Dark Neutral: ${brand.visualColors.neutralDark}
- Light Neutral: ${brand.visualColors.neutralLight}
- Accent: ${brand.visualColors.accent}
`;
    navigator.clipboard.writeText(text);
    showToast('Brand Kit copied to clipboard!', 'success');
  };

  if (loading || !brand) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Sparkles className="w-8 h-8 text-purple-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Designing Brand Identity...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Brand Builder"
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Build My Brand
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Define a high-converting brand identity, messaging pillars, and aesthetic guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={copyBrandKit}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Copy Brand Kit
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Brand Name & Taglines */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-purple-400 mb-1">
              Brand / Venture Name
            </label>
            <input
              type="text"
              value={brand.brandName}
              onChange={(e) => setBrand({ ...brand, brandName: e.target.value })}
              className="text-xl font-bold text-slate-100 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 w-full focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              High-Impact Taglines
            </label>
            <div className="space-y-2">
              {brand.taglines.map((tag, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
                  <span className="w-5 h-5 rounded-full bg-purple-950 text-purple-400 flex items-center justify-center text-xs font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => {
                      const newTags = [...brand.taglines];
                      newTags[idx] = e.target.value;
                      setBrand({ ...brand, taglines: newTags });
                    }}
                    className="w-full bg-transparent text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Mission Statement
            </label>
            <textarea
              value={brand.missionStatement}
              onChange={(e) => setBrand({ ...brand, missionStatement: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Messaging Pillars & Voice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" /> Tone of Voice
            </h3>
            <textarea
              value={brand.toneOfVoice}
              onChange={(e) => setBrand({ ...brand, toneOfVoice: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-3 flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> Strategic Messaging Pillars
            </h3>
            <div className="space-y-2">
              {brand.messagingPillars.map((pillar, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-xs text-slate-300 flex items-start gap-2">
                  <span className="text-sky-400 font-bold">•</span>
                  <span>{pillar}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pitches */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              One-Sentence Hook (Social Bios & Intro Lines)
            </label>
            <input
              type="text"
              value={brand.oneSentencePitch}
              onChange={(e) => setBrand({ ...brand, oneSentencePitch: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              30-Second Elevator Pitch
            </label>
            <textarea
              value={brand.elevatorPitch}
              onChange={(e) => setBrand({ ...brand, elevatorPitch: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Color Palette & Visual Aesthetic */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-4 h-4 text-purple-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Cohesive Color Palette (Click swatch to copy hex)
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { label: 'Primary Brand', hex: brand.visualColors.primary },
              { label: 'Secondary / Accent', hex: brand.visualColors.secondary },
              { label: 'Neutral Dark', hex: brand.visualColors.neutralDark },
              { label: 'Neutral Light', hex: brand.visualColors.neutralLight },
              { label: 'Highlight / Pop', hex: brand.visualColors.accent },
            ].map((col, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => copyHex(col.hex)}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950 text-left hover:border-slate-700 transition-all cursor-pointer group"
              >
                <div
                  className="w-full h-12 rounded-lg mb-2 shadow-inner border border-white/10"
                  style={{ backgroundColor: col.hex }}
                />
                <span className="text-[11px] font-semibold text-slate-300 block">{col.label}</span>
                <span className="text-xs font-mono text-slate-400 group-hover:text-purple-400 transition-colors">
                  {col.hex}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-6 text-xs text-slate-400">
            <div>
              <span className="font-semibold text-slate-300">Display Typography: </span>
              {brand.typography.displayFont}
            </div>
            <div>
              <span className="font-semibold text-slate-300">Body Typography: </span>
              {brand.typography.bodyFont}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleSave(brand)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Brand Identity'}
          </button>
        </div>
      </div>

      {/* No Dead Ends Navigation Footer */}
      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Action:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Generate high-converting Website copy or schedule your 30-Day Marketing plan.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('website')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                Website Planner
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('marketing')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Marketing Builder
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
