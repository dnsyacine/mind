import React, { useState, useEffect } from 'react';
import { dbService } from '../lib/db';
import type { MockBook } from '../lib/mockData';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabaseClient';
import { 
  Library as LibIcon, Search, Download, BookOpen, 
  BookmarkCheck
} from 'lucide-react';

export const Library: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [books, setBooks] = useState<MockBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [readBooks, setReadBooks] = useState<string[]>([]);

  // 1. LOCAL AUTH COMPONENT STATE:
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchBooks = async () => {
      try {
        const data = await dbService.getBooks();
        if (isMounted) {
          setBooks(data);
          setLoading(false);
        }
      } catch (e) {
        console.error('Error loading books:', e);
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
          await fetchBooks(); 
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


  const handleReadBook = async (book: MockBook) => {
    // Open download link in new window
    window.open(book.pdf_url, '_blank');
    
    // Skip if already logged for this session
    if (readBooks.includes(book.id) || !profile) return;

    try {
      const updatedList = [...readBooks, book.id];
      setReadBooks(updatedList);

      // Increment books read count
      await dbService.updateProfileStats(profile.id, {
        stats_books_read: (profile.stats_books_read || 0) + 1
      });
      await refreshProfile();
    } catch (e) {
      console.error('Failed to log read book:', e);
    }
  };

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
          Digital Library
        </h1>
        <p className="text-sm text-white/50">
          A curated collection of foundational texts, letters, and manuals for mental formatting.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-white/30" size={18} />
        <input
          type="text"
          placeholder="Search by book title or author..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-dark-card border border-dark-border focus:border-brand rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none transition-colors"
        />
      </div>

      {/* Bookshelf Grid */}
      {loading || !isAuthReady ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="text-center py-20 glass-panel border border-dark-border rounded-xl">
          <LibIcon size={36} className="text-white/20 mx-auto mb-3" />
          <p className="text-sm text-white/40">No books found in the archives.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooks.map((book) => {
            const isRead = readBooks.includes(book.id);
            return (
              <div 
                key={book.id}
                className="glass-panel p-5 rounded-xl border border-dark-border flex flex-col justify-between shadow-lg relative group overflow-hidden"
              >
                {/* Visual accent lines */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand/5 rounded-full blur-2xl group-hover:bg-brand/10 transition-all pointer-events-none" />

                <div className="flex flex-col gap-4">
                  {/* Book cover simulator */}
                  <div className="aspect-[3/4] w-36 mx-auto rounded-lg overflow-hidden bg-dark-pure border border-dark-border shadow-md transition-all group-hover:scale-102 flex shrink-0">
                    <img 
                      src={book.cover_url} 
                      alt={book.title} 
                      className="w-full h-full object-cover opacity-85"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 text-center sm:text-left mt-2">
                    <h2 className="text-base font-bold text-white group-hover:text-brand transition-colors line-clamp-1">
                      {book.title}
                    </h2>
                    <span className="text-xs font-semibold text-white/40 font-mono">
                      By {book.author}
                    </span>
                    <p className="text-xs text-white/50 leading-relaxed line-clamp-3 mt-1.5 text-left">
                      {book.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-5">
                  <button
                    onClick={() => handleReadBook(book)}
                    className="w-full py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all glow-orange-sm focus:outline-none"
                  >
                    <Download size={13} />
                    <span>Download PDF</span>
                  </button>
                  <button
                    onClick={() => handleReadBook(book)}
                    className="w-full py-2 rounded-lg border border-dark-border hover:bg-white/5 text-white/70 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus:outline-none"
                  >
                    <BookOpen size={13} />
                    <span>Read Online</span>
                  </button>
                  {isRead && (
                    <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-400 font-semibold font-mono mt-1">
                      <BookmarkCheck size={12} />
                      <span>LOGGED IN YOUR PROGRESS</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
