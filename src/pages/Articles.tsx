import React, { useState, useEffect } from 'react';
import { dbService } from '../lib/db';
import type { MockArticle } from '../lib/mockData';
import { supabase } from '../lib/supabaseClient';
import { 
  BookOpen, Clock, Filter, Calendar, X,
  Bookmark, Share2, Heart
} from 'lucide-react';

export const Articles: React.FC = () => {
  const [articles, setArticles] = useState<MockArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedArticle, setSelectedArticle] = useState<MockArticle | null>(null);
  
  // 1. LOCAL AUTH COMPONENT STATE:
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      try {
        const data = await dbService.getArticles();
        if (isMounted) {
          setArticles(data);
          setLoading(false);
        }
      } catch (e) {
        console.error('Error loading articles:', e);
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
          await fetchArticles(); 
        } else {
          if (isMounted) {
            setLoading(false);
          }
        }
      } catch (error) {
        console.error("Local component auth verification failed:", error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyAndFetch();

    return () => {
      isMounted = false;
    };
  }, []); // Run once on mount, but handle the async state internally safely


  const categories = ['all', 'cultural', 'social', 'religious', 'family', 'school'];

  const filteredArticles = activeCategory === 'all'
    ? articles
    : articles.filter(a => a.category === activeCategory);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
          MIND Feed
        </h1>
        <p className="text-sm text-white/50">
          Synthesized articles exploring modern culture, social constructs, self-discipline, and family structures.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-dark-border">
        <Filter size={14} className="text-white/40 shrink-0 ml-1" />
        <div className="flex gap-1.5 ml-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all focus:outline-none border shrink-0 ${
                activeCategory === cat
                  ? 'bg-brand/10 text-brand border-brand/30'
                  : 'bg-transparent text-white/50 border-transparent hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {loading || !isAuthReady ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="text-center py-20 glass-panel border border-dark-border rounded-xl">
          <BookOpen size={36} className="text-white/20 mx-auto mb-3" />
          <p className="text-sm text-white/40">No articles drafted in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((art) => (
            <article 
              key={art.id} 
              onClick={() => setSelectedArticle(art)}
              className="glass-panel rounded-xl overflow-hidden border border-dark-border flex flex-col cursor-pointer glass-panel-hover"
            >
              {/* Cover Image */}
              <div className="aspect-[1.91/1] w-full overflow-hidden bg-dark-pure/50 relative">
                <img 
                  src={art.cover_url} 
                  alt={art.title} 
                  className="w-full h-full object-cover opacity-80 transition-transform duration-500 hover:scale-105"
                  onError={(e) => {
                    // Fallback visual
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <span className="absolute top-3 left-3 bg-dark-pure/80 backdrop-blur-md text-brand text-[10px] uppercase font-mono tracking-wider font-extrabold px-2.5 py-1 rounded border border-brand/20">
                  {art.category}
                </span>
              </div>

              {/* Meta information */}
              <div className="p-5 flex flex-col gap-3 flex-1">
                <div className="flex items-center gap-4 text-[10px] text-white/40 font-mono">
                  <div className="flex items-center gap-1">
                    <Calendar size={11} />
                    <span>{formatDate(art.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={11} />
                    <span>{art.read_time} min read</span>
                  </div>
                </div>

                <h2 className="text-lg font-bold text-white leading-snug group-hover:text-brand transition-colors line-clamp-2">
                  {art.title}
                </h2>

                <p className="text-xs text-white/50 leading-relaxed line-clamp-3">
                  {art.content}
                </p>

                <div className="mt-auto pt-3 border-t border-dark-border/40 flex items-center justify-between text-white/40">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-brand hover:text-brand-light transition-colors flex items-center gap-1 font-mono">
                    Read Article &rarr;
                  </span>
                  <div className="flex gap-2.5">
                    <Bookmark size={13} className="hover:text-brand transition-colors" />
                    <Share2 size={13} className="hover:text-brand transition-colors" />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Article Detail Overlay Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-2xl bg-dark-card border border-dark-border rounded-xl max-h-[85vh] overflow-y-auto flex flex-col shadow-2xl relative">
            
            {/* Modal Cover Image */}
            <div className="aspect-[2.2/1] w-full overflow-hidden bg-dark-pure/50 relative shrink-0">
              <img 
                src={selectedArticle.cover_url} 
                alt={selectedArticle.title} 
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />
              
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white/80 hover:text-white hover:bg-black/90 focus:outline-none border border-white/5"
              >
                <X size={16} />
              </button>

              <span className="absolute bottom-4 left-6 bg-brand/10 border border-brand/20 text-brand text-[10px] uppercase font-mono tracking-wider font-extrabold px-2.5 py-1 rounded">
                {selectedArticle.category}
              </span>
            </div>

            {/* Modal Body */}
            <div className="p-6 md:p-8 flex flex-col gap-4">
              <div className="flex items-center gap-4 text-[10px] text-white/40 font-mono">
                <div className="flex items-center gap-1">
                  <Calendar size={11} />
                  <span>{formatDate(selectedArticle.created_at)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={11} />
                  <span>{selectedArticle.read_time} min read</span>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white leading-tight font-sans">
                {selectedArticle.title}
              </h2>

              <p className="text-sm text-white/70 leading-relaxed font-sans whitespace-pre-line mt-2 border-t border-dark-border/40 pt-4">
                {selectedArticle.content}
              </p>

              <div className="flex items-center justify-between border-t border-dark-border/40 pt-4 mt-4 text-white/40">
                <button className="flex items-center gap-1.5 hover:text-brand text-xs font-semibold focus:outline-none">
                  <Heart size={14} />
                  <span>Appreciate Article</span>
                </button>
                <button className="flex items-center gap-1.5 hover:text-brand text-xs font-semibold focus:outline-none">
                  <Share2 size={14} />
                  <span>Share</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
