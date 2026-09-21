import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  Building2, 
  Users, 
  Target, 
  Compass, 
  CheckCircle, 
  Rocket, 
  Save,
  Briefcase,
  HelpCircle
} from 'lucide-react';
import { saveUserOnboardingData, UserOnboardingData } from '../services/firestoreService';
import { trackProductEvent } from '../services/analytics';

interface OnboardingModalProps {
  userId?: string;
  isOpen?: boolean;
  onClose?: () => void;
  onComplete?: (data?: UserOnboardingData) => void;
  onSkip?: () => void;
  initialData?: Partial<UserOnboardingData>;
}

const BUSINESS_TYPES = [
  'SaaS',
  'E-commerce',
  'Agency',
  'Consulting',
  'Local Business',
  'Marketplace',
  'Mobile App',
  'Creator',
  'Real Estate',
  'Coaching',
  'Freelancer',
  'Other',
];

const STAGES = [
  { id: 'Just an Idea', label: 'Just an Idea', desc: 'Raw spark or concept waiting to be validated' },
  { id: 'Validating', label: 'Validating', desc: 'Testing market demand and talking to target users' },
  { id: 'Building MVP', label: 'Building MVP', desc: 'Developing the initial core product or prototype' },
  { id: 'Pre-Launch', label: 'Pre-Launch', desc: 'Getting ready for product launch and initial marketing' },
  { id: 'Launched', label: 'Launched', desc: 'Active in the market, onboarding early users' },
  { id: 'Growing', label: 'Growing', desc: 'Scaling customer acquisition and optimizing channels' },
  { id: 'Generating Revenue', label: 'Generating Revenue', desc: 'Consistent paying customers, expanding economics' },
];

const PRIMARY_GOALS = [
  'Validate Idea',
  'Build MVP',
  'Launch',
  'Get First Customers',
  'Increase Revenue',
  'Improve Existing Business',
  'Prepare for Investment',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ 
  userId, 
  isOpen = true,
  onClose,
  onComplete, 
  onSkip,
  initialData 
}) => {
  if (!isOpen) return null;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState<UserOnboardingData>({
    businessName: initialData?.businessName || '',
    businessIdea: initialData?.businessIdea || '',
    industry: initialData?.industry || 'SaaS',
    businessType: (initialData as any)?.businessType || 'SaaS',
    targetCustomer: initialData?.targetCustomer || '',
    primaryGoal: (initialData as any)?.primaryGoal || 'Validate Idea',
    stage: initialData?.stage || 'Just an Idea',
  });

  const handleExit = () => {
    if (typeof onSkip === 'function') {
      onSkip();
    } else if (typeof onClose === 'function') {
      onClose();
    }
  };

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      if (userId) {
        await saveUserOnboardingData(userId, formData);
      }
      trackProductEvent('task_completed', {
        label: 'onboarding_completed',
        stage: formData.stage,
      });
      if (typeof onComplete === 'function') {
        onComplete(formData);
      } else {
        handleExit();
      }
    } catch (err) {
      console.error('Failed to save onboarding data:', err);
      if (typeof onComplete === 'function') {
        onComplete(formData);
      } else {
        handleExit();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndContinueLater = async () => {
    setLoading(true);
    try {
      if (userId) {
        await saveUserOnboardingData(userId, formData);
      }
    } catch (err) {
      console.warn('Could not save onboarding progress:', err);
    } finally {
      setLoading(false);
      handleExit();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 text-white overflow-hidden">
        {/* Ambient accent background */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
              <Rocket size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Let's build your business</h2>
              <p className="text-xs text-slate-400">Step {step} of 5 • Tailoring your Founder Command Center</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveAndContinueLater}
              className="text-slate-400 hover:text-white text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition cursor-pointer"
              title="Save & Continue Later"
            >
              Save & Exit
            </button>
            <button
              onClick={handleExit}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
              aria-label="Close onboarding modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-1.5 rounded-full mb-6 overflow-hidden">
          <div 
            className="bg-indigo-500 h-full transition-all duration-300 rounded-full"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        {/* Step 1: Your Business */}
        {step === 1 && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Business Name
              </label>
              <input
                type="text"
                value={formData.businessName || ''}
                onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                placeholder="e.g. ApexCloud, GreenRoute, NovaHealth..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Business Idea / Elevator Pitch
              </label>
              <textarea
                value={formData.businessIdea}
                onChange={e => setFormData({ ...formData, businessIdea: e.target.value })}
                placeholder="e.g. AI-driven compliance automation for healthcare providers, or a direct-to-consumer sustainable coffee brand..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Business Type
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {BUSINESS_TYPES.map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData({ ...formData, businessType: type, industry: type })}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border text-center transition ${
                      formData.businessType === type || formData.industry === type
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Your Customer */}
        {step === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Target Customer & Audience
              </label>
              <textarea
                value={formData.targetCustomer}
                onChange={e => setFormData({ ...formData, targetCustomer: e.target.value })}
                placeholder="e.g. B2B Chief Information Security Officers at mid-market fintechs, or boutique hotel owners seeking automated guest messaging..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-xs text-slate-500 mt-2">
                The clearer your customer definition, the more tailored your MVP, persona, and marketing strategy will be.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Your Goal */}
        {step === 3 && (
          <div className="space-y-4 animate-fadeIn">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              What is your primary goal right now?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRIMARY_GOALS.map(goal => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setFormData({ ...formData, primaryGoal: goal })}
                  className={`p-3 rounded-xl text-left border transition flex items-center justify-between ${
                    formData.primaryGoal === goal
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span className="text-sm font-medium">{goal}</span>
                  {formData.primaryGoal === goal && <CheckCircle size={16} className="text-indigo-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Your Current Stage */}
        {step === 4 && (
          <div className="space-y-3 animate-fadeIn">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Where are you currently at?
            </label>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {STAGES.map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, stage: s.id })}
                  className={`w-full p-3 rounded-xl text-left border transition flex items-start gap-3 ${
                    formData.stage === s.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center ${
                    formData.stage === s.id ? 'border-indigo-500 bg-indigo-500' : 'border-slate-700'
                  }`}>
                    {formData.stage === s.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-200">{s.label}</div>
                    <div className="text-xs text-slate-400">{s.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: You're Ready */}
        {step === 5 && (
          <div className="space-y-4 animate-fadeIn text-center py-2">
            <div className="w-14 h-14 bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Sparkles size={28} />
            </div>
            <h3 className="text-lg font-bold text-white">Your Workspace Is Primed</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              We've configured StratIQ with your initial business parameters. Your AI Co-Founder is ready to guide your strategy, MVP, customer discovery, and launch plan.
            </p>

            {/* Summary card */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-slate-400">Business Name</span>
                <span className="text-white font-medium">{formData.businessName || 'Not set'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-slate-400">Type</span>
                <span className="text-white font-medium">{formData.businessType || formData.industry || 'Not set'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                <span className="text-slate-400">Current Stage</span>
                <span className="text-indigo-400 font-medium">{formData.stage || 'Not set'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Primary Goal</span>
                <span className="text-emerald-400 font-medium">{formData.primaryGoal || 'Not set'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-800/80">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white px-3 py-2 rounded-xl transition"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveAndContinueLater}
              className="text-xs font-semibold text-slate-400 hover:text-white px-3 py-2 rounded-xl transition"
            >
              Save & Continue Later
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/20"
              >
                <span>Continue</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={loading}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition shadow-lg shadow-emerald-600/20 disabled:opacity-50"
              >
                {loading ? 'Finalizing...' : 'Enter Founder Command Center'}
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
