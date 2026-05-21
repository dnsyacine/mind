-- =====================================================================
-- MIND DATABASE SCHEMA & SECURITY POLICIES
-- =====================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ACCESS REQUESTS (Gmail control list)
CREATE TABLE IF NOT EXISTS public.access_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    otp TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for access requests
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;

-- 2. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    stats_courses_completed INT DEFAULT 0,
    stats_books_read INT DEFAULT 0,
    focus_hours INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. ARTICLES (MIND Publishing Feed)
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('cultural', 'social', 'religious', 'family', 'school')),
    cover_url TEXT NOT NULL,
    read_time INT NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Enable RLS for articles
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- 4. COURSES
CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for courses
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- 5. VIDEOS
CREATE TABLE IF NOT EXISTS public.videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    video_url TEXT NOT NULL,
    duration INT NOT NULL DEFAULT 0,
    order_index INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for videos
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- 6. METHODS (Actionable Frameworks)
CREATE TABLE IF NOT EXISTS public.methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    cover_url TEXT NOT NULL,
    overview TEXT NOT NULL,
    steps JSONB NOT NULL DEFAULT '[]'::jsonb, -- e.g. [{"title": "Step 1", "content": "..."}]
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for methods
ALTER TABLE public.methods ENABLE ROW LEVEL SECURITY;

-- 7. BOOKS (Library bookshelf)
CREATE TABLE IF NOT EXISTS public.books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    description TEXT NOT NULL,
    cover_url TEXT NOT NULL,
    pdf_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for books
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;


-- =====================================================================
-- TRIGGERS & HELPERS
-- =====================================================================

-- Automatically update updated_at timestamp helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to tables
CREATE TRIGGER update_access_requests_updated_at
    BEFORE UPDATE ON public.access_requests
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- Trigger to create a profile automatically when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    is_approved BOOLEAN;
    user_role TEXT := 'user';
BEGIN
    -- Check if this email is in our approved access_requests table
    -- Default to true for the first user or let them signup if they exist in requests as approved
    -- We can also check if the signup email is the designated admin
    SELECT EXISTS(
        SELECT 1 FROM public.access_requests 
        WHERE email = NEW.email AND status = 'approved'
    ) INTO is_approved;

    -- If there are no approved requests at all yet, or if it is approved, let it create.
    -- (We can assign the admin role to specific emails like admin@mind.com)
    IF NEW.email = 'admin@mind.com' OR NEW.email LIKE '%@admin.mind.com' THEN
        user_role := 'admin';
    END IF;

    INSERT INTO public.profiles (id, email, role)
    VALUES (NEW.id, NEW.email, user_role);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

-- Helper function to check if a user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- RLS Policies for Profiles
CREATE POLICY "Allow users to read all profiles"
    ON public.profiles FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow users to update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id OR public.is_admin());


-- RLS Policies for Access Requests
CREATE POLICY "Allow public inserts into access requests"
    ON public.access_requests FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Allow admins full control of access requests"
    ON public.access_requests FOR ALL
    USING (public.is_admin());


-- RLS Policies for Articles
CREATE POLICY "Allow authenticated users to view articles"
    ON public.articles FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow admins to manage articles"
    ON public.articles FOR ALL
    USING (public.is_admin());


-- RLS Policies for Courses
CREATE POLICY "Allow authenticated users to view courses"
    ON public.courses FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow admins to manage courses"
    ON public.courses FOR ALL
    USING (public.is_admin());


-- RLS Policies for Videos
CREATE POLICY "Allow authenticated users to view videos"
    ON public.videos FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow admins to manage videos"
    ON public.videos FOR ALL
    USING (public.is_admin());


-- RLS Policies for Methods
CREATE POLICY "Allow authenticated users to view methods"
    ON public.methods FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow admins to manage methods"
    ON public.methods FOR ALL
    USING (public.is_admin());


-- RLS Policies for Books
CREATE POLICY "Allow authenticated users to view books"
    ON public.books FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Allow admins to manage books"
    ON public.books FOR ALL
    USING (public.is_admin());
