import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { ArrowLeft, Trash2, CheckCircle2, ShieldCheck, Film, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminContentCrud: React.FC = () => {
  // 1. LOCAL AUTH COMPONENT STATE
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  
  // Shared Active Tab State
  const [activeTab, setActiveTab] = useState<'article' | 'course' | 'method' | 'book' | 'platform'>('article');
  
  // UI Status & Feedback States
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // 1. Unified Shared Form State Inputs
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('cultural');
  const [readTime, setReadTime] = useState('5');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [body, setBody] = useState('');

  // 2. Tab-Specific Helper State inputs
  // Course videos state
  const [courseVideos, setCourseVideos] = useState<Array<{ title: string; video_url: string; duration: string }>>([
    { title: 'Introductory Overview', video_url: 'https://vjs.zencdn.net/v/oceans.mp4', duration: '5' }
  ]);
  // Method steps state
  const [methodSteps, setMethodSteps] = useState<Array<{ title: string; content: string }>>([
    { title: 'Preparation phase', content: 'Configure details here.' }
  ]);
  // Book fields state
  const [author, setAuthor] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  // Platform specific fields state
  const [url, setUrl] = useState('');
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [editingPlatformId, setEditingPlatformId] = useState<string | null>(null);

  const fetchPlatforms = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('platform_content')
        .select('*')
        .eq('content_type', 'platform')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Parse JSON bodies to bind nicely to list elements
      const parsedPlatforms = (data || []).map(p => {
        let desc = '';
        let targetUrl = '';
        try {
          if (p.body && (p.body.startsWith('{') || p.body.startsWith('['))) {
            const parsed = JSON.parse(p.body);
            desc = parsed.description || '';
            targetUrl = parsed.url || '';
          } else {
            desc = p.body || '';
          }
        } catch (e) {
          desc = p.body || '';
        }
        return {
          id: p.id,
          title: p.title,
          cover_url: p.cover_image_url,
          description: desc,
          url: targetUrl
        };
      });
      setPlatforms(parsedPlatforms);
    } catch (err) {
      console.error('Failed to fetch platforms:', err);
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  };

  // Self-contained, bulletproof session verification loop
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
            // CRITICAL: ONLY trigger fetch if user is authorized admin and activeTab is platform
            if (activeTab === 'platform') {
              await fetchPlatforms();
            }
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
  }, [activeTab]);

  // Render loading spinner while auth resolves
  if (authLoading || (hasAccess && !isAuthReady)) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Authorization Shield Check
  if (!hasAccess) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center p-8 rounded-xl border border-red-500/20 bg-red-500/5 max-w-md flex flex-col items-center gap-3 animate-fade-in">
          <X size={40} className="text-red-500 animate-pulse" />
          <h2 className="text-xl font-bold text-white uppercase tracking-wider">Access Denied</h2>
          <p className="text-xs text-white/50 leading-relaxed font-mono">
            ACCESS DENIED. Secure sector. Administrator privileges are required to access this dashboard.
          </p>
        </div>
      </div>
    );
  }

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Unified Form Submission Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (activeTab === 'platform' && editingPlatformId) {
        const { error: dbError } = await supabase
          .from('platform_content')
          .update({
            title,
            cover_image_url: coverImageUrl,
            body
          })
          .eq('id', editingPlatformId);

        if (dbError) throw dbError;
        showSuccess('Curated learning platform resource updated successfully!');
        
        // Optimistic local state update
        setPlatforms(platforms.map(p => p.id === editingPlatformId ? { 
          id: editingPlatformId, 
          title, 
          cover_url: coverImageUrl, 
          description: body, 
          url 
        } : p));
        setEditingPlatformId(null);
      } else {
        // Execute the exact insertion statement requested by the specifications
        const { error: dbError } = await supabase
          .from('platform_content')
          .insert({ 
            content_type: activeTab.toLowerCase(), 
            title, 
            category, 
            read_time: parseInt(readTime) || 0, 
            cover_image_url: coverImageUrl, 
            body 
          });

        if (dbError) throw dbError;

        showSuccess(`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} published successfully to platform content!`);

        // If a new platform resource was inserted, dynamically update active platforms list
        if (activeTab === 'platform') {
          const { data: fetchNew, error: fetchNewError } = await supabase
            .from('platform_content')
            .select('*')
            .eq('content_type', 'platform')
            .order('created_at', { ascending: false });
          if (fetchNewError) throw fetchNewError;
          if (fetchNew) {
            const parsedPlatforms = (fetchNew || []).map(p => {
              let desc = '';
              let targetUrl = '';
              try {
                if (p.body && (p.body.startsWith('{') || p.body.startsWith('['))) {
                  const parsed = JSON.parse(p.body);
                  desc = parsed.description || '';
                  targetUrl = parsed.url || '';
                } else {
                  desc = p.body || '';
                }
              } catch (e) {
                desc = p.body || '';
              }
              return {
                id: p.id,
                title: p.title,
                cover_url: p.cover_image_url,
                description: desc,
                url: targetUrl
              };
            });
            setPlatforms(parsedPlatforms);
          }
        }
      }

      // 3. Reset shared form inputs upon successful action
      setTitle('');
      setCategory('cultural');
      setReadTime('5');
      setCoverImageUrl('');
      setBody('');
      setAuthor('');
      setPdfUrl('');
      setUrl('');
      
      // Reset complex substates
      if (activeTab === 'course') {
        setCourseVideos([{ title: 'Introductory Overview', video_url: 'https://vjs.zencdn.net/v/oceans.mp4', duration: '5' }]);
      } else if (activeTab === 'method') {
        setMethodSteps([{ title: 'Preparation phase', content: 'Configure details here.' }]);
      }

    } catch (err) {
      console.error('Database insertion error:', err);
      setErrorMsg('A database error occurred. Verification parameters rejected the insertion request.');
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  };

  // Platform editing helpers
  const handleStartEditPlatform = (platform: any) => {
    setEditingPlatformId(platform.id);
    setTitle(platform.title);
    setCoverImageUrl(platform.cover_url || '');
    setBody(platform.description || '');
    setUrl(platform.url || '');
  };

  const handleCancelEditPlatform = () => {
    setEditingPlatformId(null);
    setTitle('');
    setCoverImageUrl('');
    setBody('');
    setUrl('');
  };

  const handleDeletePlatform = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this platform?')) return;
    setIsPublishing(true);
    setErrorMsg('');
    try {
      const { error } = await supabase
        .from('platform_content')
        .delete()
        .eq('id', id);
      if (error) throw error;
      showSuccess('Curated learning platform removed from directory.');
      setPlatforms(platforms.filter(p => p.id !== id));
    } catch (err) {
      console.error('Failed to delete platform:', err);
      setErrorMsg('Failed to delete platform from secure storage.');
    } finally {
      setIsPublishing(false);
      setIsLoading(false);
    }
  };

  // Course video rows managers
  const addVideoRow = () => {
    setCourseVideos([...courseVideos, { title: '', video_url: '', duration: '5' }]);
  };
  const removeVideoRow = (idx: number) => {
    setCourseVideos(courseVideos.filter((_, i) => i !== idx));
  };
  const updateVideoRow = (idx: number, field: string, val: string) => {
    setCourseVideos(courseVideos.map((v, i) => i === idx ? { ...v, [field]: val } : v));
  };

  // Method steps rows managers
  const addStepRow = () => {
    setMethodSteps([...methodSteps, { title: '', content: '' }]);
  };
  const removeStepRow = (idx: number) => {
    setMethodSteps(methodSteps.filter((_, i) => i !== idx));
  };
  const updateStepRow = (idx: number, field: string, val: string) => {
    setMethodSteps(methodSteps.map((s, i) => i === idx ? { ...s, [field]: val } : s));
  };

  // Map to unified loader state for UI backward compatibility
  const loading = isLoading || isPublishing;

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-3xl mx-auto w-full">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-dark-border pb-4">
        <Link
          to="/admin"
          className="flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors focus:outline-none"
        >
          <ArrowLeft size={16} />
          <span>Back to Admin Center</span>
        </Link>
        <span className="text-[10px] text-brand font-mono font-bold flex items-center gap-1.5 uppercase">
          <ShieldCheck size={13} />
          <span>CONTENT CURATOR MODE</span>
        </span>
      </div>

      {/* Success Notification Banner */}
      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2.5 animate-slide-up">
          <CheckCircle2 size={16} className="shrink-0 animate-bounce" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* Secure UI Error Banner */}
      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-2.5 animate-slide-up">
          <X size={16} className="shrink-0" />
          <span className="font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Navigation Tab Panel */}
      <div className="grid grid-cols-5 gap-2 bg-dark-card border border-dark-border rounded-xl p-1 shrink-0">
        {(['article', 'course', 'method', 'book', 'platform'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setErrorMsg('');
              setSuccessMsg('');
              // Reset shared input values on tab changes to avoid crossover leaks
              setTitle('');
              setCategory(tab === 'article' ? 'cultural' : tab);
              setReadTime('5');
              setCoverImageUrl('');
              setBody('');
              setAuthor('');
              setPdfUrl('');
              setUrl('');
            }}
            className={`py-2 text-[10px] sm:text-xs font-bold uppercase transition-all rounded-lg focus:outline-none capitalize ${
              activeTab === tab
                ? 'bg-brand text-white glow-orange-sm'
                : 'text-white/40 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Premium Glassmorphic Form Container */}
      <div className="glass-panel p-6 rounded-xl border border-dark-border shadow-xl">
        {activeTab === 'article' && (
          /* Article Submit Form */
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-fade-in">
            <h2 className="text-base font-bold text-white mb-2">Publish MIND Feed Article</h2>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Article Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Stoic Resilience in Modern Over-Stimulation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="cultural">Cultural</option>
                  <option value="social">Social</option>
                  <option value="religious">Religious</option>
                  <option value="family">Family</option>
                  <option value="school">School</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">Read Time (minutes)</label>
                <input 
                  type="number" 
                  required
                  min={1}
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Cover Image URL</label>
              <input 
                type="url" 
                required
                placeholder="https://images.unsplash.com/..."
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Content Body</label>
              <textarea
                required
                rows={6}
                placeholder="Write synthesized markdown or prose content..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none resize-y"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Publish Article'}
            </button>
          </form>
        )}

        {activeTab === 'course' && (
          /* Course & Video Playlist Submit Form */
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-fade-in">
            <h2 className="text-base font-bold text-white mb-2">Publish New Course Card</h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Course Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Attention Economics & Focused Willpower"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Thumbnail Image URL</label>
              <input 
                type="url" 
                required
                placeholder="https://images.unsplash.com/..."
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Short Summary</label>
              <textarea
                required
                rows={3}
                placeholder="Describe objectives of cognitive upgrade..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            {/* Video playlist input substate */}
            <div className="flex flex-col gap-3 mt-2 border-t border-dark-border/40 pt-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Film size={14} />
                  <span>Video Lessons Playlist</span>
                </h3>
                <button
                  type="button"
                  onClick={addVideoRow}
                  className="px-2 py-1 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded text-[10px] font-bold transition-all focus:outline-none"
                >
                  + Add Lesson
                </button>
              </div>

              <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1">
                {courseVideos.map((vid, idx) => (
                  <div key={idx} className="flex gap-2 items-start border border-dark-border/40 p-3 rounded bg-white/[0.01]">
                    <div className="flex flex-col gap-2 flex-1">
                      <input 
                        type="text" 
                        required
                        placeholder="Lesson Title"
                        value={vid.title}
                        onChange={(e) => updateVideoRow(idx, 'title', e.target.value)}
                        className="bg-dark-pure/60 border border-dark-border rounded p-1.5 text-[11px] text-white focus:outline-none"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input 
                           type="url" 
                          required
                          placeholder="Video URL (.mp4)"
                          value={vid.video_url}
                          onChange={(e) => updateVideoRow(idx, 'video_url', e.target.value)}
                          className="col-span-2 bg-dark-pure/60 border border-dark-border rounded p-1.5 text-[11px] text-white focus:outline-none"
                        />
                        <input 
                          type="text" 
                          required
                          placeholder="Mins (e.g. 12)"
                          value={vid.duration}
                          onChange={(e) => updateVideoRow(idx, 'duration', e.target.value)}
                          className="bg-dark-pure/60 border border-dark-border rounded p-1.5 text-[11px] text-white focus:outline-none"
                        />
                      </div>
                    </div>
                    {courseVideos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVideoRow(idx)}
                        className="text-red-400/60 hover:text-red-400 p-1 mt-1 focus:outline-none"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Publishing Course...' : 'Create Course Item'}
            </button>
          </form>
        )}

        {activeTab === 'method' && (
          /* Method & Dynamic Steps Submit Form */
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-fade-in">
            <h2 className="text-base font-bold text-white mb-2">Publish Actionable Method</h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Method Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Dopamine Fast Protocol"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Header Cover Image URL</label>
              <input 
                type="url" 
                required
                placeholder="https://images.unsplash.com/..."
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Method Overview Summary</label>
              <textarea
                required
                rows={3}
                placeholder="Describe what cognitive state this method targets..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            {/* Dynamic steps wizard input array */}
            <div className="flex flex-col gap-3 mt-2 border-t border-dark-border/40 pt-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Framework Actionable Steps
                </h3>
                <button
                  type="button"
                  onClick={addStepRow}
                  className="px-2 py-1 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded text-[10px] font-bold transition-all focus:outline-none"
                >
                  + Add Step
                </button>
              </div>

              <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1">
                {methodSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-2 items-start border border-dark-border/40 p-3 rounded bg-white/[0.01]">
                    <div className="flex flex-col gap-2 flex-1">
                      <span className="text-[10px] font-mono text-brand font-bold">STEP {idx + 1}</span>
                      <input 
                        type="text" 
                        required
                        placeholder="Step Goal (e.g. Cut Digital Channels)"
                        value={step.title}
                        onChange={(e) => updateStepRow(idx, 'title', e.target.value)}
                        className="bg-dark-pure/60 border border-dark-border rounded p-1.5 text-[11px] text-white focus:outline-none"
                      />
                      <textarea 
                        required
                        rows={2}
                        placeholder="Instructions detailing exactly what the user must execute..."
                        value={step.content}
                        onChange={(e) => updateStepRow(idx, 'content', e.target.value)}
                        className="bg-dark-pure/60 border border-dark-border rounded p-1.5 text-[11px] text-white focus:outline-none"
                      />
                    </div>
                    {methodSteps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStepRow(idx)}
                        className="text-red-400/60 hover:text-red-400 p-1 mt-6 focus:outline-none"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Publishing...' : 'Create Method'}
            </button>
          </form>
        )}

        {activeTab === 'book' && (
          /* E-Book Submit Form */
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-fade-in">
            <h2 className="text-base font-bold text-white mb-2">Archive Book in bookshelf</h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Book Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Meditations"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">Author Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Marcus Aurelius"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">PDF Storage Link (Direct Link)</label>
                <input 
                  type="url" 
                  required
                  placeholder="e.g. http://www.gutenberg.org/files/..."
                  value={pdfUrl}
                  onChange={(e) => setPdfUrl(e.target.value)}
                  className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Book Cover Image URL</label>
              <input 
                type="url" 
                required
                placeholder="https://images.unsplash.com/..."
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-white/50">Archivist Summary / Description</label>
              <textarea
                required
                rows={4}
                placeholder="Write book summary context..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none font-sans"
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="mt-2 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none disabled:opacity-50"
            >
              {loading ? 'Archiving...' : 'Archive E-Book'}
            </button>
          </form>
        )}

        {activeTab === 'platform' && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Curated Platform Submit Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-white mb-2">
                {editingPlatformId ? 'Edit Curated Platform' : 'Add Curated Platform'}
              </h2>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">Platform Title / اسم الموقع</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Stanford Encyclopedia of Philosophy"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-white/50">Target URL / رابط الموقع</label>
                  <input 
                    type="url" 
                    required
                    placeholder="https://plato.stanford.edu"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-white/50">Cover Image URL / صورة الغلاف</label>
                  <input 
                    type="url" 
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                    className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-white/50">Crisp Description / وصف مختصر</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Provide a compelling description of what this platform offers..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="bg-dark-pure/60 border border-dark-border focus:border-brand rounded-lg p-2.5 text-xs text-white placeholder-white/30 focus:outline-none resize-y"
                />
              </div>

              <div className="flex items-center gap-3 mt-2">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none disabled:opacity-50"
                >
                  {loading ? 'Processing...' : editingPlatformId ? 'Update Resource' : 'Add Platform Resource'}
                </button>
                {editingPlatformId && (
                  <button 
                    type="button" 
                    onClick={handleCancelEditPlatform}
                    className="py-2.5 px-4 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs font-semibold transition-all focus:outline-none"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {/* Platform Resource Catalog List */}
            <div className="flex flex-col gap-3 mt-6 border-t border-dark-border/40 pt-6">
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider font-mono">
                Curated Platform Resource Catalog ({platforms.length})
              </h3>
              
              <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
                {platforms.length === 0 ? (
                  <p className="text-xs text-white/40 text-center py-4">No curated platforms catalogued yet.</p>
                ) : (
                  platforms.map((plat) => (
                    <div 
                      key={plat.id}
                      className="flex items-center justify-between p-3.5 rounded-xl border border-dark-border/50 bg-white/[0.01] hover:bg-white/[0.02] gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {plat.cover_url && (
                          <img 
                            src={plat.cover_url} 
                            alt={plat.title} 
                            className="w-10 h-10 rounded-lg object-cover bg-dark-pure border border-dark-border shrink-0" 
                          />
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-white truncate">{plat.title}</span>
                          <span className="text-[10px] text-white/40 truncate mt-0.5">{plat.url}</span>
                          <p className="text-[10px] text-white/50 line-clamp-1 mt-1">{plat.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditPlatform(plat)}
                          className="px-2.5 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/5 text-white/80 hover:text-white transition-all text-[10px] font-semibold focus:outline-none"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePlatform(plat.id)}
                          className="px-2.5 py-1.5 rounded bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/10 hover:border-red-500/20 text-red-400 transition-all text-[10px] font-semibold focus:outline-none"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
