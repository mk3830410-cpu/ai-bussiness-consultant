import React from 'react';
import { 
  Check, 
  Rocket, 
  Zap, 
  Users, 
  Loader2, 
  ShieldCheck, 
  AlertCircle, 
  Mail, 
  Minus,
  HelpCircle
} from 'lucide-react';
import { SubscriptionTier, UserSubscription } from '../types';
import { useAuth } from '../services/AuthContext';
import { 
  PLAN_CONFIGS, 
  PLAN_COMPARISON_ROWS, 
  isFounderProActive, 
  isTeamScaleActive 
} from '../subscriptionConfig';

interface PricingPageProps {
  onSelectPlan: (tier: SubscriptionTier) => void;
  subscription?: UserSubscription;
  isProcessing?: boolean;
  onGetPro?: () => void;
  onGetTeamScale?: () => void;
  onOpenLogin?: () => void;
}

const PricingPage: React.FC<PricingPageProps> = ({ 
  onSelectPlan, 
  subscription,
  isProcessing = false,
  onGetPro,
  onOpenLogin,
}) => {
  const { user } = useAuth();
  const isProActive = isFounderProActive(subscription);
  const isTeamActive = isTeamScaleActive(subscription);
  const isStarterActive = !!user && !isProActive && !isTeamActive;

  const isProPending = subscription?.plan === 'pro' && subscription?.status === 'pending';
  const isHalted = subscription?.status === 'halted';
  const isCancelled = subscription?.status === 'cancelled';

  // Founder Pro button text and state
  let proButtonText = 'Start Founder Pro';
  let isProDisabled = false;

  if (isProcessing || isProPending) {
    proButtonText = 'Processing...';
    isProDisabled = true;
  } else if (isProActive) {
    proButtonText = 'Current Plan';
    isProDisabled = true;
  } else if (isCancelled) {
    proButtonText = 'Manage Subscription';
  } else if (isHalted) {
    proButtonText = 'Fix Payment';
  } else if (isTeamActive) {
    proButtonText = 'Included in Team';
    isProDisabled = true;
  } else {
    proButtonText = 'Start Founder Pro';
    isProDisabled = false;
  }

  // Team Scale button text and state
  const teamButtonText = isTeamActive ? 'Current Plan' : 'Contact Sales';
  const isTeamDisabled = isTeamActive;

  // Starter button text and state
  let starterButtonText = 'Get Started Free';
  let isStarterDisabled = false;

  if (!user) {
    starterButtonText = 'Get Started Free';
    isStarterDisabled = false;
  } else if (isStarterActive) {
    starterButtonText = 'Current Plan';
    isStarterDisabled = true;
  } else {
    // Active Pro or Active Team
    starterButtonText = 'Free Tier';
    isStarterDisabled = true;
  }

  const starterPlan = PLAN_CONFIGS.starter;
  const proPlan = PLAN_CONFIGS.pro;
  const teamPlan = PLAN_CONFIGS.team;

  const handleProClick = () => {
    if (isProDisabled) return;
    if (!user) {
      if (onOpenLogin) onOpenLogin();
      return;
    }
    if (onGetPro) {
      onGetPro();
    } else {
      onSelectPlan('pro');
    }
  };

  const handleTeamClick = () => {
    if (isTeamActive) return;
    window.location.href = teamPlan.contactMailto || 'mailto:stratiq.support@gmail.com?subject=StratIQ%20Team%20Scale%20Inquiry';
  };

  const handleStarterClick = () => {
    if (isStarterDisabled) return;
    if (!user) {
      if (onOpenLogin) onOpenLogin();
      return;
    }
    onSelectPlan('starter');
  };

  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      {/* Header section */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
          Transparent Pricing
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Simple, Founder-Friendly Plans
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
          Start free, upgrade when you need deeper business-building tools.
        </p>

        {isProActive && (
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>You currently have an active Founder Pro subscription</span>
          </div>
        )}

        {isTeamActive && (
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span>You currently have an active Team Scale plan</span>
          </div>
        )}

        {isProPending && (
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Payment verification pending. Please allow a few moments for Razorpay confirmation.</span>
          </div>
        )}
      </div>

      {/* 3 Pricing Cards */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 max-w-6xl w-full">
        {/* CARD 1: STARTER */}
        <div 
          id="pricing-card-starter"
          className={`relative flex flex-col rounded-2xl border ${
            isStarterActive 
              ? 'border-slate-700 bg-slate-900/80 shadow-lg' 
              : 'border-slate-800 bg-slate-900/50'
          } p-7 transition-all flex-1 justify-between`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
                <Rocket className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-800/80 px-2.5 py-1 rounded-full">
                Experience
              </span>
            </div>

            <h3 className="text-xl font-bold text-white">{starterPlan.name}</h3>
            <p className="mt-1 text-xs text-slate-400 min-h-[32px]">{starterPlan.positioning}</p>

            <div className="my-6">
              <span className="text-4xl font-extrabold text-white">{starterPlan.priceDisplay}</span>
              <span className="text-xs text-slate-400 ml-1.5">{starterPlan.period}</span>
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Included in Starter:
            </div>
            <ul className="space-y-3 mb-8">
              {starterPlan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start text-xs text-slate-300">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mr-2.5 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            id="btn-starter-plan"
            onClick={handleStarterClick}
            disabled={isStarterDisabled}
            className={`w-full rounded-xl py-3 text-center text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              isStarterDisabled
                ? 'bg-slate-800/60 text-slate-400 border border-slate-700/60 cursor-default'
                : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer'
            }`}
          >
            <span>{starterButtonText}</span>
          </button>
        </div>

        {/* CARD 2: FOUNDER PRO */}
        <div 
          id="pricing-card-pro"
          className="relative flex flex-col rounded-2xl border-2 border-indigo-500 shadow-2xl shadow-indigo-500/15 bg-slate-900 p-7 transition-all flex-1 justify-between"
        >
          {/* Most Popular Badge */}
          <div className="absolute -top-3.5 right-6">
            <span className="inline-flex rounded-full bg-indigo-600 px-3.5 py-1 text-xs font-bold text-white shadow-md uppercase tracking-wider">
              Most Popular
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Zap className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-indigo-300 uppercase tracking-wider bg-indigo-950/60 border border-indigo-800/40 px-2.5 py-1 rounded-full">
                Execution
              </span>
            </div>

            <h3 className="text-xl font-bold text-white">{proPlan.name}</h3>
            <p className="mt-1 text-xs text-slate-400 min-h-[32px]">{proPlan.positioning}</p>

            <div className="my-6">
              <span className="text-4xl font-extrabold text-white">{proPlan.priceDisplay}</span>
              <span className="text-xs text-slate-400 ml-1.5">{proPlan.period}</span>
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 mb-3">
              Everything in Starter, plus:
            </div>
            <ul className="space-y-3 mb-8">
              {proPlan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start text-xs text-slate-200">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mr-2.5 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            id="btn-pro-plan"
            onClick={handleProClick}
            disabled={isProDisabled}
            className={`w-full rounded-xl py-3 text-center text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              isProDisabled
                ? 'bg-slate-800/60 text-slate-400 border border-slate-700/60 cursor-default'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 cursor-pointer'
            }`}
          >
            {(isProcessing || isProPending) && (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            )}
            <span>{proButtonText}</span>
          </button>
        </div>

        {/* CARD 3: TEAM SCALE */}
        <div 
          id="pricing-card-team"
          className={`relative flex flex-col rounded-2xl border ${
            isTeamActive 
              ? 'border-purple-500 bg-slate-900 shadow-2xl shadow-purple-500/15' 
              : 'border-slate-800 bg-slate-900/50'
          } p-7 transition-all flex-1 justify-between`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold text-purple-300 uppercase tracking-wider bg-purple-950/60 border border-purple-800/40 px-2.5 py-1 rounded-full">
                Collaboration
              </span>
            </div>

            <h3 className="text-xl font-bold text-white">{teamPlan.name}</h3>
            <p className="mt-1 text-xs text-slate-400 min-h-[32px]">{teamPlan.positioning}</p>

            <div className="my-6">
              <span className="text-4xl font-extrabold text-white">{teamPlan.priceDisplay}</span>
              <span className="text-xs text-slate-400 ml-1.5">{teamPlan.period}</span>
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 mb-3">
              Everything in Founder Pro, plus:
            </div>
            <ul className="space-y-3 mb-8">
              {teamPlan.features.map((feature, idx) => {
                const isComingSoon = feature.includes('Coming Soon');
                const cleanText = feature.replace('(Coming Soon)', '').trim();
                return (
                  <li key={idx} className="flex items-start text-xs text-slate-200">
                    <Check className="w-4 h-4 text-purple-400 shrink-0 mr-2.5 mt-0.5" />
                    <span className="flex-1">
                      {cleanText}
                      {isComingSoon && (
                        <span className="ml-1.5 text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-mono font-normal">
                          Coming Soon
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-3">
            <button
              id="btn-team-plan"
              onClick={handleTeamClick}
              disabled={isTeamDisabled}
              className={`w-full rounded-xl py-3 text-center text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                isTeamDisabled
                  ? 'bg-slate-800/60 text-slate-400 border border-slate-700/60 cursor-default'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/25 cursor-pointer'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>{teamButtonText}</span>
            </button>

            {!isTeamActive && (
              <p className="text-[11px] text-center text-slate-500">
                Inquiries routed directly to{' '}
                <a 
                  href="mailto:stratiq.support@gmail.com?subject=StratIQ%20Team%20Scale%20Inquiry"
                  className="text-purple-400 hover:text-purple-300 font-mono underline"
                >
                  stratiq.support@gmail.com
                </a>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* FEATURE COMPARISON TABLE */}
      <div className="mt-20 max-w-6xl w-full">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Feature Comparison
          </span>
          <h2 className="mt-1.5 text-2xl font-bold text-white tracking-tight">
            Detailed Capability Breakdown
          </h2>
          <p className="mt-2 text-xs text-slate-400">
            Compare functionality across plans to match your current startup stage.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900">
                <th className="py-4 px-6 text-xs font-bold text-slate-300 uppercase tracking-wider w-2/5">
                  Feature
                </th>
                <th className="py-4 px-6 text-center text-xs font-bold text-slate-300 uppercase tracking-wider w-1/5">
                  Starter ($0)
                </th>
                <th className="py-4 px-6 text-center text-xs font-bold text-indigo-400 uppercase tracking-wider w-1/5 bg-indigo-950/20">
                  Founder Pro ($29)
                </th>
                <th className="py-4 px-6 text-center text-xs font-bold text-purple-400 uppercase tracking-wider w-1/5">
                  Team Scale ($99)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {PLAN_COMPARISON_ROWS.map((row, idx) => (
                <tr 
                  key={idx} 
                  className="hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3.5 px-6 font-medium text-slate-200">
                    <div className="flex items-center gap-2">
                      <span>{row.name}</span>
                      {row.status === 'coming_soon' && (
                        <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-mono">
                          Coming Soon
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Starter Column */}
                  <td className="py-3.5 px-6 text-center text-slate-400">
                    {row.starter === true ? (
                      <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : row.starter === false ? (
                      <Minus className="w-4 h-4 text-slate-600 mx-auto" />
                    ) : (
                      <span className="font-semibold text-slate-300">{row.starter}</span>
                    )}
                  </td>

                  {/* Founder Pro Column */}
                  <td className="py-3.5 px-6 text-center text-slate-200 bg-indigo-950/10">
                    {row.pro === true ? (
                      <Check className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : row.pro === false ? (
                      <Minus className="w-4 h-4 text-slate-600 mx-auto" />
                    ) : (
                      <span className="font-semibold text-indigo-300">{row.pro}</span>
                    )}
                  </td>

                  {/* Team Scale Column */}
                  <td className="py-3.5 px-6 text-center text-slate-200">
                    {row.team === true ? (
                      <Check className="w-4 h-4 text-purple-400 mx-auto" />
                    ) : row.team === false ? (
                      <Minus className="w-4 h-4 text-slate-600 mx-auto" />
                    ) : (
                      <span className={`font-semibold ${row.team === 'Coming Soon' ? 'text-purple-400' : 'text-slate-300'}`}>
                        {row.team}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Support note */}
        <div className="mt-8 text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
          <span>Need custom enterprise terms or invoicing? Contact us at </span>
          <a 
            href="mailto:stratiq.support@gmail.com" 
            className="text-indigo-400 hover:text-indigo-300 font-mono font-medium underline"
          >
            stratiq.support@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
