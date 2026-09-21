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
import { FAQSection } from './FAQSection';

interface LandingPageProps {
  initialAuthMode?: 'login' | 'signup' | 'forgot' | null;
  onLoginSuccess?: () => void;
  onOpenLogin?: () => void;
  onOpenSignup?: () => void;
  onNavigateSupport?: () => void;
}

const JOURNEY_STEPS = [
  { label: 'IDEA', desc: 'Raw Concept' },
  { label: 'VALIDATE', desc: 'Market Fit' },
  { label: 'PLAN', desc: 'PRD & Specs' },
  { label: 'BUILD', desc: 'MVP Scope' },
  { label: 'BRAND', desc: 'Identity' },
  { label: 'LAUNCH', desc: 'Go-to-Market' },
  { label: 'SELL', desc: 'First Users' },
  { label: 'GROW', desc: 'Scale Up' },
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
        <section id="home" className="text-center py-16 md:py-24 px-4 relative overflow-hidden">
          <div className={`container mx-auto max-w-5xl transition-all duration-1000 transform ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}>
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/25 rounded-full px-4 py-1.5 mb-6 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>Autonomous Venture Intelligence</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-tight">
              TURN YOUR IDEA INTO A BUSINESS
            </h1>
            
            <p className="mt-6 max-w-3xl mx-auto text-base md:text-lg text-slate-300 leading-relaxed">
              StratIQ is your AI co-founder for validating ideas, shaping your strategy, building your business foundation, launching your offer, and figuring out what to do next.
            </p>
            
            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-3.5">
              <button 
                onClick={() => openAuthModal('signup')}
                className="w-full sm:w-auto px-7 py-3.5 font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/40 transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 text-sm"
              >
                <span>Start Building Free</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button 
                onClick={() => openAuthModal('login')}
                className="w-full sm:w-auto px-7 py-3.5 font-semibold text-slate-300 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 hover:text-white transition text-sm"
              >
                Log In to Workspace
              </button>
            </div>
          </div>
        </section>

        {/* 2. BUSINESS JOURNEY SECTION */}
        <section className="py-12 border-y border-slate-800/80 bg-slate-900/40">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">The Startup Lifecycle</span>
              <h2 className="text-xl md:text-2xl font-extrabold text-white mt-1">
                Your Complete Path from Spark to Scale
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {JOURNEY_STEPS.map((step, idx) => (
                <div 
                  key={step.label}
                  className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-center group hover:border-indigo-500/50 transition relative overflow-hidden"
                >
                  <div className="text-[10px] font-mono text-slate-500 mb-1">0{idx + 1}</div>
                  <div className="text-xs font-black tracking-wider text-indigo-300 group-hover:text-white transition">
                    {step.label}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 truncate">
                    {step.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. OUTCOME FEATURES SECTION */}
        <section id="features" className="py-20 relative">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Capabilities & Outcomes</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mt-2 tracking-tight">
                Clear Answers & Execution For Every Stage
              </h2>
              <p className="mt-3 max-w-2xl mx-auto text-slate-400 text-sm">
                Move from vague concept to concrete company assets with step-by-step guidance.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {OUTCOME_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div 
                    key={feat.title}
                    className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition group relative overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                        <Icon size={20} />
                      </div>
                      <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{feat.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-850 flex items-center gap-1.5 text-xs font-semibold text-indigo-400 group-hover:text-indigo-300">
                      <span>Explore workflow</span>
                      <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. FOUNDER WORKFLOW SECTION */}
        <section className="py-16 bg-slate-900/30 border-y border-slate-800/80">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="text-center mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Founder Workflow</span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                How Founders Use StratIQ Daily
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono font-bold flex items-center justify-center text-xs mb-3">
                  01
                </div>
                <h4 className="text-sm font-bold text-white mb-1.5">Define Your Foundation</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter your concept in the 5-step onboarding flow. StratIQ anchors your business name, audience, and stage into persistent memory.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono font-bold flex items-center justify-center text-xs mb-3">
                  02
                </div>
                <h4 className="text-sm font-bold text-white mb-1.5">Execute Sequentially</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Build your PRD, customer persona, offer pricing, brand guidelines, and sales CRM using context-aware AI generation.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 font-mono font-bold flex items-center justify-center text-xs mb-3">
                  03
                </div>
                <h4 className="text-sm font-bold text-white mb-1.5">Action Today's Priorities</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Log into your Founder Command Center every morning to review your Next Best Action, pending tasks, and readiness score.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PRICING PREVIEW */}
        <section id="pricing" className="py-20 relative">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="text-center mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Transparent Pricing</span>
              <h2 className="text-3xl font-extrabold text-white mt-1">Simple, Founder-Friendly Plans</h2>
              <p className="text-xs text-slate-400 mt-2">Start for free, upgrade when you need deep dive analyses.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white">Starter</h3>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Free Forever</span>
                </div>
                <div className="text-3xl font-extrabold text-white">$0</div>
                <p className="text-xs text-slate-400">Core startup workspace to validate and shape initial concepts.</p>
                <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> Basic Strategy Evaluation
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> Startup Workspace & Onboarding
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> 1 Saved Strategy & Ideas Vault
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="w-full py-2.5 rounded-xl border border-slate-700 hover:border-slate-600 text-white text-xs font-semibold transition"
                >
                  Get Started Free
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border-2 border-indigo-500 shadow-xl shadow-indigo-500/10 space-y-4 relative">
                <div className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider">
                  Popular
                </div>
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-white">Founder Pro</h3>
                  <span className="text-xs text-indigo-400 font-semibold uppercase">Full Suite</span>
                </div>
                <div className="text-3xl font-extrabold text-white">
                  $29 <span className="text-xs text-slate-400 font-normal">/ month</span>
                </div>
                <p className="text-xs text-slate-400">Unlimited analyses, 10-stage execution suite, and exports.</p>
                <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> Unlimited AI Strategy Generation
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> Complete 10-Stage Builder (MVP, Brand, PRD...)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="text-emerald-400" /> Instant PDF & JSON Data Exports
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shadow-lg shadow-indigo-600/20"
                >
                  Start Founder Pro
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ SECTION */}
        <FAQSection />

        {/* 7. SUPPORT BANNER */}
        <section className="py-12 border-t border-slate-800/80 bg-slate-900/30">
          <div className="container mx-auto px-4 max-w-4xl text-center space-y-3">
            <h3 className="text-base font-bold text-white">Need personal assistance or have questions?</h3>
            <p className="text-xs text-slate-400">
              Our founding team is available directly at <span className="text-indigo-400 font-mono font-semibold">{SUPPORT_EMAIL}</span>
            </p>
            <div className="pt-2">
              <a
                href={createSupportMailto('general')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition"
              >
                <Mail size={14} />
                <span>Contact Founder Support</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-xs text-slate-500">
        <div className="container mx-auto px-4 max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <BrainCircuit size={18} className="text-indigo-400" />
            <span>StratIQ</span>
          </div>
          <div>© {new Date().getFullYear()} StratIQ. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-slate-300 transition">Support</a>
            <button onClick={() => openAuthModal('login')} className="hover:text-slate-300 transition">Log In</button>
          </div>
        </div>
      </footer>

      {/* Auth Modal Overlay */}
      {authMode && (
        <AuthForm
          isOpen={true}
          mode={authMode}
          onClose={closeAuthModal}
          onSuccess={() => {
            closeAuthModal();
            if (onLoginSuccess) onLoginSuccess();
          }}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}
    </div>
  );
};

export default LandingPage;
