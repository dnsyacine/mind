import React, { useState, useEffect } from 'react';
import { dbService } from '../lib/db';
import type { MockPlatform } from '../lib/mockData';
import { Search, Globe, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export const Platforms: React.FC = () => {
  const [platforms, setPlatforms] = useState<MockPlatform[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  // 1. LOCAL AUTH COMPONENT STATE:
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPlatforms = async () => {
      try {
        // Ensure modes check out and grab platform resources
        await dbService.checkMode();
        const data = await dbService.getPlatforms();
        if (isMounted) {
          setPlatforms(data);
        }
      } catch (err: any) {
        console.error(err);
        if (isMounted) {
          setError('Failed to retrieve curated platforms feed.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // 2. SELF-CONTAINED SESSION CHECK (The Ultimate Fix):
    const verifyAndFetch = async () => {
      try {
        setLoading(true);
        // Force local client recovery of the session from storage
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session && isMounted) {
          setIsAuthReady(true);
          // CRITICAL: ONLY trigger the data fetch function if the session is 100% verified and present
          await fetchPlatforms(); 
        } else {
          if (isMounted) {
            setLoading(false);
            setError('Unauthorized. Please log in.');
          }
        }
      } catch (error) {
        console.error("Local component auth verification failed:", error);
        if (isMounted) {
          setLoading(false);
          setError('Auth check failed.');
        }
      }
    };

    verifyAndFetch();

    return () => {
      isMounted = false;
    };
  }, []); // Run once on mount, but handle the async state internally safely

  // Filtering platforms based on title or description match
  const filteredPlatforms = platforms.filter(
    p =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-5xl mx-auto w-full">
      {/* Title Header */}
      <div className="flex flex-col gap-1.5 border-b border-dark-border/40 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
            Useful Platforms <span className="text-brand">/</span> المواقع المفيدة
          </h1>
          <p className="text-xs text-white/50 leading-relaxed mt-1">
            Access curated external portals, scientific directories, and philosophical libraries designed to elevate intelligence.
          </p>
        </div>
      </div>

      {/* Search Filter Bar */}
      <div className="relative max-w-md w-full">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
          <Search size={16} />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search platforms by name or content..."
          className="w-full bg-dark-pure/60 border border-dark-border focus:border-brand rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none transition-all"
        />
      </div>

      {/* Loading States */}
      {loading || !isAuthReady ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand"></div>
        </div>
      ) : error ? (
        <div className="text-center p-8 rounded-xl border border-red-500/20 bg-red-500/5 max-w-md mx-auto">
          <p className="text-xs text-red-400 font-semibold">{error}</p>
        </div>
      ) : filteredPlatforms.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dark-border bg-dark-card/20 max-w-md mx-auto">
          <Globe size={32} className="text-white/20 mx-auto mb-2" />
          <p className="text-xs text-white/40">No curated platforms found matching your search.</p>
        </div>
      ) : (
        /* Responsive Platforms Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlatforms.map((platform) => (
            <div
              key={platform.id}
              className="group rounded-xl border border-dark-border bg-dark-card/40 hover:border-brand/35 hover:bg-dark-card/80 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-lg hover:shadow-[0_0_30px_rgba(255,107,0,0.03)]"
            >
              {/* Cover Image */}
              <div className="relative h-44 w-full overflow-hidden bg-dark-pure">
                <img
                  src={platform.cover_url || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80'}
                  alt={platform.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-transparent to-transparent pointer-events-none" />
                <span className="absolute top-3 right-3 p-1.5 rounded-lg bg-dark-pure/80 border border-white/5 text-white/50 text-[10px] uppercase font-mono">
                  Curated Portal
                </span>
              </div>

              {/* Info Details */}
              <div className="p-5 flex-1 flex flex-col gap-3 justify-between">
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-brand transition-colors line-clamp-1">
                    {platform.title}
                  </h3>
                  <p className="text-[11px] text-white/50 leading-relaxed line-clamp-4">
                    {platform.description}
                  </p>
                </div>

                {/* Visit action button */}
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold glow-orange-sm transition-all focus:outline-none"
                >
                  <span>Visit Platform / زيارة الموقع</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

