import React, { useState, useCallback, useEffect, useRef } from 'react';
import { 
  AnalysisResult, 
  AnalysisMode, 
  SubscriptionTier, 
  TeamMember, 
  Comment, 
  ConceptHistoryItem,
  SavedStrategy,
  BusinessIdeaItem,
  WizardData,
  BusinessMemory
} from './types';
import { generateStrategyWithUsage, generateLogoImage } from './services/geminiService';
import InputPanel from './components/InputPanel';
import ResultsPanel from './components/ResultsPanel';
import { Header, AppNavTab } from './components/Header';
import { Hero } from './components/Hero';
import LandingPage from './components/LandingPage';
import ProfileSettings from './components/ProfileSettings';
import VerificationBanner from './components/VerificationBanner';
import PricingPage from './components/PricingPage';
import { AuthProvider, useAuth } from './services/AuthContext';
import { updateUserProfile } from './services/authService';
import { OnboardingModal } from './components/OnboardingModal';
import { trackEvent } from './services/analytics';
import { Users, Sparkles, ArrowLeft, RefreshCw, BrainCircuit, Mail, MessageSquareHeart, HelpCircle, LifeBuoy } from 'lucide-react';
import { TeamModal } from './components/CollaborationTools';
import { ToastProvider, useToast } from './components/Toast';
import { ThemeProvider } from './services/ThemeContext';
import { FeedbackModal } from './components/FeedbackModal';
import { SupportPage } from './components/SupportPage';
import { AdminDashboardView } from './components/AdminDashboardView';
import { SUPPORT_EMAIL, createSupportMailto } from './supportConfig';
import { ConceptHistory } from './components/ConceptHistory';
import { DashboardOverview } from './components/DashboardOverview';
import { BuildMyBusiness } from './components/BuildMyBusiness';
import { AnalysisWizard } from './components/AnalysisWizard';
import { SavedStrategiesView } from './components/SavedStrategiesView';
import { BusinessIdeasVault } from './components/BusinessIdeasVault';
import { BusinessAdvisorChat } from './components/BusinessAdvisorChat';
import { MvpBuilderView } from './components/MvpBuilderView';
import { PrdGeneratorView } from './components/PrdGeneratorView';
import { CustomerDiscoveryView } from './components/CustomerDiscoveryView';
import { CustomerPersonaView } from './components/CustomerPersonaView';
import { OfferBuilderView } from './components/OfferBuilderView';
import { BrandBuilderView } from './components/BrandBuilderView';
import { WebsitePlannerView } from './components/WebsitePlannerView';
import { MarketingBuilderView } from './components/MarketingBuilderView';
import { SalesBuilderView } from './components/SalesBuilderView';
import { BusinessDocumentsView } from './components/BusinessDocumentsView';
import { PitchDeckGeneratorView } from './components/PitchDeckGeneratorView';
import { 
  aggregateBusinessMemory, 
  fetchBusinessMemory, 
  saveBusinessMemory 
} from './services/businessMemoryService';
import { 
  fetchUserStrategies, 
  saveStrategyToFirestore, 
  updateStrategyInFirestore, 
  deleteStrategyFromFirestore, 
  duplicateStrategyInFirestore, 
  fetchUserIdeas, 
  saveIdeaToFirestore, 
  deleteIdeaFromFirestore 
} from './services/firestoreService';
import { 
  getSavedStrategies, 
  syncStrategiesWithLocal,
  getSavedIdeas, 
  syncIdeasWithLocal,
  getDashboardStats 
} from './services/strategyStorage';
import { exportStrategyToPdf } from './services/pdfExportService';
import { validateEnvironment } from './services/envValidation';
import { 
  loadRazorpayCheckoutScript, 
  createProSubscription, 
  verifySubscriptionPayment 
} from './services/subscriptionService';
import { 
  UserUsage, 
  isFounderProActive, 
  isTeamScaleActive,
  FeatureKey
} from './subscriptionConfig';
import { UpgradeModal } from './components/UpgradeModal';
import { ProFeatureGate } from './components/ProFeatureGate';
import { 
  subscribeToUserUsage, 
  recordAnalysisRun, 
  getCachedUsage 
} from './services/usageService';

const AppContent: React.FC = () => {
  const { showToast } = useToast();

  // Validate client environment upon app load
  useEffect(() => {
    validateEnvironment();
  }, []);

  const { 
    user, 
    userProfile, 
    subscription,
    isPro,
    authLoading,
    isAuthenticated, 
    isEmailVerified, 
    isAnonymous, 
    isOnline, 
    refreshProfile, 
    refreshVerification,
    refreshSubscription,
    logout
  } = useAuth();

  // Route mapping helpers
  const tabToPath = (tab: AppNavTab): string => {
    switch (tab) {
      case 'dashboard': return '/dashboard';
      case 'build_business': return '/build-my-business';
      case 'new_analysis': return '/new-analysis';
      case 'saved_strategies': return '/saved-strategies';
      case 'ideas_vault': return '/idea-vault';
      case 'advisor': return '/ai-advisor';
      case 'settings': return '/settings';
      case 'pricing': return '/pricing';
      case 'support': return '/support';
      case 'mvp': return '/mvp';
      case 'prd': return '/prd';
      case 'discovery': return '/customer-discovery';
      case 'persona': return '/customer-persona';
      case 'offer': return '/offer-builder';
      case 'brand': return '/brand-builder';
      case 'website': return '/website-planner';
      case 'marketing': return '/marketing-engine';
      case 'sales': return '/sales-crm';
      case 'documents': return '/legal-documents';
      case 'admin': return '/admin';
      default: return '/dashboard';
    }
  };

  const pathToTab = (pathname: string): AppNavTab | null => {
    const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
    if (normalized === '/dashboard' || normalized === '/command-center') return 'dashboard';
    if (normalized === '/admin' || normalized === '/admin-dashboard') return 'admin';
    if (normalized === '/build-my-business' || normalized === '/build-business') return 'build_business';
    if (normalized === '/new-analysis') return 'new_analysis';
    if (normalized === '/saved-strategies') return 'saved_strategies';
    if (normalized === '/idea-vault') return 'ideas_vault';
    if (normalized === '/ai-advisor') return 'advisor';
    if (normalized === '/settings' || normalized === '/profile') return 'settings';
    if (normalized === '/pricing') return 'pricing';
    if (normalized === '/support' || normalized === '/help') return 'support';
    if (normalized === '/mvp' || normalized === '/mvp-builder') return 'mvp';
    if (normalized === '/prd' || normalized === '/prd-generator') return 'prd';
    if (normalized === '/customer-discovery' || normalized === '/discovery') return 'discovery';
    if (normalized === '/customer-persona' || normalized === '/persona' || normalized === '/icp') return 'persona';
    if (normalized === '/offer-builder' || normalized === '/offer') return 'offer';
    if (normalized === '/brand-builder' || normalized === '/brand') return 'brand';
    if (normalized === '/website-planner' || normalized === '/website') return 'website';
    if (normalized === '/marketing-engine' || normalized === '/marketing') return 'marketing';
    if (normalized === '/sales-crm' || normalized === '/sales') return 'sales';
    if (normalized === '/legal-documents' || normalized === '/documents') return 'documents';
    return null;
  };

  // Active navigation tab
  const [currentTab, setCurrentTab] = useState<AppNavTab>(() => {
    if (typeof window !== 'undefined') {
      const tab = pathToTab(window.location.pathname);
      return tab || 'dashboard';
    }
    return 'dashboard';
  });

  // Feedback modal state
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [feedbackInitialMode, setFeedbackInitialMode] = useState<'feedback' | 'problem'>('feedback');

  // Unified Upgrade Modal State
  const [upgradeModalState, setUpgradeModalState] = useState<{
    isOpen: boolean;
    featureKey?: FeatureKey;
    title?: string;
    description?: string;
  }>({ isOpen: false });

  const handleOpenUpgradeModal = useCallback((featureKey?: FeatureKey, title?: string, description?: string) => {
    setUpgradeModalState({
      isOpen: true,
      featureKey,
      title,
      description,
    });
  }, []);

  const handleCloseUpgradeModal = useCallback(() => {
    setUpgradeModalState(prev => ({ ...prev, isOpen: false }));
  }, []);

  // Onboarding modal state
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [hasCheckedOnboarding, setHasCheckedOnboarding] = useState<boolean>(false);

  // Trigger onboarding if authenticated user hasn't completed onboarding
  useEffect(() => {
    if (!authLoading && user && !isAnonymous && userProfile) {
      if (!hasCheckedOnboarding && userProfile.onboardingCompleted === false) {
        setIsOnboardingOpen(true);
        setHasCheckedOnboarding(true);
      }
    }
  }, [authLoading, user, isAnonymous, userProfile, hasCheckedOnboarding]);

  // Track intended protected destination for post-login redirect
  const [intendedDestination, setIntendedDestination] = useState<string | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | 'forgot' | null>(null);

  // Synchronize URL routing & Protected Route Enforcement
  useEffect(() => {
    if (authLoading) return;

    const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';

    if (!user) {
      // User is logged out
      const matchedProtectedTab = pathToTab(pathname);
      if (matchedProtectedTab) {
        // Protected route accessed without auth -> Redirect to /login and preserve destination
        setIntendedDestination(pathname);
        setAuthModalMode('login');
        window.history.replaceState(null, '', '/login');
      } else if (pathname === '/login') {
        setAuthModalMode('login');
      } else if (pathname === '/signup') {
        setAuthModalMode('signup');
      } else if (pathname === '/forgot-password') {
        setAuthModalMode('forgot');
      } else {
        setAuthModalMode(null);
      }
    } else {
      // User is authenticated
      if (pathname === '/login' || pathname === '/signup' || pathname === '/forgot-password' || pathname === '/') {
        // Redirect authenticated user away from public auth/home routes to dashboard or intended target
        const targetPath = intendedDestination || '/dashboard';
        const targetTab = pathToTab(targetPath) || 'dashboard';
        setIntendedDestination(null);
        setAuthModalMode(null);
        setCurrentTab(targetTab);
        window.history.replaceState(null, '', tabToPath(targetTab));
      } else {
        const matchedTab = pathToTab(pathname);
        if (matchedTab) {
          setCurrentTab(matchedTab);
        }
      }
    }
  }, [user, authLoading, intendedDestination]);

  // Handle browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
      if (!user) {
        const matchedTab = pathToTab(pathname);
        if (matchedTab) {
          setIntendedDestination(pathname);
          setAuthModalMode('login');
          window.history.replaceState(null, '', '/login');
        } else if (pathname === '/login') {
          setAuthModalMode('login');
        } else if (pathname === '/signup') {
          setAuthModalMode('signup');
        } else if (pathname === '/forgot-password') {
          setAuthModalMode('forgot');
        } else {
          setAuthModalMode(null);
        }
      } else {
        const matchedTab = pathToTab(pathname);
        if (matchedTab) {
          setCurrentTab(matchedTab);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [user]);

  const handleNavigateTab = (tab: AppNavTab) => {
    setCurrentTab(tab);
    const newPath = tabToPath(tab);
    if (window.location.pathname !== newPath) {
      window.history.pushState(null, '', newPath);
    }
  };

  const handleOpenLogin = () => {
    setAuthModalMode('login');
    if (window.location.pathname !== '/login') {
      window.history.pushState(null, '', '/login');
    }
  };

  const handleOpenSignup = () => {
    setAuthModalMode('signup');
    if (window.location.pathname !== '/signup') {
      window.history.pushState(null, '', '/signup');
    }
  };

  const handleLogoutSuccess = async () => {
    try {
      await logout();
    } catch (err) {
      console.warn('Logout error:', err);
    }
    setIntendedDestination(null);
    setAuthModalMode(null);
    setCurrentTab('dashboard');
    window.history.pushState(null, '', '/');
  };

  const handleLoginSuccess = () => {
    const targetPath = intendedDestination || '/dashboard';
    const targetTab = pathToTab(targetPath) || 'dashboard';
    setIntendedDestination(null);
    setAuthModalMode(null);
    setCurrentTab(targetTab);
    window.history.replaceState(null, '', tabToPath(targetTab));
  };

  // App State
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('deep');
  const [userInput, setUserInput] = useState<string>('');
  const [image, setImage] = useState<{ b64: string; mimeType: string; file: File } | null>(null);
  
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [logoImageUrl, setLogoImageUrl] = useState<string | null>(null);
  const [activeStrategy, setActiveStrategy] = useState<SavedStrategy | null>(null);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLogoLoading, setIsLogoLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Concept History State (keeps last 3 concepts)
  const [conceptHistory, setConceptHistory] = useState<ConceptHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('stratiq_concept_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeConceptId, setActiveConceptId] = useState<string | null>(null);

  // Persistent storage state from Firestore
  const [savedStrategies, setSavedStrategies] = useState<SavedStrategy[]>(() => getSavedStrategies(user?.uid));
  const [savedIdeas, setSavedIdeas] = useState<BusinessIdeaItem[]>(() => getSavedIdeas(user?.uid));
  const [wizardPrefill, setWizardPrefill] = useState<Partial<WizardData> | null>(null);
  const [currentWizardData, setCurrentWizardData] = useState<WizardData | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Phase 2 Shared Business Memory Context
  const [businessMemory, setBusinessMemory] = useState<BusinessMemory>(() => 
    aggregateBusinessMemory(
      user?.uid || 'anonymous',
      null,
      null,
      null,
      [],
      []
    )
  );

  // Cache of the raw stored memory from Firestore to prevent redundant network queries
  const storedMemoryCacheRef = useRef<Partial<BusinessMemory> | undefined>(undefined);
  const loadedUidRef = useRef<string | null>(null);

  // Consolidated Firestore initial data fetcher: runs once per authenticated user session,
  // consolidating strategies, ideas, and business memory into a single coordinated fetch.
  useEffect(() => {
    const currentUid = user?.uid || null;

    // Handle logged-out state
    if (!currentUid) {
      loadedUidRef.current = null;
      storedMemoryCacheRef.current = undefined;
      setSavedStrategies(getSavedStrategies());
      setSavedIdeas(getSavedIdeas());
      setBusinessMemory(aggregateBusinessMemory('anonymous', null, null, null, [], []));
      return;
    }

    // Skip if we have already fetched initial data for this exact authenticated user ID
    if (loadedUidRef.current === currentUid) {
      return;
    }

    let isMounted = true;
    loadedUidRef.current = currentUid;

    async function loadAllInitialUserData(uid: string) {
      setIsLoadingData(true);
      try {
        // Parallelized, non-redundant batch fetch
        const [strategies, ideas, storedMem] = await Promise.all([
          fetchUserStrategies(uid),
          fetchUserIdeas(uid),
          fetchBusinessMemory(uid)
        ]);

        if (!isMounted) return;

        if (strategies && strategies.length > 0) {
          setSavedStrategies(strategies);
          syncStrategiesWithLocal(strategies, uid);
        }
        if (ideas && ideas.length > 0) {
          setSavedIdeas(ideas);
          syncIdeasWithLocal(ideas, uid);
        }

        storedMemoryCacheRef.current = storedMem || undefined;

        // Immediately compute aggregated business memory with freshly loaded data
        const initialStrategy = (strategies && strategies.length > 0) ? strategies[0] : null;
        const initialMemory = aggregateBusinessMemory(
          uid,
          initialStrategy,
          null,
          null,
          [],
          [],
          storedMem || undefined
        );
        setBusinessMemory(initialMemory);
      } catch (err) {
        console.warn('Could not load initial data from Firestore:', err);
      } finally {
        if (isMounted) setIsLoadingData(false);
      }
    }

    loadAllInitialUserData(currentUid);

    return () => {
      isMounted = false;
    };
  }, [user?.uid]);

  // Synchronize business memory in-memory when activeStrategy, analysisResult, or strategies change
  // without triggering redundant Firestore read calls
  useEffect(() => {
    const uid = user?.uid || 'anonymous';
    const active = activeStrategy || savedStrategies[0] || null;
    const stratResult = analysisResult ? (analysisResult as StrategyResponse) : null;
    
    setBusinessMemory(aggregateBusinessMemory(
      uid,
      active,
      stratResult,
      null,
      [],
      [],
      storedMemoryCacheRef.current
    ));
  }, [user?.uid, activeStrategy, analysisResult, savedStrategies]);

  const handleUpdateBusinessMemory = async (updated: BusinessMemory) => {
    storedMemoryCacheRef.current = updated;
    setBusinessMemory(updated);
    await saveBusinessMemory(user?.uid || 'anonymous', updated);
  };

  const [showTeamModal, setShowTeamModal] = useState(false);

  // Collaboration State
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);

  // User Monthly Usage Tracking & Subscription Limits
  const [usage, setUsage] = useState<UserUsage>(() => getCachedUsage(user?.uid || 'guest'));

  useEffect(() => {
    if (!user?.uid) {
      setUsage(getCachedUsage('guest'));
      return;
    }
    const unsubscribe = subscribeToUserUsage(user.uid, (freshUsage) => {
      setUsage(freshUsage);
    });
    return () => unsubscribe();
  }, [user?.uid]);

  // Derived real dashboard stats from active strategies & ideas
  const overviewStats = getDashboardStats(user?.uid, savedStrategies, savedIdeas);

  const [isProcessingPro, setIsProcessingPro] = useState(false);

  // Check URL query on return for ?payment=success (Requirement 33)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment') === 'success') {
      showToast('Verifying your Founder Pro subscription...', 'info');
      refreshSubscription().then(() => {
        const cleanUrl = window.location.pathname;
        window.history.replaceState(null, '', cleanUrl);
      }).catch(() => {});
    }
  }, [refreshSubscription, showToast]);

  const handleInitiateSubscription = async (planType: 'pro' | 'enterprise' = 'pro') => {
    if (!user) {
      setIntendedDestination('/pricing');
      setAuthModalMode('login');
      if (window.location.pathname !== '/login') {
        window.history.pushState(null, '', '/login');
      }
      return;
    }

    const planLabel = planType === 'enterprise' ? 'Team Scale ($99/mo)' : 'Founder Pro ($29/mo)';

    if (subscription?.plan === planType && subscription?.status === 'active') {
      showToast(`You are already actively subscribed to ${planLabel}!`, 'info');
      return;
    }

    setIsProcessingPro(true);
    try {
      // 1. Ensure Razorpay script is dynamically loaded
      const isScriptLoaded = await loadRazorpayCheckoutScript();
      if (!isScriptLoaded) {
        throw new Error('Could not load Razorpay payment SDK. Please check your internet connection and try again.');
      }

      // 2. Call backend /api/razorpay/create-subscription with planType
      const createRes = await createProSubscription(planType);
      if (!createRes.success) {
        if (createRes.code === 'ALREADY_SUBSCRIBED') {
          showToast(`You already have an active ${planLabel} subscription.`, 'info');
          await refreshSubscription();
          return;
        }
        throw new Error(createRes.message || `Failed to initiate ${planLabel} subscription.`);
      }

      const subscriptionId = createRes.subscriptionId;
      const keyId = createRes.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!subscriptionId || !keyId) {
        throw new Error('Missing subscription credentials from server. Please configure backend credentials.');
      }

      // 3. Open Razorpay Checkout modal
      const options = {
        key: keyId,
        subscription_id: subscriptionId,
        name: 'StratIQ',
        description: `StratIQ ${planLabel} Subscription`,
        handler: async function (response: any) {
          setIsProcessingPro(true);
          try {
            // 4. Verification call to backend
            const verifyRes = await verifySubscriptionPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_signature: response.razorpay_signature,
              planType
            });

            if (verifyRes.success) {
              await refreshSubscription();
              await refreshProfile();
              showToast(`${planLabel} subscription activated successfully! Welcome aboard.`, 'success');
              setCurrentTab('dashboard');
            } else {
              showToast(
                <div className="flex flex-col gap-1 text-xs text-left">
                  <span className="font-semibold text-rose-200">Payment couldn't be completed. Please try again.</span>
                  <div className="flex items-center gap-2 pt-1 border-t border-rose-500/20 mt-1">
                    <span className="text-slate-300">If the issue continues:</span>
                    <a
                      href={createSupportMailto('payment')}
                      className="text-xs font-bold text-indigo-300 hover:text-white underline inline-flex items-center gap-1"
                    >
                      <Mail size={12} />
                      <span>Contact Support</span>
                    </a>
                  </div>
                </div>,
                'error',
                'default',
                7000
              );
            }
          } catch (verifyErr: any) {
            console.error('[StratIQ] Payment verification error:', verifyErr);
            showToast(
              <div className="flex flex-col gap-1 text-xs text-left">
                <span className="font-semibold text-rose-200">Payment verification could not be completed. Your account was not charged.</span>
                <div className="flex items-center gap-2 pt-1 border-t border-rose-500/20 mt-1">
                  <span className="text-slate-300">Need help?</span>
                  <a
                    href={createSupportMailto('payment')}
                    className="text-xs font-bold text-indigo-300 hover:text-white underline inline-flex items-center gap-1"
                  >
                    <Mail size={12} />
                    <span>Contact Support</span>
                  </a>
                </div>
              </div>,
              'error',
              'default',
              7000
            );
          } finally {
            setIsProcessingPro(false);
          }
        },
        prefill: {
          name: userProfile?.displayName || user?.displayName || '',
          email: user?.email || '',
        },
        theme: {
          color: planType === 'enterprise' ? '#7e22ce' : '#4f46e5',
        },
        modal: {
          ondismiss: function () {
            setIsProcessingPro(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error('[StratIQ] Subscription error:', err);
      showToast(
        <div className="flex flex-col gap-1 text-xs text-left">
          <span className="font-semibold text-rose-200">Unable to initiate checkout. Please check your connection and try again.</span>
          <div className="flex items-center gap-2 pt-1 border-t border-rose-500/20 mt-1">
            <span className="text-slate-300">Questions?</span>
            <a
              href={createSupportMailto('payment')}
              className="text-xs font-bold text-indigo-300 hover:text-white underline inline-flex items-center gap-1"
            >
              <Mail size={12} />
              <span>Contact Support</span>
            </a>
          </div>
        </div>,
        'error',
        'default',
        7000
      );
    } finally {
      setIsProcessingPro(false);
    }
  };

  const handleGetProSubscription = () => handleInitiateSubscription('pro');
  const handleGetTeamScale = () => handleInitiateSubscription('enterprise');

  // Common handler after strategy generation
  const handleStrategyReceived = async (
    result: AnalysisResult, 
    mode: AnalysisMode, 
    inputDetails: { businessName?: string; businessIdea?: string; industry?: string; fullInputText: string }
  ) => {
    setAnalysisResult(result);
    setAnalysisMode(mode);

    const name = 
      inputDetails.businessName || 
      (result as any)?.brandIdentity?.companyNameSuggestions?.[0] ||
      (result as any)?.branding?.companyNameSuggestions?.[0] ||
      inputDetails.fullInputText.split('\n')[0].substring(0, 40).trim() ||
      'New Venture';

    const industry = inputDetails.industry || 'Technology & Services';
    const score = (result as any)?.businessScore?.overallScore || ((result as any)?.ideaValidation?.score ? Math.round((result as any).ideaValidation.score * 10) : 80);

    const strategyPayload = {
      businessName: name,
      industry,
      mode,
      score,
      status: 'validated' as const,
      result,
      inputs: {
        businessName: inputDetails.businessName,
        businessIdea: inputDetails.businessIdea,
        industry: inputDetails.industry,
        userInput: inputDetails.fullInputText,
      }
    };

    let newSaved: SavedStrategy;
    if (user) {
      try {
        const savedResult = await saveStrategyToFirestore(user.uid, strategyPayload);
        newSaved = typeof savedResult === 'string'
          ? { ...strategyPayload, id: savedResult, createdAt: Date.now(), updatedAt: Date.now() }
          : savedResult;
        setSavedStrategies(prev => [newSaved, ...(prev || []).filter(s => s && s.id !== newSaved.id)]);
        syncStrategiesWithLocal([newSaved, ...(savedStrategies || []).filter(Boolean)], user.uid);
      } catch (e) {
        console.warn('Falling back to local strategy save:', e);
        newSaved = {
          ...strategyPayload,
          id: 'strat_' + Date.now().toString(36),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setSavedStrategies(prev => [newSaved, ...(prev || []).filter(Boolean)]);
      }
    } else {
      newSaved = {
        ...strategyPayload,
        id: 'strat_' + Date.now().toString(36),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setSavedStrategies(prev => [newSaved, ...(prev || []).filter(Boolean)]);
    }

    setActiveStrategy(newSaved);

    // Update 3-item quick history
    const subtitle =
      (result as any)?.brandIdentity?.sloganSuggestions?.[0] ||
      (result as any)?.marketAnalysis?.uniqueSellingProposition ||
      (result as any)?.marketSummary ||
      inputDetails.fullInputText.substring(0, 80).trim();

    const newHistoryItem: ConceptHistoryItem = {
      id: newSaved.id,
      conceptTitle: name,
      subtitle,
      timestamp: Date.now(),
      analysisMode: mode,
      userInput: inputDetails.fullInputText,
      analysisResult: result,
      logoImageUrl: null,
      score: (result as any)?.ideaValidation?.score,
    };

    setConceptHistory((prev) => {
      const updated = [newHistoryItem, ...prev.filter(item => item.id !== newSaved.id)].slice(0, 3);
      try {
        localStorage.setItem('stratiq_concept_history', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    setActiveConceptId(newSaved.id);

    // Check for logo generation
    const logoConcept = (result as any)?.brandIdentity?.logoConcept || (result as any)?.branding?.logoConcept;
    if (logoConcept) {
      setIsLogoLoading(true);
      try {
        const base64Image = await generateLogoImage(logoConcept);
        const fullLogoUrl = `data:image/jpeg;base64,${base64Image}`;
        setLogoImageUrl(fullLogoUrl);

        setConceptHistory((prev) => {
          const updated = prev.map(item => item.id === newSaved.id ? { ...item, logoImageUrl: fullLogoUrl } : item);
          try {
            localStorage.setItem('stratiq_concept_history', JSON.stringify(updated));
          } catch {}
          return updated;
        });
      } catch (logoError) {
        console.error('Logo generation failed:', logoError);
      } finally {
        setIsLogoLoading(false);
      }
    }
  };

  // Handler for wizard submission
  const handleWizardGenerate = async (
    wizardData: WizardData, 
    selectedMode: AnalysisMode, 
    uploadedImage?: { b64: string; mimeType: string; file: File } | null
  ) => {
    const isPaidActive = isFounderProActive(subscription) || isTeamScaleActive(subscription);

    // Enforce Starter plan restrictions
    if (!isPaidActive && selectedMode !== 'quick' && selectedMode !== 'market') {
      showToast('Deep Dive Strategy and Visual Spark require Founder Pro.', 'error');
      setCurrentTab('pricing');
      return;
    }

    if (!isPaidActive && (usage?.analysesCount || 0) >= 3) {
      showToast('You have used all 3 monthly Quick Brainstorms on Starter. Upgrade to Founder Pro for unlimited analyses.', 'error');
      setCurrentTab('pricing');
      return;
    }

    const composedText = `Startup Name: ${wizardData.businessName || 'Unnamed'}\nIndustry: ${wizardData.industry}\nTarget Customer: ${wizardData.targetCustomer}\nGeographic Market: ${wizardData.location}\nBusiness Model: ${wizardData.businessModel}\nStage: ${wizardData.stage}\nPrimary Goal: ${wizardData.primaryGoal}\nTarget Revenue: ${wizardData.targetRevenue}\nTimeline: ${wizardData.timeline}\nBudget: ${wizardData.budget}\n\nCore Concept:\n${wizardData.businessIdea}`;

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setLogoImageUrl(null);
    trackEvent('wizard_generate_strategy', 'User', selectedMode);

    try {
      setCurrentWizardData(wizardData);
      const { result, usage: serverUsage } = await generateStrategyWithUsage(selectedMode, composedText, uploadedImage);
      await handleStrategyReceived(result, selectedMode, {
        businessName: wizardData.businessName,
        businessIdea: wizardData.businessIdea,
        industry: wizardData.industry,
        fullInputText: composedText,
      });

      // Use authoritative server usage if already incremented by /api/ai/analyze; otherwise sync via usageService
      if (serverUsage) {
        setUsage(serverUsage);
      } else {
        try {
          const freshUsage = await recordAnalysisRun(selectedMode);
          if (freshUsage) {
            setUsage(freshUsage);
          }
        } catch (recErr: any) {
          console.warn('Could not record analysis usage:', recErr);
        }
      }

      showToast('Live business blueprint generated and saved!', 'success');
    } catch (err: any) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(msg);
      showToast(msg, 'error');
      if (err?.statusCode === 403 && (err?.code === 'LIMIT_REACHED' || err?.code === 'FORBIDDEN_FEATURE')) {
        setCurrentTab('pricing');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectConcept = (item: ConceptHistoryItem) => {
    setActiveConceptId(item.id);
    setAnalysisResult(item.analysisResult);
    setAnalysisMode(item.analysisMode);
    setUserInput(item.userInput);
    setLogoImageUrl(item.logoImageUrl);
    setError(null);
    setCurrentTab('new_analysis');
    showToast(`Loaded "${item.conceptTitle}" from history`, 'info');
  };

  const handleClearHistory = () => {
    setConceptHistory([]);
    setActiveConceptId(null);
    try {
      localStorage.removeItem('stratiq_concept_history');
    } catch {}
    showToast('Concept history cleared', 'info');
  };

  const handleOpenStrategy = (strat: SavedStrategy) => {
    setActiveStrategy(strat);
    setAnalysisResult(strat.result);
    setAnalysisMode(strat.mode || 'deep');
    setUserInput(strat.inputs?.userInput || strat.inputs?.businessIdea || '');
    if (strat.inputs) {
      setCurrentWizardData({
        businessName: strat.businessName || '',
        businessIdea: strat.inputs.businessIdea || '',
        industry: strat.industry || '',
        targetCustomer: strat.inputs.targetCustomer || '',
        location: strat.inputs.location || '',
        businessModel: strat.inputs.businessModel || '',
        primaryGoal: strat.inputs.primaryGoal || '',
        targetRevenue: strat.inputs.targetRevenue || '',
        timeline: strat.inputs.timeline || '',
        stage: strat.stage || '',
        budget: strat.inputs.budget || '',
      });
    }
    setCurrentTab('new_analysis');
    showToast(`Loaded "${strat.businessName}" strategy report`, 'info');
  };

  const handleRenameStrategy = async (id: string, newName: string) => {
    setSavedStrategies(prev => (prev || []).map(s => s && s.id === id ? { ...s, businessName: newName, updatedAt: Date.now() } : s).filter(Boolean));
    if (user) {
      try {
        await updateStrategyInFirestore(user.uid, id, { businessName: newName });
      } catch (e) {
        console.warn('Failed to rename in Firestore:', e);
      }
    }
    showToast('Renamed strategy successfully', 'success');
  };

  const handleUpdateStatus = async (id: string, newStatus: SavedStrategy['status']) => {
    setSavedStrategies(prev => (prev || []).map(s => s && s.id === id ? { ...s, status: newStatus, updatedAt: Date.now() } : s).filter(Boolean));
    if (user) {
      try {
        await updateStrategyInFirestore(user.uid, id, { status: newStatus });
      } catch (e) {
        console.warn('Failed to update status in Firestore:', e);
      }
    }
    showToast(`Status updated to ${newStatus}`, 'success');
  };

  const handleDeleteStrategy = async (id: string) => {
    if (confirm('Are you sure you want to permanently delete this strategy from your cloud workspace?')) {
      setSavedStrategies(prev => (prev || []).filter(s => s && s.id !== id));
      if (user) {
        try {
          await deleteStrategyFromFirestore(user.uid, id);
        } catch (e) {
          console.warn('Failed to delete in Firestore:', e);
        }
      }
      showToast('Strategy deleted from Firestore', 'info');
    }
  };

  const handleDuplicateStrategy = async (id: string) => {
    if (!user) return;
    try {
      const dup = await duplicateStrategyInFirestore(user.uid, id);
      setSavedStrategies(prev => [dup, ...prev]);
      showToast(`Duplicated "${dup.businessName}"`, 'success');
    } catch (e: any) {
      showToast('Failed to duplicate strategy: ' + e.message, 'error');
    }
  };

  const handleSaveIdea = async (newIdea: BusinessIdeaItem) => {
    if (user) {
      try {
        const saved = await saveIdeaToFirestore(user.uid, newIdea);
        setSavedIdeas(prev => [saved, ...prev.filter(i => i.id !== saved.id)]);
      } catch (e) {
        setSavedIdeas(prev => [newIdea, ...prev.filter(i => i.id !== newIdea.id)]);
      }
    } else {
      setSavedIdeas(prev => [newIdea, ...prev.filter(i => i.id !== newIdea.id)]);
    }
    showToast('Saved to Business Idea Vault', 'success');
  };

  const handleDeleteIdea = async (id: string) => {
    setSavedIdeas(prev => prev.filter(i => i.id !== id));
    if (user) {
      try {
        await deleteIdeaFromFirestore(user.uid, id);
      } catch (e) {
        console.warn('Failed to delete idea from Firestore:', e);
      }
    }
    showToast('Idea removed from vault', 'info');
  };

  const handleAnalyzeIdea = (idea: BusinessIdeaItem) => {
    setWizardPrefill({
      businessName: idea.title,
      businessIdea: idea.description,
      industry: idea.industry || 'SaaS & Software',
    });
    setCurrentTab('new_analysis');
    showToast(`Pushed "${idea.title}" into Strategy Wizard`, 'info');
  };

  const handleExportStrategyPdf = async (strat: SavedStrategy) => {
    const isPaidActive = isFounderProActive(subscription) || isTeamScaleActive(subscription);
    if (!isPaidActive) {
      showToast('Exporting to PDF is a Founder Pro feature.', 'error');
      setCurrentTab('pricing');
      return;
    }
    try {
      await exportStrategyToPdf({
        result: strat.result,
        mode: strat.mode || 'deep',
        conceptTitle: strat.businessName,
      });
      showToast(`Exported ${strat.businessName} (PDF)`, 'success');
    } catch (err: any) {
      showToast('PDF Export failed: ' + err.message, 'error');
    }
  };

  const handleInviteMember = (email: string) => {
    const newMember: TeamMember = {
      id: Math.random().toString(36).substring(2, 9),
      email,
      role: 'viewer',
      status: 'pending'
    };
    setTeamMembers([...teamMembers, newMember]);
    showToast(`Invitation sent to ${email}`, 'success');
  };

  const handleAddComment = (sectionId: string, text: string) => {
    const newComment: Comment = {
      id: Math.random().toString(36).substring(2, 9),
      sectionId,
      text,
      author: userProfile?.displayName || user?.displayName || user?.email || 'Founder',
      timestamp: new Date()
    };
    setComments([...comments, newComment]);
  };

  // Guard against brief mounting of private components and prevent flash of unauthenticated
  // landing page while Firebase Auth is checking credentials or completing redirect flow
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100 font-sans">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <BrainCircuit className="w-6 h-6 animate-pulse text-indigo-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">StratIQ</h2>
            <p className="text-xs text-slate-400 mt-1">Verifying session & initializing workspace...</p>
          </div>
        </div>
      </div>
    );
  }

  // If unauthenticated, display the SaaS landing page with signup / login
  if (!user) {
    return (
      <LandingPage 
        initialAuthMode={authModalMode}
        onOpenLogin={handleOpenLogin}
        onOpenSignup={handleOpenSignup}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const isTeam = (subscription?.plan === 'enterprise' || subscription?.plan === 'team') && subscription?.status === 'active';
  const currentPlan: SubscriptionTier = isTeam ? 'team' : isPro ? 'pro' : 'starter';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between">
      <div>
        <Header 
          currentTab={currentTab}
          onSelectTab={handleNavigateTab}
          onLogout={handleLogoutSuccess}
          avatarUrl={user?.photoURL || null} 
          userEmail={user?.email || null}
          displayName={userProfile?.displayName || user?.displayName || 'Founder'}
          isVerified={isEmailVerified}
        />

        {!isEmailVerified && !isAnonymous && user?.email && (
          <VerificationBanner 
            email={user.email} 
            onRefresh={refreshVerification}
            isOnline={isOnline} 
          />
        )}
        
        {/* Collaboration Team Button */}
        <div className="fixed bottom-6 right-6 z-40">
          <button 
            onClick={() => setShowTeamModal(true)}
            className="bg-slate-900 hover:bg-slate-800 text-indigo-400 p-3.5 rounded-full shadow-2xl border border-slate-700 hover:border-indigo-500 transition-all flex items-center gap-2 group"
            title="Manage Team & Co-Founders"
          >
            <Users size={18} />
            <span className="text-xs font-bold text-white hidden group-hover:inline pr-1">Team</span>
          </button>
        </div>

        <TeamModal 
          isOpen={showTeamModal} 
          onClose={() => setShowTeamModal(false)}
          members={teamMembers}
          onInvite={handleInviteMember}
        />

        <main className="container mx-auto px-4 py-8 max-w-7xl">
          {/* 1. COMMAND CENTER (DASHBOARD) */}
          {currentTab === 'dashboard' && (
            <DashboardOverview 
              stats={overviewStats}
              recentStrategies={savedStrategies}
              subscription={subscription}
              usage={usage}
              onStartNewAnalysis={() => handleNavigateTab('new_analysis')}
              onOpenAdvisor={() => handleNavigateTab('advisor')}
              onOpenStrategy={handleOpenStrategy}
              onViewAllStrategies={() => handleNavigateTab('saved_strategies')}
              onUpgradePro={() => handleNavigateTab('pricing')}
              onOpenBuildBusiness={() => handleNavigateTab('build_business')}
              onNavigateTab={(tab) => handleNavigateTab(tab as AppNavTab)}
              businessMemory={businessMemory}
              onSaveBusinessMemory={handleUpdateBusinessMemory}
              userId={user?.uid || 'anonymous'}
              userName={userProfile?.displayName || user?.displayName || 'Founder'}
            />
          )}

          {/* 1.5. BUILD MY BUSINESS (10-STAGE EXECUTION ENGINE) */}
          {currentTab === 'build_business' && (
            <BuildMyBusiness 
              strategy={
                (analysisResult as StrategyResponse) ||
                (activeStrategy?.result as StrategyResponse) ||
                (savedStrategies[0]?.result as StrategyResponse) ||
                null
              }
              wizardData={currentWizardData || activeStrategy?.inputs || null}
              onNavigateTab={handleNavigateTab}
            />
          )}

          {/* 2. NEW ANALYSIS (WIZARD & REPORT) */}
          {currentTab === 'new_analysis' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-indigo-400" />
                    <span>AI Business Strategy Generator</span>
                  </h2>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Step-by-step venture analysis, market validation, and financial modeling.
                  </p>
                </div>

                {analysisResult && (
                  <button
                    onClick={() => setAnalysisResult(null)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Run Another Strategy</span>
                  </button>
                )}
              </div>

              {/* Wizard Form */}
              {!analysisResult && (
                <AnalysisWizard 
                  onGenerate={handleWizardGenerate}
                  isLoading={isLoading}
                  isVerified={isEmailVerified || isAnonymous}
                  initialData={wizardPrefill || undefined}
                  subscription={subscription}
                  usage={usage}
                  onUpgradePro={() => handleOpenUpgradeModal('deep_dive')}
                />
              )}

              {error && (
                <div className="bg-rose-950/50 border border-rose-700/60 text-rose-300 px-4 py-3 rounded-xl text-sm" role="alert">
                  <strong className="font-bold">Error: </strong>
                  <span>{error}</span>
                </div>
              )}

              {/* History Bar */}
              {conceptHistory.length > 0 && !analysisResult && (
                <ConceptHistory 
                  history={conceptHistory}
                  activeId={activeConceptId}
                  onSelectConcept={handleSelectConcept}
                  onClearHistory={handleClearHistory}
                />
              )}

              {/* Strategic Results Panel */}
              {analysisResult && (
                <ResultsPanel 
                  analysisResult={analysisResult}
                  logoImageUrl={logoImageUrl}
                  isLoading={isLoading}
                  isLogoLoading={isLogoLoading}
                  analysisMode={analysisMode}
                  comments={comments}
                  onAddComment={handleAddComment}
                  isCollaborative={currentPlan === 'enterprise'}
                  wizardData={currentWizardData}
                  subscription={subscription}
                  onUpgradePro={() => handleOpenUpgradeModal('financial_projections')}
                  onLaunchBuildBusiness={() => handleNavigateTab('build_business')}
                />
              )}
            </div>
          )}

          {/* 3. SAVED STRATEGIES */}
          {currentTab === 'saved_strategies' && (
            <SavedStrategiesView 
              strategies={savedStrategies}
              onOpenStrategy={handleOpenStrategy}
              onRenameStrategy={handleRenameStrategy}
              onUpdateStatus={handleUpdateStatus}
              onDeleteStrategy={handleDeleteStrategy}
              onDuplicateStrategy={handleDuplicateStrategy}
              onCreateNew={() => setCurrentTab('new_analysis')}
              onExportPdf={handleExportStrategyPdf}
              onUpgradePro={() => handleOpenUpgradeModal('strategy_comparison')}
            />
          )}

          {/* 4. IDEA VAULT */}
          {currentTab === 'ideas_vault' && (
            <BusinessIdeasVault 
              ideas={savedIdeas}
              onSaveIdea={handleSaveIdea}
              onDeleteIdea={handleDeleteIdea}
              onAnalyzeIdea={handleAnalyzeIdea}
              subscription={subscription}
              onOpenUpgradeModal={(key) => handleOpenUpgradeModal(key || 'csv_export')}
            />
          )}

          {/* 5. AI ADVISOR CHAT */}
          {currentTab === 'advisor' && (
            <div className="max-w-4xl mx-auto animate-fadeIn">
              <BusinessAdvisorChat 
                currentStrategy={activeStrategy || savedStrategies[0] || null}
                activeAnalysisResult={analysisResult}
                businessName={activeStrategy?.businessName || 'My Venture'}
                businessIdea={activeStrategy?.inputs?.businessIdea || activeStrategy?.inputs?.userInput || userInput}
                industry={activeStrategy?.industry || 'Technology & Services'}
                subscription={subscription}
                usage={usage}
                onUpgradePro={() => handleOpenUpgradeModal('ai_advisor')}
              />
            </div>
          )}

          {/* 6. SUBSCRIPTION PRICING */}
          {currentTab === 'pricing' && (
            <div className="animate-fadeIn">
              <PricingPage 
                onSelectPlan={(tier) => {
                  if (tier === 'enterprise' || tier === 'team') handleGetTeamScale();
                  else handleGetProSubscription();
                }} 
                subscription={subscription}
                isProcessing={isProcessingPro}
                onGetPro={handleGetProSubscription}
                onGetTeamScale={handleGetTeamScale}
                onOpenLogin={handleOpenLogin}
              />
            </div>
          )}

          {/* 7. PROFILE SETTINGS */}
          {currentTab === 'settings' && (
            <ProfileSettings 
              user={user} 
              profile={userProfile}
              subscription={subscription}
              businessMemory={businessMemory}
              savedStrategies={savedStrategies}
              savedIdeas={savedIdeas}
              onBack={() => handleNavigateTab('dashboard')} 
              onProfileUpdate={refreshProfile}
              onAccountDeleted={() => {
                handleNavigateTab('dashboard');
                showToast('Account deleted successfully.', 'info');
              }}
              onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
            />
          )}

          {/* 8. HELP & SUPPORT */}
          {currentTab === 'support' && (
            <SupportPage 
              onBack={() => setCurrentTab('dashboard')}
              onOpenLogin={handleOpenLogin}
            />
          )}

          {/* 9. MVP BUILDER */}
          {currentTab === 'mvp' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="mvp_builder"
                  onUpgradePro={() => handleOpenUpgradeModal('mvp_builder')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <MvpBuilderView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 10. PRD GENERATOR */}
          {currentTab === 'prd' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="prd_generator"
                  onUpgradePro={() => handleOpenUpgradeModal('prd_generator')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <PrdGeneratorView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 11. CUSTOMER DISCOVERY */}
          {currentTab === 'discovery' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="customer_discovery"
                  onUpgradePro={() => handleOpenUpgradeModal('customer_discovery')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <CustomerDiscoveryView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 12. CUSTOMER PERSONA (ICP) */}
          {currentTab === 'persona' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="customer_persona"
                  onUpgradePro={() => handleOpenUpgradeModal('customer_persona')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <CustomerPersonaView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 13. OFFER BUILDER */}
          {currentTab === 'offer' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="offer_builder"
                  onUpgradePro={() => handleOpenUpgradeModal('offer_builder')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <OfferBuilderView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 14. BRAND BUILDER */}
          {currentTab === 'brand' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="brand_builder"
                  onUpgradePro={() => handleOpenUpgradeModal('brand_builder')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <BrandBuilderView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 15. WEBSITE PLANNER */}
          {currentTab === 'website' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="website_planner"
                  onUpgradePro={() => handleOpenUpgradeModal('website_planner')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <WebsitePlannerView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 16. MARKETING ENGINE */}
          {currentTab === 'marketing' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="marketing_builder"
                  onUpgradePro={() => handleOpenUpgradeModal('marketing_builder')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <MarketingBuilderView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 17. SALES CRM & SCRIPTS */}
          {currentTab === 'sales' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="sales_builder"
                  onUpgradePro={() => handleOpenUpgradeModal('sales_builder')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <SalesBuilderView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 18. LEGAL & BUSINESS DOCUMENTS */}
          {currentTab === 'documents' && (
            <div className="animate-fadeIn">
              {!isPro ? (
                <ProFeatureGate 
                  featureKey="business_documents"
                  onUpgradePro={() => handleOpenUpgradeModal('business_documents')}
                  onBackToDashboard={() => handleNavigateTab('dashboard')}
                />
              ) : (
                <BusinessDocumentsView 
                  userId={user?.uid || 'anonymous'}
                  businessMemory={businessMemory}
                  onMemoryUpdated={handleUpdateBusinessMemory}
                  onNavigate={(t) => handleNavigateTab(t as AppNavTab)}
                />
              )}
            </div>
          )}

          {/* 18.5. INVESTOR PITCH DECK GENERATOR */}
          {currentTab === 'pitch_deck' && (
            <PitchDeckGeneratorView
              activeStrategy={activeStrategy}
              analysisResult={analysisResult}
              savedStrategies={savedStrategies}
              businessMemory={businessMemory}
              teamMembers={teamMembers}
              founderName={userProfile?.displayName || user?.displayName || 'Founder'}
              onStartNewAnalysis={() => handleNavigateTab('new_analysis')}
            />
          )}

          {/* 19. ADMIN DASHBOARD */}
          {currentTab === 'admin' && (
            <div className="animate-fadeIn">
              <AdminDashboardView 
                onBackToDashboard={() => handleNavigateTab('dashboard')} 
              />
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-md py-8 text-xs text-slate-400 mt-16 transition-colors">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800/60">
            {/* Left: Brand Identity */}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="font-bold text-white text-sm tracking-tight">
                  Strat<span className="text-indigo-400">IQ</span>
                </span>
                <p className="text-[11px] text-slate-400">AI Business Strategy &amp; Execution</p>
              </div>
            </div>

            {/* Middle: Support & Feedback Links */}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('StratIQ Support — Account Help')}`}
                className="text-slate-300 hover:text-white font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                aria-label={`Email support at ${SUPPORT_EMAIL}`}
                title={`Send email to ${SUPPORT_EMAIL}`}
              >
                <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="underline decoration-slate-700 hover:decoration-indigo-400 underline-offset-4">{SUPPORT_EMAIL}</span>
              </a>

              <button
                type="button"
                onClick={() => handleNavigateTab('support')}
                className="text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LifeBuoy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Help &amp; Support</span>
              </button>

              <button
                type="button"
                id="footer-report-problem-btn"
                onClick={() => {
                  setFeedbackInitialMode('problem');
                  setIsFeedbackOpen(true);
                }}
                className="text-slate-300 hover:text-rose-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title="Report a bug or problem"
              >
                <span>Report a Problem</span>
              </button>

              <button
                type="button"
                id="footer-send-feedback-btn"
                onClick={() => {
                  setFeedbackInitialMode('feedback');
                  setIsFeedbackOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-white border border-indigo-500/30 transition-colors font-medium cursor-pointer whitespace-nowrap"
                title="Send qualitative feedback on AI strategies"
              >
                <MessageSquareHeart className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Send Feedback</span>
              </button>
            </div>

            {/* Right: Active Workspace Tier */}
            <div className="flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap">
              <span>Plan:</span>
              <span className="font-semibold text-indigo-400 capitalize">{currentPlan}</span>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <p>© {new Date().getFullYear()} StratIQ. All rights reserved.</p>
            <p className="text-slate-400">Encrypted Cloud Workspace · Secure Checkout</p>
          </div>
        </div>
      </footer>

      {/* Qualitative Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        initialMode={feedbackInitialMode}
        strategyName={activeStrategy?.title || analysisResult?.brandIdentity?.companyNameSuggestions?.[0] || currentWizardData?.businessIdea || ''}
      />

      {/* 5-Step Startup Onboarding Modal */}
      {isOnboardingOpen && (
        <OnboardingModal
          isOpen={isOnboardingOpen}
          userId={user?.uid || ''}
          onClose={() => setIsOnboardingOpen(false)}
          onSkip={() => setIsOnboardingOpen(false)}
          onComplete={async (data) => {
            setIsOnboardingOpen(false);
            await refreshProfile();
            showToast(`Welcome to StratIQ, ${data?.businessName || 'Founder'}! Your workspace foundation is ready.`, 'success');
          }}
        />
      )}

      {/* Universal Pro Feature Upgrade Modal */}
      <UpgradeModal
        isOpen={upgradeModalState.isOpen}
        featureKey={upgradeModalState.featureKey}
        title={upgradeModalState.title}
        description={upgradeModalState.description}
        onClose={handleCloseUpgradeModal}
        onUpgrade={() => {
          handleCloseUpgradeModal();
          handleNavigateTab('pricing');
        }}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
