import React from 'react';
import { 
  Lock, 
  Sparkles, 
  ArrowRight, 
  Zap, 
  Check, 
  ArrowLeft,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { GATED_FEATURES, PLAN_CONFIGS, FeatureKey } from '../subscriptionConfig';
import { trackUpgradeModalOpened, trackUpgradeCtaClicked } from '../services/analytics';

interface ProFeatureGateProps {
  featureKey: FeatureKey;
  onUpgradePro: () => void;
  onBackToDashboard?: () => void;
}

export const ProFeatureGate: React.FC<ProFeatureGateProps> = ({
  featureKey,
  onUpgradePro,
  onBackToDashboard,
}) => {
  const meta = GATED_FEATURES[featureKey];
  const proConfig = PLAN_CONFIGS.pro;

  React.useEffect(() => {
    trackUpgradeModalOpened(meta?.name || 'Gated Feature', 'gate_page');
  }, [meta?.name]);

  const handleUpgradeClick = () => {
    trackUpgradeCtaClicked(meta?.name || 'Gated Feature', 'pro');
    onUpgradePro();
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-fadeIn">
      {onBackToDashboard && (
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Command Center</span>
        </button>
      )}

      {/* Main Upgrade Hero Container */}
      <div className="relative bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Glow decoration */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl pointer-events-none translate-y-1/2" />

        <div className="relative z-10">
          {/* Badge & Lock */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Founder Pro Tool</span>
            </span>

            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
              <Lock className="w-4 h-4 text-indigo-400" />
            </div>
          </div>

          {/* Tool Title */}
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
            {meta?.name || 'Founder Pro Feature'}
          </h1>

          {/* What it does */}
          <p className="text-base text-slate-300 font-medium leading-relaxed mb-4 max-w-2xl">
            {meta?.description}
          </p>

          {/* Why it helps you launch faster */}
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-4 sm:p-5 mb-8">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
                  Why this helps you launch faster
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {meta?.whyUseful}
                </p>
              </div>
            </div>
          </div>

          {/* Included Capabilities List */}
          <div className="mb-8">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              What Founder Pro Unlocks:
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {proConfig.features.slice(0, 6).map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-300">
                  <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA & Pricing Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 border-t border-slate-800">
            <button
              onClick={handleUpgradeClick}
              className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transform hover:scale-[1.02] cursor-pointer"
            >
              <span>Upgrade to Founder Pro — $29/mo</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="py-3.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs border border-slate-700 transition-colors text-center cursor-pointer"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
