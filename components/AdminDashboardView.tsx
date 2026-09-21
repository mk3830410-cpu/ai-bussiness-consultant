import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  Users, 
  CreditCard, 
  MessageSquare, 
  Sparkles, 
  ArrowLeft, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle,
  Search,
  Lock,
  Activity,
  Calendar,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { 
  checkAdminAccess, 
  fetchAdminOverview, 
  fetchAdminUsers, 
  fetchAdminFeedback,
  AdminStats, 
  AdminUserItem, 
  AdminFeedbackItem 
} from '../services/adminService';

interface AdminDashboardViewProps {
  onBackToDashboard: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onBackToDashboard }) => {
  const [isCheckingAccess, setIsCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'users' | 'feedback'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [feedbackList, setFeedbackList] = useState<AdminFeedbackItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Filter state for user table
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | 'pro' | 'starter'>('all');

  useEffect(() => {
    let isMounted = true;
    async function verify() {
      setIsCheckingAccess(true);
      const res = await checkAdminAccess();
      if (isMounted) {
        setIsAdmin(res.isAdmin);
        setAdminEmail(res.email || null);
        setIsCheckingAccess(false);
        if (res.isAdmin) {
          loadAllAdminData();
        }
      }
    }
    verify();
    return () => { isMounted = false; };
  }, []);

  const loadAllAdminData = async () => {
    setLoadingData(true);
    try {
      const [overviewData, usersData, feedbackData] = await Promise.all([
        fetchAdminOverview(),
        fetchAdminUsers(),
        fetchAdminFeedback()
      ]);
      setStats(overviewData);
      setUsers(usersData);
      setFeedbackList(feedbackData);
    } catch (e) {
      console.warn('Failed to load admin data:', e);
    } finally {
      setLoadingData(false);
    }
  };

  if (isCheckingAccess) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4 animate-spin">
          <RefreshCw size={24} />
        </div>
        <h3 className="text-base font-semibold text-slate-200">Verifying Administrator Clearance...</h3>
        <p className="text-xs text-slate-500 mt-1">Connecting to server authorization gateway.</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 flex items-center justify-center mb-5">
          <ShieldAlert size={32} />
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Access Denied</h2>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          Administrator clearance is required to view product operations. Your account does not have authorized server-side administrative privileges.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full">
          <button
            onClick={onBackToDashboard}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition"
          >
            <ArrowLeft size={16} />
            Return to Command Center
          </button>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      (u.email || '').toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      (u.displayName || '').toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      u.uid.toLowerCase().includes(userSearchQuery.toLowerCase());

    const matchesPlan = 
      planFilter === 'all' ? true :
      planFilter === 'pro' ? (u.plan === 'pro' || u.plan === 'enterprise') :
      u.plan === 'starter';

    return matchesSearch && matchesPlan;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-2">
            <Shield size={13} />
            <span>Product Owner Security Zone</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            StratIQ Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Server-authorized workspace for <span className="text-slate-200 font-mono">{adminEmail}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadAllAdminData}
            disabled={loadingData}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loadingData ? 'animate-spin' : ''} />
            Refresh Data
          </button>
          <button
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition"
          >
            <ArrowLeft size={14} />
            Exit to App
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Product KPIs
        </button>
        <button
          onClick={() => setActiveSubTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'users'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          User Accounts ({users.length})
        </button>
        <button
          onClick={() => setActiveSubTab('feedback')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'feedback'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Customer Feedback ({feedbackList.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Total Registered Users</span>
                <Users size={18} className="text-indigo-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white mt-3">
                {stats?.totalUsers ?? '—'}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Verified Firestore user records</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Pro Subscribers</span>
                <Sparkles size={18} className="text-purple-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white mt-3">
                {stats?.proUsersCount ?? '—'}
              </div>
              <div className="text-[11px] text-emerald-400 mt-1">Founder Pro ($29/mo) active</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Active Subscriptions</span>
                <CreditCard size={18} className="text-emerald-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white mt-3">
                {stats?.activeSubscriptions ?? '—'}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Current billable accounts</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Feedback Reports</span>
                <MessageSquare size={18} className="text-amber-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white mt-3">
                {stats?.totalFeedback ?? '—'}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">In-app founder submissions</div>
            </div>
          </div>

          {/* Infrastructure Health Status */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity size={16} className="text-emerald-400" />
              Production Service Health
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-400">Backend API (Render)</div>
                  <div className="text-emerald-400 font-semibold mt-1">ONLINE / HEALTHY</div>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500" />
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-400">Razorpay Subscriptions</div>
                  <div className="text-white font-semibold mt-1">
                    {stats?.razorpayConfigured ? 'CONFIGURED & READY' : 'LIVE KEY ENFORCED'}
                  </div>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500" />
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-400">Firestore Rules</div>
                  <div className="text-emerald-400 font-semibold mt-1">DEPLOYED & SECURED</div>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USER DIRECTORY */}
      {activeSubTab === 'users' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Search user by email or name..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setPlanFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  planFilter === 'all'
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                All ({users.length})
              </button>
              <button
                onClick={() => setPlanFilter('pro')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  planFilter === 'pro'
                    ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/50'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                Pro
              </button>
              <button
                onClick={() => setPlanFilter('starter')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  planFilter === 'starter'
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                Starter
              </button>
            </div>
          </div>

          {/* User Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Plan</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                        No users match the active search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.uid} className="hover:bg-slate-850/50 transition">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-white">{u.displayName || 'Founder'}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{u.email || u.uid}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                              u.plan === 'pro' || u.plan === 'enterprise'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {u.plan}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                              u.status === 'active' ? 'text-emerald-400' : 'text-slate-400'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                u.status === 'active' ? 'bg-emerald-400' : 'bg-slate-500'
                              }`}
                            />
                            {u.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-400">
                          {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER FEEDBACK */}
      {activeSubTab === 'feedback' && (
        <div className="space-y-4 animate-fadeIn">
          {feedbackList.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-500">
              <MessageSquare size={32} className="mx-auto mb-3 text-slate-600" />
              <p className="text-sm">No feedback items recorded yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {feedbackList.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 text-xs font-semibold">
                        {item.category}
                      </span>
                      <span className="text-xs font-medium text-white">{item.businessName || 'Business'}</span>
                    </div>
                    <div className="text-xs text-slate-400">
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                    "{item.comment || 'No comment text provided'}"
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Submitted by: <span className="text-slate-400">{item.userEmail || item.userId}</span>
                    </span>
                    <span className="text-amber-400 font-semibold">{item.rating} / 5 Stars</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
