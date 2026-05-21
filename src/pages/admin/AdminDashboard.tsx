import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabaseClient';
import type { MockAccessRequest, MockProfile } from '../../lib/mockData';
import { 
  Users, Check, X, 
  Settings2, PlusCircle,
  FileText, Tv, BookOpen, Mail, ShieldAlert
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<MockAccessRequest[]>([]);
  const [profiles, setProfiles] = useState<MockProfile[]>([]);
  const [counts, setCounts] = useState({ articles: 0, courses: 0, books: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'users'>('requests');

  // 1. LOCAL AUTH STATE
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch VIP access requests from vip_requests table
      const { data: reqs, error: reqsError } = await supabase
        .from('vip_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (reqsError) throw reqsError;
      setRequests((reqs || []) as MockAccessRequest[]);

      // 2. Fetch registered profiles
      const { data: profs, error: profsError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (profsError) throw profsError;
      setProfiles((profs || []) as MockProfile[]);

      // 3. Fetch content counts from unified platform_content table
      const { data: contentItems, error: contentError } = await supabase
        .from('platform_content')
        .select('content_type');
      if (contentError) throw contentError;

      const articlesCount = (contentItems || []).filter(item => item.content_type === 'article').length;
      const coursesCount = (contentItems || []).filter(item => item.content_type === 'course').length;
      const booksCount = (contentItems || []).filter(item => item.content_type === 'book').length;

      setCounts({
        articles: articlesCount,
        courses: coursesCount,
        books: booksCount
      });
    } catch (e) {
      console.error('Error fetching admin data:', e);
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifyAndFetch = async () => {
      try {
        setAuthLoading(true);
        // Force local client recovery of the session from storage
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session && isMounted) {
          // Check role in DB to verify admin status
          const { data: profileData } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .single();

          if (profileData && profileData.role === 'admin' && isMounted) {
            setIsAuthReady(true);
            setHasAccess(true);
            setAuthLoading(false);
            // CRITICAL: Only trigger admin data fetch after successful role verification
            await loadAdminData();
          } else {
            if (isMounted) {
              setHasAccess(false);
              setAuthLoading(false);
            }
          }
        } else {
          if (isMounted) {
            setHasAccess(false);
            setAuthLoading(false);
          }
        }
      } catch (error) {
        console.error("Local component admin auth verification failed:", error);
        if (isMounted) {
          setHasAccess(false);
          setAuthLoading(false);
        }
      }
    };

    verifyAndFetch();

    return () => {
      isMounted = false;
    };
  }, [loadAdminData]);

  // Render loading spinner while auth resolves
  if (authLoading || (hasAccess && !isAuthReady)) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Enforce dynamic role-based administrator access check
  if (!hasAccess) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center p-8 rounded-xl border border-red-500/20 bg-red-500/5 max-w-md flex flex-col items-center gap-3 animate-fade-in">
          <ShieldAlert size={40} className="text-red-500 animate-pulse" />
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">Access Denied</h2>
          <p className="text-xs text-white/50 leading-relaxed font-mono">
            ACCESS DENIED. Secure sector. Administrator privileges are required to access this dashboard.
          </p>
        </div>
      </div>
    );
  }

  const handleApprove = async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('vip_requests')
        .update({ status: 'approved' })
        .eq('id', id);
      if (error) throw error;
      
      // Reload VIP access requests
      const { data: reqs, error: reqsError } = await supabase
        .from('vip_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (reqsError) throw reqsError;
      setRequests((reqs || []) as MockAccessRequest[]);
    } catch (e) {
      console.error('Approve failed:', e);
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  };

  const handleReject = async (id: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('vip_requests')
        .update({ status: 'rejected' })
        .eq('id', id);
      if (error) throw error;
      
      // Reload VIP access requests
      const { data: reqs, error: reqsError } = await supabase
        .from('vip_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (reqsError) throw reqsError;
      setRequests((reqs || []) as MockAccessRequest[]);
    } catch (e) {
      console.error('Reject failed:', e);
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  };

  const handleRoleToggle = async (profileId: string, currentRole: 'user' | 'admin') => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: nextRole })
        .eq('id', profileId);
      if (error) throw error;
      
      // Reload profiles
      const { data: profs, error: profsError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (profsError) throw profsError;
      setProfiles((profs || []) as MockProfile[]);
    } catch (e) {
      console.error('Role update failed:', e);
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const processedRequests = requests.filter(r => r.status !== 'pending');

  const loading = isLoading || isPublishing;

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
            Admin Center
          </h1>
          <p className="text-sm text-white/50">
            Control onboarding pipelines, approve pending users, and curate platform content.
          </p>
        </div>
        <Link
          to="/admin/content"
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none self-start sm:self-auto"
        >
          <PlusCircle size={15} />
          <span>Curate Platform Content</span>
        </Link>
      </div>

      {/* Stats row */}
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">Registered</span>
            <span className="text-2xl font-bold mt-1">{profiles.length}</span>
            <span className="text-[9px] text-emerald-400 font-mono mt-1 flex items-center gap-1">
              <Users size={10} /> active profiles
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">MIND Articles</span>
            <span className="text-2xl font-bold mt-1">{counts.articles}</span>
            <span className="text-[9px] text-white/30 font-mono mt-1 flex items-center gap-1">
              <FileText size={10} /> drafted items
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">Active Courses</span>
            <span className="text-2xl font-bold mt-1">{counts.courses}</span>
            <span className="text-[9px] text-white/30 font-mono mt-1 flex items-center gap-1">
              <Tv size={10} /> digital classes
            </span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">Books Archived</span>
            <span className="text-2xl font-bold mt-1">{counts.books}</span>
            <span className="text-[9px] text-white/30 font-mono mt-1 flex items-center gap-1">
              <BookOpen size={10} /> bookshelf items
            </span>
          </div>
        </div>
      )}

      {/* Main Panel tabs */}
      <div className="flex flex-col gap-5">
        <div className="flex border-b border-b-dark-border gap-2 pb-0.5">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 border-b-2 text-xs font-semibold transition-all focus:outline-none ${
              activeTab === 'requests'
                ? 'border-brand text-brand font-bold'
                : 'border-transparent text-white/40 hover:text-white'
            }`}
          >
            Access Requests ({pendingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 border-b-2 text-xs font-semibold transition-all focus:outline-none ${
              activeTab === 'users'
                ? 'border-brand text-brand font-bold'
                : 'border-transparent text-white/40 hover:text-white'
            }`}
          >
            User Roles & Access ({profiles.length})
          </button>
        </div>

        {/* Tab contents */}
        {loading ? null : activeTab === 'requests' ? (
          // Access Requests Hub
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Pending Access Pipeline
              </h2>
              <p className="text-xs text-white/40">
                Review pending user sign-ups. You can view their credentials (passwords) and activation code (OTP). Approving requests allows the user to complete onboarding.
              </p>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="p-8 text-center glass-panel rounded-xl border border-dark-border/40 text-xs text-white/40">
                No pending requests. New users register directly via the signup form.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {pendingRequests.map((req) => (
                  <div 
                    key={req.id} 
                    className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-col min-w-0 gap-1.5">
                      <span className="text-xs font-semibold text-white truncate font-sans flex items-center gap-2">
                        <Mail size={14} className="text-white/60" />
                        {req.email}
                      </span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] text-white/50 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span>Password:</span> 
                          <span className="text-white bg-white/5 border border-white/10 px-1.5 py-0.5 rounded font-mono select-all select-text cursor-text">
                            {req.password || '(not set)'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span>OTP:</span> 
                          <span className="text-brand font-bold bg-brand/10 border border-brand/20 px-1.5 py-0.5 rounded font-mono select-all select-text cursor-text">
                            {req.otp || '(not generated)'}
                          </span>
                        </div>
                      </div>
                      
                      <span className="text-[9px] text-white/30 font-mono mt-0.5">
                        Submitted: {new Date(req.created_at).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleApprove(req.id)}
                        className="px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-xs font-semibold flex items-center gap-1 focus:outline-none"
                      >
                        <Check size={14} />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="px-3 py-1.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all text-xs font-semibold flex items-center gap-1 focus:outline-none"
                      >
                        <X size={14} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Approved and Processed Requests Log */}
            {processedRequests.length > 0 && (
              <div className="flex flex-col gap-3 mt-6">
                <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider font-mono">
                  Processed Log (Approved/Rejected)
                </h3>
                <div className="flex flex-col gap-2 max-h-[250px] overflow-y-auto">
                  {processedRequests.map((req) => (
                    <div 
                      key={req.id} 
                      className="glass-panel px-4 py-3 rounded-lg border border-dark-border/40 flex items-center justify-between text-xs"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="text-white/80 truncate font-mono">{req.email}</span>
                        {req.status === 'approved' && req.otp && (
                          <span className="text-[9px] text-brand font-mono font-bold mt-0.5">
                            OTP CODE: {req.otp}
                          </span>
                        )}
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        req.status === 'approved' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          // User Directory & Role Editor
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Member Directory & Role Manager
              </h2>
              <p className="text-xs text-white/40">
                Grant administration parameters or restrict membership. Administrators hold total content curation CRUD parameters.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {profiles.map((prof) => (
                <div 
                  key={prof.id} 
                  className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center font-bold text-sm text-brand uppercase font-mono">
                      {prof.email ? prof.email[0] : 'U'}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white leading-tight">
                        {prof.email}
                      </span>
                      <span className="text-[10px] text-white/30 font-mono mt-0.5">
                        Completed: {prof.stats_courses_completed || 0} classes • Focus: {prof.focus_hours || 0} hours
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-wider font-bold uppercase ${
                      prof.role === 'admin' 
                        ? 'bg-brand/10 text-brand border border-brand/25' 
                        : 'bg-white/5 text-white/40 border border-white/5'
                    }`}>
                      {prof.role}
                    </span>
                    
                    {/* Admins cannot modify their own active role to prevent lockouts */}
                    {prof.id !== user?.id && (
                      <button
                        onClick={() => handleRoleToggle(prof.id, prof.role)}
                        className="p-2 rounded-lg border border-dark-border hover:bg-white/5 text-white/50 hover:text-white transition-colors focus:outline-none"
                        title="Toggle role user/admin"
                      >
                        <Settings2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
