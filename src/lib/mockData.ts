// MIND Pre-seeded Mock Database for Local Demo Mode

export interface MockProfile {
  id: string;
  email: string;
  role: 'user' | 'admin';
  stats_courses_completed: number;
  stats_books_read: number;
  focus_hours: number;
  created_at: string;
}

export interface MockAccessRequest {
  id: string;
  email: string;
  status: 'pending' | 'active' | 'approved' | 'rejected';
  otp?: string;
  password?: string;
  created_at: string;
}

export interface MockArticle {
  id: string;
  title: string;
  content: string;
  category: 'cultural' | 'social' | 'religious' | 'family' | 'school';
  cover_url: string;
  read_time: number;
  created_at: string;
}

export interface MockVideo {
  id: string;
  course_id: string;
  title: string;
  video_url: string;
  duration: number; // in seconds
  order_index: number;
}

export interface MockCourse {
  id: string;
  title: string;
  description: string;
  thumbnail_url: string;
  created_at: string;
  videos?: MockVideo[];
}

export interface MockMethodStep {
  title: string;
  content: string;
}

export interface MockMethod {
  id: string;
  title: string;
  cover_url: string;
  overview: string;
  steps: MockMethodStep[];
  created_at: string;
}

export interface MockBook {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_url: string;
  pdf_url: string;
  created_at: string;
}

// 1. Initial Access Requests
export const initialAccessRequests: MockAccessRequest[] = [
  {
    id: 'req-1',
    email: 'byacinex@gmail.com',
    status: 'active',
    otp: '123456',
    password: 'adminpassword',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'req-2',
    email: 'user@mind.com',
    status: 'active',
    otp: '789012',
    password: 'userpassword',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'req-3',
    email: 'marcus.aurelius@stoic.com',
    status: 'pending',
    otp: '888333',
    password: 'virtuepassword',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'req-4',
    email: 'distracted.mind@gmail.com',
    status: 'pending',
    otp: '111222',
    password: 'focuspassword',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

// 2. Initial User Profiles
export const initialProfiles: MockProfile[] = [
  {
    id: 'user-admin',
    email: 'byacinex@gmail.com',
    role: 'admin',
    stats_courses_completed: 12,
    stats_books_read: 28,
    focus_hours: 142,
    created_at: new Date(Date.now() - 86400000 * 10).toISOString()
  },
  {
    id: 'user-standard',
    email: 'user@mind.com',
    role: 'user',
    stats_courses_completed: 2,
    stats_books_read: 5,
    focus_hours: 18,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  }
];

// 3. Initial MIND Articles
export const initialArticles: MockArticle[] = [
  {
    id: 'art-1',
    title: 'The Art of Solitude in a Connected World',
    category: 'cultural',
    cover_url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80',
    content: `In an era defined by hyper-connectivity, our minds have lost the capacity for true silence. Solitude is not loneliness; it is the laboratory of the self. By intentionally disconnecting from the ceaseless stream of notifications, we create the mental room required for deep introspection, creative synthesis, and genuine psychological regeneration.

Throughout history, philosophers, scientists, and creatives have retreated into silence to produce their greatest works. Today, this is no longer just an artistic preference; it is a defensive strategy for mental survival. Start with just 15 minutes of device-free silence every morning, and watch your focus stabilize.`,
    read_time: 4,
    created_at: new Date(Date.now() - 3600000 * 10).toISOString()
  },
  {
    id: 'art-2',
    title: 'Restoring the Family Hearth: Conscious Parenting',
    category: 'family',
    cover_url: 'https://images.unsplash.com/photo-1536640712247-c57f8cfbe5f6?auto=format&fit=crop&w=800&q=80',
    content: `Modern life distributes family members into isolated screens, even when occupying the same room. Reclaiming conscious connection within the home requires deliberate, tactile rituals. 

Designating 'tech-free tables', re-introducing shared narrative practices during dinner, and replacing passive digital absorption with active collaborative puzzles can rebuild the foundational safety of the household. A conscious child is cultivated in a present, attentive environment.`,
    read_time: 6,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: 'art-3',
    title: 'Re-engineering the Modern Classroom',
    category: 'school',
    cover_url: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=800&q=80',
    content: `Education has pivoted towards content consumption and test optimization, leaving behind the critical cultivation of critical thinking and self-mastery. 

A conscious educational curriculum must integrate emotional literacy, deep concentration drills, and ethical debate. Rather than teaching children *what* to think to pass static tests, we must guide them on *how* to navigate their attention in a landscape designed to harvest it.`,
    read_time: 8,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'art-4',
    title: 'Navigating Social Friction with Grace',
    category: 'social',
    cover_url: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
    content: `Interpersonal relationships are the ultimate crucible for our self-improvement. It is easy to remain calm and mindful in total isolation, but our true level of consciousness is revealed when we interact with difficult individuals or face social friction.

Rather than reacting immediately to slights, practice the 'Stoic Pause'. Acknowledge the emotional trigger, take a single deep breath, and choose a response based on logic and virtue rather than fragile reactivity.`,
    read_time: 5,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  }
];

// 4. Initial Courses & Videos
export const initialVideos: MockVideo[] = [
  {
    id: 'vid-1',
    course_id: 'course-1',
    title: 'Introduction to Neuro-Plasticity',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    duration: 15,
    order_index: 0
  },
  {
    id: 'vid-2',
    course_id: 'course-1',
    title: 'Focus Protocols & Dopamine Regulation',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    duration: 14,
    order_index: 1
  },
  {
    id: 'vid-3',
    course_id: 'course-1',
    title: 'Designing Your Cognitive Environment',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    duration: 15,
    order_index: 2
  },
  {
    id: 'vid-4',
    course_id: 'course-2',
    title: 'Stoicism: The Antidote to Chaos',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    duration: 15,
    order_index: 0
  },
  {
    id: 'vid-5',
    course_id: 'course-2',
    title: 'Developing Unshakable Demeanor',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    duration: 15,
    order_index: 1
  }
];

export const initialCourses: MockCourse[] = [
  {
    id: 'course-1',
    title: 'Mind-Mapping & Neural Optimization',
    description: 'Master your attention span and re-engineer your neurological pathways using evidence-based cognitive protocols, environment structure, and dopamine regulation strategies.',
    thumbnail_url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=800&q=80',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString()
  },
  {
    id: 'course-2',
    title: 'Ancient Philosophy for Modern Resiliency',
    description: 'Synthesize the deep wisdom of Stoic, Buddhist, and Taoist masters to navigate current societal pressures, career stresses, and emotional fluctuations with supreme calm.',
    thumbnail_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString()
  }
];

// 5. Initial Methods (Actionable frameworks)
export const initialMethods: MockMethod[] = [
  {
    id: 'meth-1',
    title: 'The Stoic Evening Audit',
    cover_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    overview: 'A structural reflection process developed by Seneca and Marcus Aurelius to review daily actions, align habits with core virtues, and prepare the mind for the next day.',
    steps: [
      {
        title: 'Isolate Your Space',
        content: 'Find a completely silent, distraction-free environment. Open a journal or the MIND interface. Put all electronic notifications to sleep.'
      },
      {
        title: 'Review the Day Actions',
        content: 'Chronologically review your day from waking to the present moment. Ask yourself: What did I do well? Where was my attention hijacked? Where did I fall victim to petty reactivity?'
      },
      {
        title: 'Confront Weaknesses without Judgment',
        content: 'Look directly at your shortcomings. Do not engage in self-flagellation; instead, adopt the posture of an objective observer analyzing a system. Identify the root trigger of your mistakes.'
      },
      {
        title: 'Formulate Corrective Commitments',
        content: 'Write down exactly how you will handle a similar situation tomorrow. Re-establish your core boundaries.'
      }
    ],
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'meth-2',
    title: 'Dopamine Fast Protocol',
    cover_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
    overview: 'A 24-hour biological reset designed to down-regulate over-stimulated dopamine receptors, restoring pleasure in basic tasks and elevating baseline focus.',
    steps: [
      {
        title: 'Establish the Boundaries',
        content: 'Lock away all phones, computers, tablets, televisions, and electronic media. No music, caffeine, alcohol, or recreational reading.'
      },
      {
        title: 'Permitted Activities',
        content: 'Allow yourself only: journaling, walking in nature, stretching, drawing, and drinking water. Absolute boredom is the goal.'
      },
      {
        title: 'Observe the Restlessness',
        content: 'Notice when your brain demands high stimulation. Observe the urges and watch them pass like waves. Write down the cognitive loops that arise.'
      },
      {
        title: 'Re-entry Protocol',
        content: 'When the fast ends, do not immediately flood your system. Re-introduce tools mindfully, setting strict hourly boundaries for all entertainment media.'
      }
    ],
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  }
];

// 6. Initial Books (Library bookshelf)
export const initialBooks: MockBook[] = [
  {
    id: 'book-1',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    description: 'The personal writings of the Roman Emperor, offering an unparalleled guide to Stoic philosophy, self-discipline, duty, and mental strength.',
    cover_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80',
    pdf_url: 'https://www.gutenberg.org/files/21626/21626-h/21626-h.htm',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString()
  },
  {
    id: 'book-2',
    title: 'Letters from a Stoic',
    author: 'Seneca',
    description: 'A collection of letters containing highly practical guidance on navigating friendships, grief, wealth, and maintaining inner tranquility.',
    cover_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80',
    pdf_url: 'https://en.wikisource.org/wiki/Moral_letters_to_Lucilius',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'book-3',
    title: 'The Art of War',
    author: 'Sun Tzu',
    description: 'An ancient Chinese military treatise attributed to Sun Tzu, detailing strategies for conflict resolution, leadership, and mental battlegrounds.',
    cover_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
    pdf_url: 'https://www.gutenberg.org/files/132/132-h/132-h.htm',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  }
];

export interface MockPlatform {
  id: string;
  title: string;
  description: string;
  url: string;
  cover_url: string;
  created_at: string;
}

export const initialPlatforms: MockPlatform[] = [
  {
    id: 'plat-1',
    title: 'Stanford Encyclopedia of Philosophy',
    description: 'A peer-reviewed digital encyclopedia of philosophy maintained by Stanford University. An invaluable source for deep wisdom, epistemology, and historical thought.',
    url: 'https://plato.stanford.edu/',
    cover_url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString()
  },
  {
    id: 'plat-2',
    title: 'arXiv Science Archive',
    description: 'Access to millions of scholarly articles in physics, mathematics, computer science, quantitative biology, and statistics. Raw, unfiltered science and research.',
    url: 'https://arxiv.org/',
    cover_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString()
  },
  {
    id: 'plat-3',
    title: 'MIT OpenCourseWare',
    description: 'Virtually all MIT course content published online. Free, open, and high-quality college education material for self-directed seekers of knowledge.',
    url: 'https://ocw.mit.edu/',
    cover_url: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=800&q=80',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString()
  }
];
