import React, { useState, useEffect } from 'react';
import { dbService } from '../lib/db';
import type { MockCourse, MockVideo } from '../lib/mockData';
import { CustomPlayer } from '../components/CustomPlayer';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabaseClient';
import { 
  Tv, Search, LayoutGrid, List, ArrowLeft,
  Play, CheckCircle, AlertCircle
} from 'lucide-react';

export const Courses: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [courses, setCourses] = useState<MockCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGridView, setIsGridView] = useState(true);
  
  // Selected course details
  const [selectedCourse, setSelectedCourse] = useState<MockCourse | null>(null);
  const [activeVideo, setActiveVideo] = useState<MockVideo | null>(null);
  const [completedVideos, setCompletedVideos] = useState<string[]>([]);

  // 1. LOCAL AUTH COMPONENT STATE:
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchCourses = async () => {
      try {
        const data = await dbService.getCourses();
        if (isMounted) {
          setCourses(data);
          setLoading(false);
        }
      } catch (e) {
        console.error('Error loading courses:', e);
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
          await fetchCourses(); 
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


  const handleSelectCourse = (course: MockCourse) => {
    setSelectedCourse(course);
    if (course.videos && course.videos.length > 0) {
      setActiveVideo(course.videos[0]);
    } else {
      setActiveVideo(null);
    }
    // Reset completed list
    setCompletedVideos([]);
  };

  const handleSelectVideo = (video: MockVideo) => {
    setActiveVideo(video);
  };

  const handleVideoEnded = async () => {
    if (!activeVideo || !profile || completedVideos.includes(activeVideo.id)) return;

    try {
      // Add video to completed list locally
      const updated = [...completedVideos, activeVideo.id];
      setCompletedVideos(updated);

      // Increment courses stats in DB
      await dbService.updateProfileStats(profile.id, {
        stats_courses_completed: (profile.stats_courses_completed || 0) + 1
      });
      await refreshProfile();
    } catch (e) {
      console.error('Failed to log completed lesson:', e);
    }
  };

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 p-6 md:p-8 flex flex-col gap-6 md:gap-8 max-w-5xl mx-auto w-full">
      {selectedCourse ? (
        // Course Detail View (Inside layout)
        <div className="flex flex-col gap-6 animate-fade-in">
          {/* Back Navigation bar */}
          <div className="flex items-center justify-between border-b border-dark-border pb-4">
            <button
              onClick={() => setSelectedCourse(null)}
              className="flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors focus:outline-none"
            >
              <ArrowLeft size={16} />
              <span>Back to Course Catalog</span>
            </button>
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-bold">
              STUDY MODE
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            {/* Player Columns (Left 2 cols) */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {activeVideo ? (
                <div className="flex flex-col gap-4">
                  <CustomPlayer 
                    src={activeVideo.video_url} 
                    poster={selectedCourse.thumbnail_url} 
                    onEnded={handleVideoEnded}
                    key={activeVideo.id} // Forces re-render when video changes
                  />
                  <div className="flex flex-col gap-1.5 mt-2">
                    <span className="text-xs font-semibold text-brand font-mono uppercase tracking-wider">
                      Now Studying:
                    </span>
                    <h2 className="text-xl font-bold text-white leading-tight">
                      {activeVideo.title}
                    </h2>
                    <p className="text-xs text-white/50 mt-1 leading-relaxed">
                      {selectedCourse.description}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="aspect-video w-full rounded-xl bg-dark-card border border-dark-border flex flex-col items-center justify-center text-center p-6">
                  <AlertCircle size={36} className="text-white/20 mb-3" />
                  <p className="text-sm text-white/50">This course does not contain any video lessons yet.</p>
                </div>
              )}
            </div>

            {/* Playlist Column (Right 1 col) */}
            <div className="glass-panel rounded-xl border border-dark-border overflow-hidden flex flex-col">
              <div className="p-4 bg-white/[0.02] border-b border-dark-border flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Course Playlist
                </span>
                <span className="text-[10px] text-white/40 font-mono">
                  {selectedCourse.videos?.length || 0} Lessons
                </span>
              </div>

              <div className="flex flex-col max-h-[350px] overflow-y-auto">
                {selectedCourse.videos && selectedCourse.videos.length > 0 ? (
                  selectedCourse.videos.map((vid, idx) => {
                    const isActive = activeVideo?.id === vid.id;
                    const isCompleted = completedVideos.includes(vid.id);
                    return (
                      <button
                        key={vid.id}
                        onClick={() => handleSelectVideo(vid)}
                        className={`flex gap-3 items-start p-4 text-left border-b border-dark-border/40 hover:bg-white/[0.03] transition-all last:border-0 focus:outline-none ${
                          isActive ? 'bg-brand/5 border-l-2 border-brand' : 'border-l-2 border-transparent'
                        }`}
                      >
                        <div className="mt-0.5">
                          {isCompleted ? (
                            <CheckCircle size={16} className="text-brand shrink-0" />
                          ) : (
                            <Play size={16} className={isActive ? 'text-brand shrink-0' : 'text-white/30 shrink-0'} />
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className={`text-xs font-semibold leading-normal truncate ${
                            isActive ? 'text-brand' : 'text-white/80'
                          }`}>
                            {idx + 1}. {vid.title}
                          </span>
                          <span className="text-[10px] text-white/30 font-mono mt-0.5">
                            {vid.duration} mins
                          </span>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-8 text-center text-xs text-white/40">No lessons available.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Course Catalog View
        <div className="flex flex-col gap-6 animate-fade-in">
          {/* Header row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gradient-white">
                Interactive Courses
              </h1>
              <p className="text-sm text-white/50">
                Cognitive development, mental formatting, and deliberate attention optimization courses.
              </p>
            </div>
            {/* View layout selectors */}
            <div className="flex items-center gap-1 bg-dark-card border border-dark-border rounded-lg p-0.5 self-start md:self-auto">
              <button
                onClick={() => setIsGridView(true)}
                className={`p-1.5 rounded transition-all focus:outline-none ${
                  isGridView ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setIsGridView(false)}
                className={`p-1.5 rounded transition-all focus:outline-none ${
                  !isGridView ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute top-1/2 left-4 -translate-y-1/2 text-white/30" size={18} />
            <input
              type="text"
              placeholder="Search course titles or concepts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-dark-card border border-dark-border focus:border-brand rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none transition-colors"
            />
          </div>

          {/* Catalog grid/list display */}
          {loading || !isAuthReady ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20 glass-panel border border-dark-border rounded-xl">
              <Tv size={36} className="text-white/20 mx-auto mb-3" />
              <p className="text-sm text-white/40">No courses match your search query.</p>
            </div>
          ) : isGridView ? (
            // Grid Layout
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCourses.map((course) => (
                <div 
                  key={course.id} 
                  onClick={() => handleSelectCourse(course)}
                  className="glass-panel rounded-xl overflow-hidden border border-dark-border flex flex-col cursor-pointer glass-panel-hover"
                >
                  <div className="aspect-[1.91/1] w-full overflow-hidden bg-dark-pure/50 relative">
                    <img 
                      src={course.thumbnail_url} 
                      alt={course.title} 
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-pure/80 to-transparent" />
                  </div>
                  <div className="p-5 flex flex-col gap-3 flex-1">
                    <h2 className="text-lg font-bold text-white leading-snug line-clamp-1">
                      {course.title}
                    </h2>
                    <p className="text-xs text-white/50 leading-relaxed line-clamp-3">
                      {course.description}
                    </p>
                    <div className="mt-auto pt-3 border-t border-dark-border/40 flex items-center justify-between text-white/40">
                      <span className="text-[10px] text-white/30 font-mono">
                        {(course.videos || []).length} Video Lessons
                      </span>
                      <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-brand flex items-center gap-1">
                        Enter Class &rarr;
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // List Layout
            <div className="flex flex-col gap-4">
              {filteredCourses.map((course) => (
                <div 
                  key={course.id} 
                  onClick={() => handleSelectCourse(course)}
                  className="glass-panel p-4 rounded-xl border border-dark-border flex flex-col sm:flex-row gap-4 cursor-pointer glass-panel-hover"
                >
                  <div className="w-full sm:w-48 aspect-[1.7/1] sm:aspect-square rounded-lg overflow-hidden bg-dark-pure/50 shrink-0">
                    <img 
                      src={course.thumbnail_url} 
                      alt={course.title} 
                      className="w-full h-full object-cover opacity-85"
                    />
                  </div>
                  <div className="flex flex-col gap-2 flex-1 justify-center">
                    <h2 className="text-lg font-bold text-white">
                      {course.title}
                    </h2>
                    <p className="text-xs text-white/50 leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                    <div className="flex items-center gap-4 text-[10px] text-white/30 font-mono mt-2">
                      <span>{(course.videos || []).length} LESSONS</span>
                      <span>•</span>
                      <span className="text-brand font-bold uppercase tracking-wider">ENTER COURSE</span>
                    </div>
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
