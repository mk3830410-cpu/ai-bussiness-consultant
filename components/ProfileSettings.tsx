import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  User as UserIcon, 
  Lock, 
  Trash2, 
  Mail, 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  Globe, 
  Bell, 
  Sliders, 
  Calendar, 
  ExternalLink, 
  ShieldCheck, 
  ShieldAlert, 
  Save,
  CreditCard,
  Download,
  HelpCircle,
  LogOut,
  RefreshCw,
  Zap,
  Info
} from 'lucide-react';
import { 
  UserProfileData, 
  FirebaseUser, 
  updateProfileDetails, 
  updateUserPassword, 
  deleteUserAccount, 
  sendVerificationEmail 
} from '../services/authService';
import { 
  fetchUserSettings, 
  saveUserSettings, 
  UserPreferences, 
  DEFAULT_PREFERENCES 
} from '../services/firestoreService';
import { UserSubscription, BusinessMemory, SavedStrategy, BusinessIdeaItem } from '../types';
import { cancelSubscription } from '../services/subscriptionService';
import { exportUserDataAsJson } from '../services/dataExportService';
import { SUPPORT_EMAIL, createSupportMailto } from '../supportConfig';
import { trackProductEvent } from '../services/analytics';

interface ProfileSettingsProps {
  user: FirebaseUser | null;
  profile: UserProfileData | null;
  subscription?: UserSubscription | null;
  businessMemory?: BusinessMemory | null;
  savedStrategies?: SavedStrategy[];
  savedIdeas?: BusinessIdeaItem[];
  onBack: () => void;
  onProfileUpdate: () => void;
  onAccountDeleted?: () => void;
  onNavigate?: (tab: string) => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ 
  user, 
  profile, 
  subscription,
  businessMemory,
  savedStrategies = [],
  savedIdeas = [],
  onBack, 
  onProfileUpdate, 
  onAccountDeleted,
  onNavigate 
}) => {
  const [activeTab, setActiveTab] = useState<
    'profile' | 'account' | 'security' | 'subscription' | 'preferences' | 'data'
  >('profile');
  
  // Profile state
  const [name, setName] = useState(user?.displayName || profile?.displayName || '');
  const [role, setRole] = useState(profile?.role || 'Founder & CEO');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || profile?.photoURL || '');
  const [savingProfile, setSavingProfile] = useState(false);
  
  // Security state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Preferences state
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [savingPreferences, setSavingPreferences] = useState(false);

  // Email verification state
  const [resendingVerification, setResendingVerification] = useState(false);

  // Subscription cancel state
  const [cancellingSub, setCancellingSub] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmEmailInput, setConfirmEmailInput] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Feedback notifications
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Provider detection
  const providerId = user?.providerData?.[0]?.providerId || (user?.isAnonymous ? 'anonymous' : 'password');
  const isPasswordProvider = providerId === 'password';

  useEffect(() => {
    async function loadSettings() {
      if (!user?.uid) return;
      try {
        const data = await fetchUserSettings(user.uid);
        setPreferences(data);
      } catch (e) {
        console.warn('Error loading settings:', e);
      }
    }
    loadSettings();
  }, [user?.uid]);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback(prev => prev?.text === text ? null : prev);
    }, 5000);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await updateProfileDetails(user, {
        displayName: name.trim(),
        photoURL: photoURL.trim() || undefined,
      });
      showFeedback('success', 'Profile updated successfully in your Firebase workspace!');
      onProfileUpdate();
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (newPassword.length < 6) {
      showFeedback('error', 'New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showFeedback('error', 'New passwords do not match.');
      return;
    }

    setUpdatingPassword(true);
    try {
      await updateUserPassword(user, newPassword);
      showFeedback('success', 'Password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to update password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handlePreferencesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    setSavingPreferences(true);
    try {
      await saveUserSettings(user.uid, preferences);
      showFeedback('success', 'Workspace preferences saved to Firestore!');
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to save preferences.');
    } finally {
      setSavingPreferences(false);
    }
  };

  const handleResendEmail = async () => {
    setResendingVerification(true);
    try {
      await sendVerificationEmail();
      showFeedback('success', 'Verification email sent! Please check your inbox.');
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to send verification email.');
    } finally {
      setResendingVerification(false);
    }
  };

  const handleCancelSubscription = async () => {
    setCancellingSub(true);
    try {
      const res = await cancelSubscription();
      if (res.success) {
        showFeedback('success', res.message || 'Subscription cancelled successfully.');
        trackProductEvent('subscription_cancelled', {
          plan: subscription?.plan,
        });
        onProfileUpdate();
      } else {
        showFeedback('error', res.message || 'Could not cancel subscription.');
      }
    } catch (err: any) {
      showFeedback('error', err.message || 'Cancellation request failed.');
    } finally {
      setCancellingSub(false);
      setShowCancelModal(false);
    }
  };

  const handleExportData = () => {
    exportUserDataAsJson(profile, businessMemory || null, savedStrategies, savedIdeas);
    showFeedback('success', 'Your business data export has started.');
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    if (confirmEmailInput.trim() !== (user.email || '') && !user.isAnonymous) {
      showFeedback('error', 'Please type your exact email to confirm deletion.');
      return;
    }

    setDeletingAccount(true);
    try {
      await deleteUserAccount(user);
      if (onAccountDeleted) {
        onAccountDeleted();
      } else {
        window.location.reload();
      }
    } catch (err: any) {
      showFeedback('error', err.message || 'Failed to delete account.');
      setDeletingAccount(false);
      setShowDeleteModal(false);
    }
  };

  const getProviderLabel = () => {
    switch (providerId) {
      case 'google.com': return 'Google Sign-In';
      case 'github.com': return 'GitHub OAuth';
      case 'microsoft.com': return 'Microsoft OAuth';
      case 'apple.com': return 'Apple Sign-In';
      case 'anonymous': return 'Guest Explorer (Anonymous)';
      default: return 'Email & Password';
    }
  };

  const creationTime = user?.metadata?.creationTime;
  const formattedJoinDate = creationTime 
    ? new Date(creationTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recent';

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn text-center py-16">
        <p className="text-slate-400">Please sign in to view account settings.</p>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
        >
          <ArrowLeft size={16} /> Return to Dashboard
        </button>
      </div>
    );
  }

  const activePlanName = (subscription?.plan === 'enterprise' || subscription?.plan === 'team')
    ? 'Team Scale ($99/mo)' 
    : subscription?.plan === 'pro' 
    ? 'Founder Pro ($29/mo)' 
    : 'Starter (Free)';

  const subStatus = subscription?.status || (profile?.subscriptionPlan === 'pro' ? 'active' : 'starter');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition mb-3"
          >
            <ArrowLeft size={14} /> Back to Command Center
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Account & Workspace Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your personal profile, security credentials, subscriptions, and AI preferences.
          </p>
        </div>

        {/* Plan status badge */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Plan:</span>
            <span className={`text-xs font-bold uppercase ${
              subStatus === 'active' ? 'text-indigo-400' : 'text-slate-300'
            }`}>
              {activePlanName}
            </span>
          </div>
        </div>
      </div>

      {/* Global Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-xs animate-fadeIn ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 pb-3">
        {[
          { id: 'profile', label: 'Profile', icon: UserIcon },
          { id: 'account', label: 'Account & Identity', icon: Shield },
          { id: 'security', label: 'Security & Auth', icon: Lock },
          { id: 'subscription', label: 'Subscription & Billing', icon: CreditCard },
          { id: 'preferences', label: 'AI & Notifications', icon: Sliders },
          { id: 'data', label: 'Data, Privacy & Danger', icon: Trash2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-6 animate-fadeIn max-w-2xl">
          <form onSubmit={handleProfileSubmit} className="space-y-5 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <UserIcon size={18} className="text-indigo-400" />
              Public Profile
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Primary Work Email
              </label>
              <input
                type="email"
                disabled
                value={user.email || 'Anonymous Guest'}
                className="w-full bg-slate-950/60 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-400 cursor-not-allowed"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Your email is managed by your Firebase Auth provider and cannot be changed here directly.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Profile Photo URL (Optional)
              </label>
              <input
                type="url"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Role in Startup
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Founder, CEO, CTO"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              <Save size={14} />
              <span>{savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: ACCOUNT & IDENTITY */}
      {activeTab === 'account' && (
        <div className="space-y-6 animate-fadeIn max-w-2xl">
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Shield size={18} className="text-indigo-400" />
              Account Identity
            </h2>

            <div className="divide-y divide-slate-800/80 text-xs">
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-400">Firebase User ID (UID)</span>
                <span className="font-mono text-slate-300 text-[11px]">{user.uid}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-400">Sign-in Provider</span>
                <span className="font-semibold text-white">{getProviderLabel()}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-400">Account Created</span>
                <span className="text-slate-300">{formattedJoinDate}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-400">Email Verification</span>
                <span className={`inline-flex items-center gap-1.5 font-semibold ${
                  user.emailVerified ? 'text-emerald-400' : 'text-amber-400'
                }`}>
                  {user.emailVerified ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                  {user.emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </div>
            </div>

            {!user.emailVerified && user.email && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResendEmail}
                  disabled={resendingVerification}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  <Mail size={13} />
                  <span>{resendingVerification ? 'Sending link...' : 'Resend Verification Email'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY & AUTH */}
      {activeTab === 'security' && (
        <div className="space-y-6 animate-fadeIn max-w-2xl">
          {isPasswordProvider ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-5 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Lock size={18} className="text-indigo-400" />
                Change Password
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={updatingPassword}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
              >
                <Save size={14} />
                <span>{updatingPassword ? 'Updating...' : 'Update Password'}</span>
              </button>
            </form>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-3 text-xs">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold">
                <ShieldCheck size={18} />
                <span>Managed by {getProviderLabel()}</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Your account signs in via OAuth with {getProviderLabel()}. Password updates are managed securely directly through your provider account.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SUBSCRIPTION & BILLING */}
      {activeTab === 'subscription' && (
        <div className="space-y-6 animate-fadeIn max-w-2xl">
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard size={18} className="text-indigo-400" />
                Subscription Details
              </h2>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                subStatus === 'active'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}>
                {subStatus}
              </span>
            </div>

            <div className="divide-y divide-slate-800/80 text-xs">
              <div className="py-3 flex justify-between">
                <span className="text-slate-400">Current Plan</span>
                <span className="font-bold text-white">{activePlanName}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-400">Billing Cycle</span>
                <span className="text-slate-300">Monthly</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-400">Payment Processor</span>
                <span className="text-slate-300">Razorpay Subscriptions (Secure)</span>
              </div>
              {subscription?.razorpaySubscriptionId && (
                <div className="py-3 flex justify-between">
                  <span className="text-slate-400">Subscription Ref</span>
                  <span className="font-mono text-slate-400 text-[11px]">
                    {subscription.razorpaySubscriptionId}
                  </span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              {subStatus !== 'active' ? (
                <button
                  type="button"
                  onClick={() => onNavigate ? onNavigate('pricing') : null}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/20"
                >
                  <Zap size={14} />
                  <span>Upgrade to Founder Pro ($29/mo)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-950/40 border border-rose-800/50 hover:bg-rose-900/50 text-rose-300 text-xs font-semibold transition"
                >
                  <span>Cancel Subscription</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AI & NOTIFICATIONS */}
      {activeTab === 'preferences' && (
        <div className="space-y-6 animate-fadeIn max-w-2xl">
          <form onSubmit={handlePreferencesSubmit} className="space-y-5 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders size={18} className="text-indigo-400" />
              AI Tone & Notifications
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                AI Co-Founder Tone
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Direct & Analytical', 'Realistic & Prudent', 'Inspiring & Visionary', 'Concise & Strategic'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPreferences({ ...preferences, aiTone: t })}
                    className={`p-2.5 rounded-xl border text-xs text-center transition ${
                      (preferences as any).aiTone === t
                        ? 'bg-indigo-600/20 border-indigo-500 text-white font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 space-y-3 text-xs">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferences.emailNotifications}
                  onChange={(e) => setPreferences({ ...preferences, emailNotifications: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-slate-300">Receive strategy updates and execution milestone alerts</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferences.autoSave}
                  onChange={(e) => setPreferences({ ...preferences, autoSave: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-slate-300">Auto-save real-time strategy edits to Firestore</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingPreferences}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
            >
              <Save size={14} />
              <span>{savingPreferences ? 'Saving...' : 'Save AI Preferences'}</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 6: DATA & PRIVACY & DANGER */}
      {activeTab === 'data' && (
        <div className="space-y-6 animate-fadeIn max-w-2xl">
          {/* Isolation & Data Privacy Notice */}
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400" />
              Private Workspace Isolation
            </h3>
            <p className="text-slate-300 leading-relaxed">
              Your business data is stored exclusively under your authenticated Firebase UID. Your strategies, customer personas, financial forecasts, and documents are strictly isolated from all other users. StratIQ never sells your data or uses your confidential startup plans for third-party public models.
            </p>
          </div>

          {/* Export Data */}
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Download size={16} className="text-indigo-400" />
              Export My Data
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download your complete business records, saved strategies, execution plans, and customer discovery insights as a clean, structured JSON file.
            </p>
            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition"
            >
              <Download size={14} />
              <span>Download Workspace Export (JSON)</span>
            </button>
          </div>

          {/* Danger Zone */}
          <div className="bg-rose-950/20 border border-rose-900/40 p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <Trash2 size={18} />
              <span>Danger Zone: Permanent Account Deletion</span>
            </div>
            <p className="text-xs text-rose-300/80 leading-relaxed">
              Permanently delete your StratIQ account, saved strategies, execution models, and all Firestore data. This action is immediate and cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-lg shadow-rose-600/20"
            >
              <Trash2 size={14} />
              <span>Delete My Account & Data</span>
            </button>
          </div>
        </div>
      )}

      {/* Cancel Subscription Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 text-white">
            <h3 className="text-base font-bold text-white">Cancel Subscription?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              You will continue to have full access to Founder Pro until the end of your current billing period. After that, your workspace will return to the Starter tier.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold"
              >
                Keep Subscription
              </button>
              <button
                type="button"
                onClick={handleCancelSubscription}
                disabled={cancellingSub}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold disabled:opacity-50"
              >
                {cancellingSub ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-900/50 rounded-2xl p-6 max-w-md w-full space-y-4 text-white">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-base">
              <AlertCircle size={20} />
              <span>Confirm Account Deletion</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              To confirm, please type your email <strong className="text-white font-mono">{user.email || 'guest'}</strong> below:
            </p>
            <input
              type="text"
              value={confirmEmailInput}
              onChange={(e) => setConfirmEmailInput(e.target.value)}
              placeholder="Type your email address"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deletingAccount || (confirmEmailInput.trim() !== (user.email || '') && !user.isAnonymous)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold disabled:opacity-50"
              >
                {deletingAccount ? 'Deleting Account...' : 'Permanently Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSettings;
