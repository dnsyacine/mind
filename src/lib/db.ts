import { supabase } from './supabaseClient';
import * as mock from './mockData';

// Determine if we are operating in Demo (localStorage) mode
export const isDemoMode = false;

// Helper to load/save mock data in LocalStorage
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  const item = localStorage.getItem(`mind_${key}`);
  if (!item) {
    localStorage.setItem(`mind_${key}`, JSON.stringify(defaultValue));
    return defaultValue;
  }
  return JSON.parse(item);
};

const setStorageItem = <T>(key: string, value: T): void => {
  localStorage.setItem(`mind_${key}`, JSON.stringify(value));
};

// Initialize LocalStorage with mock data
const initLocalStorage = () => {
  getStorageItem('access_requests', mock.initialAccessRequests);
  getStorageItem('profiles', mock.initialProfiles);
  getStorageItem('articles', mock.initialArticles);
  getStorageItem('courses', mock.initialCourses);
  getStorageItem('videos', mock.initialVideos);
  getStorageItem('methods', mock.initialMethods);
  getStorageItem('books', mock.initialBooks);
  getStorageItem('platforms', mock.initialPlatforms);
};

initLocalStorage();

// Unified Database Service API
export const dbService = {
  // Check Mode status
  checkMode: async (): Promise<boolean> => {
    return false;
  },

  // ==========================================
  // ACCESS REQUESTS
  // ==========================================
  getAccessRequests: async (): Promise<mock.MockAccessRequest[]> => {
    if (isDemoMode) {
      return getStorageItem('access_requests', mock.initialAccessRequests);
    }
    const { data, error } = await supabase
      .from('access_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  createAccessRequest: async (email: string, password?: string): Promise<mock.MockAccessRequest> => {
    const cleanEmail = email.toLowerCase().trim();
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate 6-digit OTP

    if (isDemoMode) {
      const requests = getStorageItem('access_requests', mock.initialAccessRequests);
      const existsIndex = requests.findIndex(r => r.email === cleanEmail);
      let newReq: mock.MockAccessRequest;
      
      if (existsIndex > -1) {
        newReq = requests[existsIndex];
        if (newReq.status === 'active' || newReq.status === 'approved') {
          throw new Error('An account already exists or is active for this email.');
        }
        newReq.otp = otp;
        if (password) newReq.password = password;
        newReq.status = 'pending';
        newReq.created_at = new Date().toISOString();
      } else {
        newReq = {
          id: `req-${Date.now()}`,
          email: cleanEmail,
          status: 'pending',
          otp,
          password,
          created_at: new Date().toISOString()
        };
        requests.push(newReq);
      }
      
      setStorageItem('access_requests', requests);

      // Simulate email notification to admin byacinex@gmail.com
      console.log(`%c[EMAIL TRIGGER SIMULATION] to byacinex@gmail.com: New Pending User Registration!
Email: ${cleanEmail}
OTP: ${otp}
Password: ${password || 'N/A'}`, "color: #FF6B00; font-weight: bold; font-size: 14px;");

      // Dynamically show a notification in the UI if in browser context
      if (typeof window !== 'undefined') {
        const existing = document.getElementById('demo-email-simulation-toast');
        if (existing) existing.remove();
        
        const notifyDiv = document.createElement('div');
        notifyDiv.id = 'demo-email-simulation-toast';
        notifyDiv.style.position = 'fixed';
        notifyDiv.style.bottom = '20px';
        notifyDiv.style.right = '20px';
        notifyDiv.style.maxWidth = '360px';
        notifyDiv.style.padding = '16px';
        notifyDiv.style.backgroundColor = '#121214';
        notifyDiv.style.border = '1px solid #FF6B00';
        notifyDiv.style.borderRadius = '12px';
        notifyDiv.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.5)';
        notifyDiv.style.zIndex = '9999';
        notifyDiv.style.color = '#FFFFFF';
        notifyDiv.style.fontFamily = 'monospace';
        
        notifyDiv.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px;">
              <span style="color: #FF6B00; font-weight: bold; font-size: 11px; text-transform: uppercase; tracking-wider;">Email Notify: byacinex@gmail.com</span>
              <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: none; border: none; color: rgba(255,255,255,0.5); cursor: pointer; font-size: 16px;">&times;</button>
            </div>
            <p style="margin: 0; font-size: 12px; line-height: 1.4; color: rgba(255,255,255,0.8);">
              Pending registration requested. OTP code sent to admin:<br/>
              <strong style="color: #FF6B00; font-size: 15px; display: block; margin-top: 4px; text-align: center; letter-spacing: 2px;">${otp}</strong>
            </p>
          </div>
        `;
        document.body.appendChild(notifyDiv);
        setTimeout(() => {
          if (notifyDiv.parentNode) notifyDiv.remove();
        }, 12000);
      }

      return newReq;
    }

    // Supabase Mode
    try {
      const { data, error } = await supabase
        .from('access_requests')
        .upsert([{ email: cleanEmail, status: 'pending', otp, password }], { onConflict: 'email' })
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (e) {
      // Fallback if password column is missing in remote db
      const { data, error } = await supabase
        .from('access_requests')
        .upsert([{ email: cleanEmail, status: 'pending', otp }], { onConflict: 'email' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
  },

  updateAccessRequestStatus: async (id: string, status: 'pending' | 'active' | 'approved' | 'rejected'): Promise<mock.MockAccessRequest> => {
    if (isDemoMode) {
      const requests = getStorageItem('access_requests', mock.initialAccessRequests);
      const req = requests.find(r => r.id === id);
      if (!req) throw new Error('Access request not found.');
      req.status = status;
      setStorageItem('access_requests', requests);
      return req;
    }

    const { data, error } = await supabase
      .from('access_requests')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  verifyAccessApproval: async (email: string, otp: string): Promise<boolean> => {
    const cleanEmail = email.toLowerCase().trim();
    if (isDemoMode) {
      const requests = getStorageItem('access_requests', mock.initialAccessRequests);
      const req = requests.find(r => r.email === cleanEmail);
      if (!req) return false;
      return (req.status === 'active' || req.status === 'approved') && req.otp === otp;
    }
    const { data, error } = await supabase
      .from('access_requests')
      .select('*')
      .eq('email', cleanEmail)
      .eq('otp', otp)
      .in('status', ['active', 'approved'])
      .maybeSingle();
    if (error) return false;
    return !!data;
  },

  // ==========================================
  // PROFILES
  // ==========================================
  getProfile: async (id: string): Promise<mock.MockProfile | null> => {
    if (isDemoMode) {
      const profiles = getStorageItem('profiles', mock.initialProfiles);
      return profiles.find(p => p.id === id) || null;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  getAllProfiles: async (): Promise<mock.MockProfile[]> => {
    if (isDemoMode) {
      return getStorageItem('profiles', mock.initialProfiles);
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  updateUserProfileRole: async (id: string, role: 'user' | 'admin'): Promise<mock.MockProfile> => {
    if (isDemoMode) {
      const profiles = getStorageItem('profiles', mock.initialProfiles);
      const profile = profiles.find(p => p.id === id);
      if (!profile) throw new Error('Profile not found.');
      profile.role = role;
      setStorageItem('profiles', profiles);
      return profile;
    }
    const { data, error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updateProfileStats: async (id: string, stats: Partial<Pick<mock.MockProfile, 'stats_courses_completed' | 'stats_books_read' | 'focus_hours'>>): Promise<mock.MockProfile> => {
    if (isDemoMode) {
      const profiles = getStorageItem('profiles', mock.initialProfiles);
      const profile = profiles.find(p => p.id === id);
      if (!profile) throw new Error('Profile not found.');
      Object.assign(profile, stats);
      setStorageItem('profiles', profiles);
      return profile;
    }
    const { data, error } = await supabase
      .from('profiles')
      .update(stats)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // ==========================================
  // ARTICLES
  // ==========================================
  getArticles: async (): Promise<mock.MockArticle[]> => {
    if (isDemoMode) {
      return getStorageItem('articles', mock.initialArticles);
    }
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  createArticle: async (article: Omit<mock.MockArticle, 'id' | 'created_at'>): Promise<mock.MockArticle> => {
    if (isDemoMode) {
      const articles = getStorageItem('articles', mock.initialArticles);
      const newArt: mock.MockArticle = {
        ...article,
        id: `art-${Date.now()}`,
        created_at: new Date().toISOString()
      };
      articles.unshift(newArt);
      setStorageItem('articles', articles);
      return newArt;
    }
    const { data, error } = await supabase
      .from('articles')
      .insert([article])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updateArticle: async (id: string, article: Partial<mock.MockArticle>): Promise<mock.MockArticle> => {
    if (isDemoMode) {
      const articles = getStorageItem('articles', mock.initialArticles);
      const index = articles.findIndex(a => a.id === id);
      if (index === -1) throw new Error('Article not found.');
      articles[index] = { ...articles[index], ...article };
      setStorageItem('articles', articles);
      return articles[index];
    }
    const { data, error } = await supabase
      .from('articles')
      .update(article)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteArticle: async (id: string): Promise<void> => {
    if (isDemoMode) {
      const articles = getStorageItem('articles', mock.initialArticles);
      const filtered = articles.filter(a => a.id !== id);
      setStorageItem('articles', filtered);
      return;
    }
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) throw error;
  },

  // ==========================================
  // COURSES
  // ==========================================
  getCourses: async (): Promise<mock.MockCourse[]> => {
    if (isDemoMode) {
      const courses = getStorageItem('courses', mock.initialCourses);
      const videos = getStorageItem('videos', mock.initialVideos);
      return courses.map(course => ({
        ...course,
        videos: videos
          .filter(v => v.course_id === course.id)
          .sort((a, b) => a.order_index - b.order_index)
      }));
    }
    // Fetch courses
    const { data: courses, error: courseError } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false });
    if (courseError) throw courseError;

    // Fetch videos
    const { data: videos, error: videoError } = await supabase
      .from('videos')
      .select('*')
      .order('order_index', { ascending: true });
    if (videoError) throw videoError;

    return courses.map(course => ({
      ...course,
      videos: videos.filter(v => v.course_id === course.id)
    }));
  },

  createCourse: async (course: Omit<mock.MockCourse, 'id' | 'created_at' | 'videos'>): Promise<mock.MockCourse> => {
    if (isDemoMode) {
      const courses = getStorageItem('courses', mock.initialCourses);
      const newCourse: mock.MockCourse = {
        ...course,
        id: `course-${Date.now()}`,
        created_at: new Date().toISOString(),
        videos: []
      };
      courses.unshift(newCourse);
      setStorageItem('courses', courses);
      return newCourse;
    }
    const { data, error } = await supabase
      .from('courses')
      .insert([course])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updateCourse: async (id: string, course: Partial<mock.MockCourse>): Promise<mock.MockCourse> => {
    if (isDemoMode) {
      const courses = getStorageItem('courses', mock.initialCourses);
      const index = courses.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Course not found.');
      courses[index] = { ...courses[index], ...course };
      setStorageItem('courses', courses);
      return courses[index];
    }
    const { data, error } = await supabase
      .from('courses')
      .update(course)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteCourse: async (id: string): Promise<void> => {
    if (isDemoMode) {
      const courses = getStorageItem('courses', mock.initialCourses);
      const filtered = courses.filter(c => c.id !== id);
      setStorageItem('courses', filtered);

      // Cascade delete videos
      const videos = getStorageItem('videos', mock.initialVideos);
      const filteredVideos = videos.filter(v => v.course_id !== id);
      setStorageItem('videos', filteredVideos);
      return;
    }
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) throw error;
  },

  // ==========================================
  // VIDEOS
  // ==========================================
  createVideo: async (video: Omit<mock.MockVideo, 'id'>): Promise<mock.MockVideo> => {
    if (isDemoMode) {
      const videos = getStorageItem('videos', mock.initialVideos);
      const newVid: mock.MockVideo = {
        ...video,
        id: `vid-${Date.now()}`
      };
      videos.push(newVid);
      setStorageItem('videos', videos);
      return newVid;
    }
    const { data, error } = await supabase
      .from('videos')
      .insert([video])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteVideo: async (id: string): Promise<void> => {
    if (isDemoMode) {
      const videos = getStorageItem('videos', mock.initialVideos);
      const filtered = videos.filter(v => v.id !== id);
      setStorageItem('videos', filtered);
      return;
    }
    const { error } = await supabase.from('videos').delete().eq('id', id);
    if (error) throw error;
  },

  // ==========================================
  // METHODS
  // ==========================================
  getMethods: async (): Promise<mock.MockMethod[]> => {
    if (isDemoMode) {
      return getStorageItem('methods', mock.initialMethods);
    }
    const { data, error } = await supabase
      .from('methods')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  createMethod: async (method: Omit<mock.MockMethod, 'id' | 'created_at'>): Promise<mock.MockMethod> => {
    if (isDemoMode) {
      const methods = getStorageItem('methods', mock.initialMethods);
      const newMeth: mock.MockMethod = {
        ...method,
        id: `meth-${Date.now()}`,
        created_at: new Date().toISOString()
      };
      methods.unshift(newMeth);
      setStorageItem('methods', methods);
      return newMeth;
    }
    const { data, error } = await supabase
      .from('methods')
      .insert([method])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updateMethod: async (id: string, method: Partial<mock.MockMethod>): Promise<mock.MockMethod> => {
    if (isDemoMode) {
      const methods = getStorageItem('methods', mock.initialMethods);
      const index = methods.findIndex(m => m.id === id);
      if (index === -1) throw new Error('Method not found.');
      methods[index] = { ...methods[index], ...method };
      setStorageItem('methods', methods);
      return methods[index];
    }
    const { data, error } = await supabase
      .from('methods')
      .update(method)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteMethod: async (id: string): Promise<void> => {
    if (isDemoMode) {
      const methods = getStorageItem('methods', mock.initialMethods);
      const filtered = methods.filter(m => m.id !== id);
      setStorageItem('methods', filtered);
      return;
    }
    const { error } = await supabase.from('methods').delete().eq('id', id);
    if (error) throw error;
  },

  // ==========================================
  // BOOKS
  // ==========================================
  getBooks: async (): Promise<mock.MockBook[]> => {
    if (isDemoMode) {
      return getStorageItem('books', mock.initialBooks);
    }
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  createBook: async (book: Omit<mock.MockBook, 'id' | 'created_at'>): Promise<mock.MockBook> => {
    if (isDemoMode) {
      const books = getStorageItem('books', mock.initialBooks);
      const newBook: mock.MockBook = {
        ...book,
        id: `book-${Date.now()}`,
        created_at: new Date().toISOString()
      };
      books.unshift(newBook);
      setStorageItem('books', books);
      return newBook;
    }
    const { data, error } = await supabase
      .from('books')
      .insert([book])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updateBook: async (id: string, book: Partial<mock.MockBook>): Promise<mock.MockBook> => {
    if (isDemoMode) {
      const books = getStorageItem('books', mock.initialBooks);
      const index = books.findIndex(b => b.id === id);
      if (index === -1) throw new Error('Book not found.');
      books[index] = { ...books[index], ...book };
      setStorageItem('books', books);
      return books[index];
    }
    const { data, error } = await supabase
      .from('books')
      .update(book)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteBook: async (id: string): Promise<void> => {
    if (isDemoMode) {
      const books = getStorageItem('books', mock.initialBooks);
      const filtered = books.filter(b => b.id !== id);
      setStorageItem('books', filtered);
      return;
    }
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (error) throw error;
  },

  // ==========================================
  // PLATFORMS
  // ==========================================
  getPlatforms: async (): Promise<mock.MockPlatform[]> => {
    if (isDemoMode) {
      return getStorageItem('platforms', mock.initialPlatforms);
    }
    const { data, error } = await supabase
      .from('platforms')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  createPlatform: async (platform: Omit<mock.MockPlatform, 'id' | 'created_at'>): Promise<mock.MockPlatform> => {
    if (isDemoMode) {
      const platforms = getStorageItem('platforms', mock.initialPlatforms);
      const newPlatform: mock.MockPlatform = {
        ...platform,
        id: `plat-${Date.now()}`,
        created_at: new Date().toISOString()
      };
      platforms.unshift(newPlatform);
      setStorageItem('platforms', platforms);
      return newPlatform;
    }
    const { data, error } = await supabase
      .from('platforms')
      .insert([platform])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  updatePlatform: async (id: string, platform: Partial<mock.MockPlatform>): Promise<mock.MockPlatform> => {
    if (isDemoMode) {
      const platforms = getStorageItem('platforms', mock.initialPlatforms);
      const index = platforms.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Platform not found.');
      platforms[index] = { ...platforms[index], ...platform };
      setStorageItem('platforms', platforms);
      return platforms[index];
    }
    const { data, error } = await supabase
      .from('platforms')
      .update(platform)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deletePlatform: async (id: string): Promise<void> => {
    if (isDemoMode) {
      const platforms = getStorageItem('platforms', mock.initialPlatforms);
      const filtered = platforms.filter(p => p.id !== id);
      setStorageItem('platforms', filtered);
      return;
    }
    const { error } = await supabase.from('platforms').delete().eq('id', id);
    if (error) throw error;
  }
};
