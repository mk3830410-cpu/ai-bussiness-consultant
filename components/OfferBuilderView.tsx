import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Sparkles, 
  Check, 
  Edit3, 
  Save, 
  Copy, 
  ArrowRight, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  HelpCircle,
  Award,
  Layers
} from 'lucide-react';
import { OfferPlan, OfferPackage, BusinessMemory } from '../types';
import { loadOffer, saveOffer, generateInitialOffer } from '../services/phase2Service';
import { SharedBusinessContextBanner } from './SharedBusinessContextBanner';
import { useToast } from './Toast';

interface OfferBuilderViewProps {
  userId: string;
  businessMemory: BusinessMemory;
  onMemoryUpdated?: (updated: BusinessMemory) => void;
  onNavigate?: (tab: string) => void;
}

export const OfferBuilderView: React.FC<OfferBuilderViewProps> = ({
  userId,
  businessMemory,
  onMemoryUpdated,
  onNavigate
}) => {
  const { showToast } = useToast();
  const [offer, setOffer] = useState<OfferPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Package modal
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgName, setPkgName] = useState('');
  const [pkgPrice, setPkgPrice] = useState('$49');
  const [pkgBilling, setPkgBilling] = useState('/month');
  const [pkgTargetUser, setPkgTargetUser] = useState('');
  const [pkgFeaturesText, setPkgFeaturesText] = useState('');
  const [pkgIsRecommended, setPkgIsRecommended] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      const existing = await loadOffer(userId);
      if (mounted) {
        if (existing) {
          setOffer(existing);
        } else {
          const generated = generateInitialOffer(businessMemory);
          setOffer(generated);
          await saveOffer(userId, generated);
        }
        setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [userId, businessMemory.businessName]);

  const handleSave = async (updated: OfferPlan) => {
    setSaving(true);
    setOffer(updated);
    await saveOffer(userId, updated);
    setSaving(false);
    showToast('Offer saved successfully!', 'success');
  };

  const handleOpenAddPackage = () => {
    setEditingPkgId(null);
    setPkgName('');
    setPkgPrice('$49');
    setPkgBilling('/month');
    setPkgTargetUser('');
    setPkgFeaturesText('');
    setPkgIsRecommended(false);
    setIsPackageModalOpen(true);
  };

  const handleOpenEditPackage = (pkg: OfferPackage) => {
    setEditingPkgId(pkg.id);
    setPkgName(pkg.name);
    setPkgPrice(pkg.price);
    setPkgBilling(pkg.billing);
    setPkgTargetUser(pkg.targetUser);
    setPkgFeaturesText(pkg.features.join('\n'));
    setPkgIsRecommended(Boolean(pkg.isRecommended));
    setIsPackageModalOpen(true);
  };

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer) return;

    const features = pkgFeaturesText.split('\n').map(f => f.trim()).filter(Boolean);

    if (editingPkgId) {
      const updatedPackages = offer.packages.map(p =>
        p.id === editingPkgId
          ? {
              ...p,
              name: pkgName,
              price: pkgPrice,
              billing: pkgBilling,
              targetUser: pkgTargetUser,
              features,
              isRecommended: pkgIsRecommended
            }
          : p
      );
      handleSave({ ...offer, packages: updatedPackages });
    } else {
      const newPkg: OfferPackage = {
        id: `pkg_${Date.now()}`,
        name: pkgName,
        price: pkgPrice,
        billing: pkgBilling,
        targetUser: pkgTargetUser,
        features,
        isRecommended: pkgIsRecommended
      };
      handleSave({ ...offer, packages: [...offer.packages, newPkg] });
    }
    setIsPackageModalOpen(false);
  };

  const handleDeletePackage = (id: string) => {
    if (!offer) return;
    const filtered = offer.packages.filter(p => p.id !== id);
    handleSave({ ...offer, packages: filtered });
  };

  const copyOffer = () => {
    if (!offer) return;
    const text = `# Offer: ${offer.offerName}
**Target Customer:** ${offer.targetCustomer}
**Problem:** ${offer.problem}
**Desired Outcome:** ${offer.desiredOutcome}
**Core Value:** ${offer.coreValue}

## Deliverables:
${offer.deliverables.map(d => `- ${d}`).join('\n')}

## Pricing Packages:
${offer.packages.map(p => `### ${p.name} — ${p.price}${p.billing} ${p.isRecommended ? '(Recommended)' : ''}
*Best for:* ${p.targetUser}
${p.features.map(f => `- ${f}`).join('\n')}
`).join('\n')}

## Guarantee / Terms:
${offer.guaranteeTermsSuggestion}

## Primary Call to Action:
${offer.cta}
`;
    navigator.clipboard.writeText(text);
    showToast('Offer copied to clipboard!', 'success');
  };

  if (loading || !offer) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <CreditCard className="w-8 h-8 text-emerald-400 animate-bounce" />
          <p className="text-sm font-medium text-slate-400">Packaging Irresistible Offer...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <SharedBusinessContextBanner
        businessMemory={businessMemory}
        onMemoryUpdated={onMemoryUpdated}
        toolName="Offer Builder"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CreditCard className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Build My Offer
            </h1>
          </div>
          <p className="text-sm text-slate-400">
            Formulate an irresistible value proposition and packaging structure that converts cold prospects into paying customers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={copyOffer}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Copy Offer
          </button>
        </div>
      </div>

      {/* Offer Summary Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8 space-y-6 mb-10">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            Offer Name & Positioning
          </label>
          <input
            type="text"
            value={offer.offerName}
            onChange={(e) => setOffer({ ...offer, offerName: e.target.value })}
            className="text-xl font-bold text-slate-100 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 w-full focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Target Customer
            </label>
            <input
              type="text"
              value={offer.targetCustomer}
              onChange={(e) => setOffer({ ...offer, targetCustomer: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Desired Outcome (The Dream Result)
            </label>
            <input
              type="text"
              value={offer.desiredOutcome}
              onChange={(e) => setOffer({ ...offer, desiredOutcome: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Core Value Proposition
          </label>
          <textarea
            value={offer.coreValue}
            onChange={(e) => setOffer({ ...offer, coreValue: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Deliverables List */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Included Deliverables & Components
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {offer.deliverables.map((deliv, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-xs text-slate-200">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{deliv}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Packaging Tiers */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-100">Pricing Packages & Tiers</h2>
            <p className="text-xs text-slate-400">
              Anchored against value rather than cost. A recommended middle tier typically captures 70% of volume.
            </p>
          </div>
          <button
            id="btn-add-package"
            type="button"
            onClick={handleOpenAddPackage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add Package
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offer.packages.map(pkg => (
            <div
              key={pkg.id}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-all relative ${
                pkg.isRecommended
                  ? 'border-2 border-emerald-500 bg-emerald-950/20 shadow-lg shadow-emerald-950/50'
                  : 'border border-slate-800 bg-slate-900'
              }`}
            >
              {pkg.isRecommended && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider">
                  Most Popular / Recommended
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-base font-bold text-slate-100">{pkg.name}</h3>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditPackage(pkg)}
                      className="p-1 rounded text-slate-400 hover:text-slate-200"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePackage(pkg.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-baseline gap-1 my-3">
                  <span className="text-3xl font-extrabold text-slate-100">{pkg.price}</span>
                  <span className="text-xs text-slate-400">{pkg.billing}</span>
                </div>

                <p className="text-xs text-slate-400 mb-4 italic">Best for: {pkg.targetUser}</p>

                <div className="space-y-2 pt-3 border-t border-slate-800/80">
                  {pkg.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <span className="block text-center text-xs font-semibold py-2 rounded-lg bg-slate-800 text-slate-200">
                  {pkg.isRecommended ? 'Selected Tier' : 'Tier Option'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Terms & Guarantee */}
      <div className="rounded-xl border border-amber-500/20 bg-amber-950/10 p-5 mb-8">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            Suggested Terms & Guarantee (Clearly Labeled as Suggested)
          </h3>
        </div>
        <textarea
          value={offer.guaranteeTermsSuggestion}
          onChange={(e) => setOffer({ ...offer, guaranteeTermsSuggestion: e.target.value })}
          rows={2}
          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
        />
        <p className="text-[11px] text-slate-500 mt-1">
          Never offer unsupported or predatory promises. A clean 14-day refund guarantee lowers purchase hesitation significantly.
        </p>
      </div>

      {/* Save Button */}
      <div className="flex justify-end mb-10">
        <button
          type="button"
          onClick={() => handleSave(offer)}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save Complete Offer'}
        </button>
      </div>

      {/* No Dead Ends Action Footer */}
      <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Next Logical Milestone:
          </span>
          <p className="text-sm text-slate-200 font-medium">
            Turn your offer into a full Brand Identity or write high-converting Website copy.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('brand')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Build My Brand
                <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('website')}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Website Planner
              </button>
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Package Modal */}
      {isPackageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-100 mb-4">
              {editingPkgId ? 'Edit Package' : 'Add Pricing Package'}
            </h3>

            <form onSubmit={handleSavePackage} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Package Name</label>
                <input
                  type="text"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  placeholder="e.g. Founder Pro"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Price</label>
                  <input
                    type="text"
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(e.target.value)}
                    placeholder="e.g. $79"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Billing Frequency</label>
                  <input
                    type="text"
                    value={pkgBilling}
                    onChange={(e) => setPkgBilling(e.target.value)}
                    placeholder="e.g. /month"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Best For (Target Profile)</label>
                <input
                  type="text"
                  value={pkgTargetUser}
                  onChange={(e) => setPkgTargetUser(e.target.value)}
                  placeholder="e.g. Active builders needing unlimited exports"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Features (one per line)
                </label>
                <textarea
                  value={pkgFeaturesText}
                  onChange={(e) => setPkgFeaturesText(e.target.value)}
                  rows={4}
                  placeholder="Full PRD Generator&#10;30-Day Marketing Calendar&#10;Direct Email Support"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pkg-rec"
                  checked={pkgIsRecommended}
                  onChange={(e) => setPkgIsRecommended(e.target.checked)}
                  className="rounded border-slate-700 text-emerald-600 focus:ring-0"
                />
                <label htmlFor="pkg-rec" className="text-xs text-slate-300 cursor-pointer">
                  Mark as Most Popular / Recommended Tier
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPackageModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  Save Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
