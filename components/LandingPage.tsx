import React, { useState, useEffect, useRef } from 'react';
import { Header } from './Header';
import AuthForm from './AuthForm';
import { 
  BrainCircuit, 
  Zap, 
  BarChart, 
  Eye, 
  CheckCircle, 
  ArrowRight, 
  Star, 
  Rocket, 
  TrendingUp, 
  Mail, 
  ExternalLink, 
  HelpCircle,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Layers,
  Users,
  Target,
  FileCheck,
  Megaphone,
  DollarSign,
  Compass,
  Check
} from 'lucide-react';
import { SUPPORT_EMAIL, createSupportMailto } from '../supportConfig';

interface LandingPageProps {
  initialAuthMode?: 'login' | 'signup' | 'forgot' | null;
  onLoginSuccess?: () => void;
  onOpenLogin?: () => void;
  onOpenSignup?: () => void;
  onNavigateSupport?: () => void;
}

const JOURNEY_STEPS = [
  { label: 'Idea', desc: 'Raw Concept' },
  { label: 'Validate', desc: 'Market Fit' },
  { label: 'Plan', desc: 'PRD & Specs' },
  { label: 'Build', desc: 'MVP Scope' },
  { label: 'Brand', desc: 'Identity' },
  { label: 'Launch', desc: 'Go-to-Market' },
  { label: 'Sell', desc: 'First Users' },
  { label: 'Grow', desc: 'Scale Up' },
];

const OUTCOME_FEATURES = [
  {
    icon: BrainCircuit,
    title: 'Build Your Strategy',
    description: 'Understand your market sizing, competitive dynamics, unit economics, and business model before spending capital.',
    color: 'from-purple-500 to-indigo-500'
  },
  {
    icon: Layers,
    title: 'Build Your MVP',
    description: 'Define exactly what to build first. Eliminate feature creep with a scoped product specification and technical roadmap.',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: Target,
    title: 'Know Your Customer',
    description: 'Turn assumptions into structured discovery interview questions, target pain points, and buyer personas.',
    color: 'from-emerald-500 to-teal-500'
  },
  {
    icon: Sparkles,
    title: 'Build Your Brand',
    description: 'Create your market positioning, core messaging, value proposition, and visual identity guidelines.',
    color: 'from-amber-500 to-orange-500'
  },
  {
    icon: Rocket,
    title: 'Launch Your Business',
    description: 'Turn an overwhelming launch checklist into sequenced, daily priorities and executable founder actions.',
    color: 'from-rose-500 to-pink-500'
  },
  {
    icon: Megaphone,
    title: 'Get Customers & Sell',
    description: 'Generate multi-channel outreach messaging, outbound email sequences, and high-converting sales pipelines.',
    color: 'from-indigo-500 to-purple-500'
  },
];

const LandingPage: React.FC<LandingPageProps> = ({
  initialAuthMode = null,
  onLoginSuccess,
  onOpenLogin,
  onOpenSignup,
  onNavigateSupport,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | null>(initialAuthMode);
  const [isVisible, setIsVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (initialAuthMode) {
      setAuthMode(initialAuthMode);
    }
  }, [initialAuthMode]);

  useEffect(() => {
    setIsVisible(true);
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const openAuthModal = (mode: 'login' | 'signup' | 'forgot') => {
    setAuthMode(mode);
    if (mode === 'login' && onOpenLogin) onOpenLogin();
    if (mode === 'signup' && onOpenSignup) onOpenSignup();
  };

  const closeAuthModal = () => {
    setAuthMode(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Subtle Glow Backdrop */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-300"
        style={{
          background: `
            radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(99, 102, 241, 0.12), transparent 80%),
            radial-gradient(400px at ${mousePosition.x * 0.8}px ${mousePosition.y * 0.8}px, rgba(168, 85, 247, 0.08), transparent 60%)
          `
        }}
      />

      <Header 
        onOpenLogin={() => openAuthModal('login')} 
        onOpenSignup={() => openAuthModal('signup')} 
      />
      
      <main className="relative z-10">
        {/* 1. HERO SECTION */}
        <section id="home" className="text-center py-20 md:py-28 px-4 relative overflow-hidden">
          <div className={`container mx-auto max-w-4xl transition-all duration-700 transform ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-400 mb-5">
              AI Business Strategy &amp; Execution
            </p>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-[-0.03em] leading-[1.06] [text-wrap:balance]">
              Turn your idea into a real business
            </h1>
            
            <p className="mt-6 max-w-2xl mx-auto text-base md:text-lg text-slate-300 leading-relaxed">
              StratIQ helps founders validate ideas, build structured strategies, generate MVPs and investor decks, and turn big goals into daily execution.
            </p>
            
            <div className="mt-9 flex flex-col sm:flex-row justify-center items-center gap-3">
              <button 
                type="button"
                onClick={() => openAuthModal('signup')}
                className="w-full sm:w-auto px-7 py-3.5 font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 transition-colors shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 text-sm whitespace-nowrap cursor-pointer"
              >
                <span>Start Building Free</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
              <button 
                type="button"
                onClick={() => openAuthModal('login')}
                className="w-full sm:w-auto px-7 py-3.5 font-semibold text-slate-200 bg-slate-900 border border-slate-700/80 rounded-xl hover:bg-slate-800 hover:text-white transition-colors text-sm whitespace-nowrap cursor-pointer"
              >
                Log In to Workspace
              </button>
            </div>
            <p className="mt-5 text-xs text-slate-400">
              Free Starter plan included · No credit card required
            </p>
          </div>
        </section>

        {/* 2. BUSINESS JOURNEY SECTION */}
        <section className="py-14 border-y border-slate-800/80 bg-slate-900/40">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-9">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">The Startup Lifecycle</span>
              <h2 className="text-2xl md:text-3xl font-bold text-white mt-1.5 tracking-tight">
                Your Complete Path from Spark to Scale
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {JOURNEY_STEPS.map((step, idx) => (
                <div 
                  key={step.label}
                  className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 text-left group hover:border-indigo-500/50 transition-colors"
                >
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 mb-1.5">0{idx + 1}</div>
                  <div className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {step.label}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {step.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. OUTCOME FEATURES SECTION */}
        <section id="features" className="py-24 relative">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-14">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">Capabilities &amp; Outcomes</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mt-2 tracking-tight [text-wrap:balance]">
                Clear Answers &amp; Execution for Every Stage
              </h2>
              <p className="mt-3 max-w-2xl mx-auto text-slate-400 text-sm sm:text-base leading-relaxed">
                Move from vague concept to concrete company assets with step-by-step guidance.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {OUTCOME_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <button
                    key={feat.title}
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/50 hover:-translate-y-0.5 transition-all group text-left flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/12 border border-indigo-500/25 text-indigo-400 flex items-center justify-center mb-4">
                        <Icon size={20} />
                      </div>
                      <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                      <p className="text-sm text-slate-400 leading-relaxed">{feat.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-800 flex items-center gap-1.5 text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                      <span>Start this workflow</span>
                      <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. FOUNDER WORKFLOW SECTION */}
        <section id="how-it-works" className="py-20 bg-slate-900/30 border-y border-slate-800/80">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="text-center mb-12">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">Founder Workflow</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1.5 tracking-tight">
                How Founders Use StratIQ Daily
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono tabular-nums font-bold flex items-center justify-center text-xs mb-4">
                  01
                </div>
                <h4 className="text-base font-bold text-white mb-2">Define Your Foundation</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Enter your concept in the onboarding flow. StratIQ anchors your business name, audience, and stage into persistent memory.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono tabular-nums font-bold flex items-center justify-center text-xs mb-4">
                  02
                </div>
                <h4 className="text-base font-bold text-white mb-2">Execute Sequentially</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Build your PRD, customer persona, offer pricing, brand guidelines, and sales CRM using context-aware AI generation.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono tabular-nums font-bold flex items-center justify-center text-xs mb-4">
                  03
                </div>
                <h4 className="text-base font-bold text-white mb-2">Action Today&apos;s Priorities</h4>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Log into your Command Center every morning to review your next best action, pending tasks, and readiness score.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PRICING PREVIEW */}
        <section id="pricing" className="py-20 relative">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Transparent Pricing</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">Simple, Founder-Friendly Plans</h2>
              <p className="text-xs text-slate-400 mt-2">Start free, upgrade when you need deeper business-building tools.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* 1. STARTER */}
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-white">Starter</h3>
                    <span className="text-xs text-slate-400 font-semibold uppercase">Free Forever</span>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-white tabular-nums">$0</div>
                    <p className="text-xs text-slate-400 mt-1">Explore StratIQ and validate your idea.</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800">
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> 3 Business Analyses per month
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Basic Strategy Evaluation
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Startup Workspace &amp; Onboarding
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> 1 Saved Strategy &amp; Ideas Vault
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> 5 AI Co-Founder questions / mo
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Community &amp; Email Support
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  id="landing-starter-cta"
                  onClick={() => openAuthModal('signup')}
                  className="w-full py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Get Started Free
                </button>
              </div>

              {/* 2. FOUNDER PRO */}
              <div className="p-6 rounded-2xl bg-slate-900 border-2 border-indigo-500 shadow-xl shadow-indigo-500/10 space-y-4 relative flex flex-col justify-between">
                <div className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider">
                  Most Popular
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-white">Founder Pro</h3>
                    <span className="text-xs text-indigo-400 font-semibold">For Builders</span>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-white tabular-nums">
                      $29 <span className="text-xs text-slate-400 font-normal">/ month</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Build, launch, and grow with the complete founder toolkit.</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800">
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Unlimited AI Strategy Generation
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Deep Dive 18-Vector Blueprints
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Complete 10-Stage Builder (MVP, Brand, PRD...)
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> 3-Year Financial Models &amp; CSV Export
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Investor PDF &amp; Strategy Data Export
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Priority 24/7 AI Advisor Support
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  id="landing-pro-cta"
                  onClick={() => openAuthModal('signup')}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-md shadow-indigo-600/20 cursor-pointer whitespace-nowrap"
                >
                  Start Founder Pro
                </button>
              </div>

              {/* 3. TEAM SCALE */}
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-white">Team Scale</h3>
                    <span className="text-xs text-purple-400 font-semibold">For Teams</span>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-white tabular-nums">
                      $99 <span className="text-xs text-slate-400 font-normal">/ month</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Collaborate with your team or clients and manage business workspaces.</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-300 pt-3 border-t border-slate-800">
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Everything in Founder Pro
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-purple-400 shrink-0" /> Up to 5 Team Member Seats
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-purple-400 shrink-0" /> Shared Workspace &amp; Comments <span className="text-[10px] text-purple-300 ml-1 font-medium">· Coming Soon</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-purple-400 shrink-0" /> White-Label Reports <span className="text-[10px] text-purple-300 ml-1 font-medium">· Coming Soon</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-purple-400 shrink-0" /> Custom Invoicing &amp; GST Support
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-emerald-400 shrink-0" /> Dedicated Account Support
                    </li>
                  </ul>
                </div>
                <a
                  id="landing-team-cta"
                  href="mailto:stratiq.support@gmail.com?subject=StratIQ%20Team%20Scale%20Inquiry"
                  className="w-full py-2.5 rounded-xl border border-purple-500/40 hover:border-purple-400 text-purple-300 hover:text-white bg-purple-950/30 text-center text-xs font-semibold transition-colors block whitespace-nowrap"
                >
                  Contact Sales
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 6. SUPPORT BANNER */}
        <section id="support" className="py-16 border-t border-slate-800/80 bg-slate-900/30">
          <div className="container mx-auto px-4 max-w-4xl text-center space-y-3">
            <h3 className="text-lg font-bold text-white">Need personal assistance or have questions?</h3>
            <p className="text-sm text-slate-400">
              Our founding team is available directly at <span className="text-indigo-400 font-mono font-semibold">{SUPPORT_EMAIL}</span>
            </p>
            <div className="pt-2">
              <a
                href={createSupportMailto('general')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-200 hover:text-white hover:border-slate-600 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Mail size={14} />
                <span>Contact Founder Support</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-xs text-slate-400">
        <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <BrainCircuit size={18} className="text-indigo-400" />
            <span>Strat<span className="text-indigo-400">IQ</span></span>
          </div>
          <div>© {new Date().getFullYear()} StratIQ. All rights reserved.</div>
          <div className="flex items-center gap-5">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-white transition-colors">Support</a>
            <button type="button" onClick={() => openAuthModal('login')} className="hover:text-white transition-colors cursor-pointer">Log In</button>
          </div>
        </div>
      </footer>

      {/* Auth Modal Overlay */}
      {authMode && (
        <AuthForm
          mode={authMode}
          onClose={closeAuthModal}
          onSuccess={() => {
            closeAuthModal();
            if (onLoginSuccess) onLoginSuccess();
          }}
        />
      )}
    </div>
  );
};

export default LandingPage;
