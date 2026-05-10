
-- Community Posts table
CREATE TABLE IF NOT EXISTS public.community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
    trip_name TEXT,
    description TEXT,
    tags TEXT[],
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for community posts
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

-- Policies for community posts
CREATE POLICY "Public community posts are viewable by everyone." ON public.community_posts
    FOR SELECT USING (true);

CREATE POLICY "Users can create their own community posts." ON public.community_posts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own community posts." ON public.community_posts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own community posts." ON public.community_posts
    FOR DELETE USING (auth.uid() = user_id);

-- Post Likes table (to prevent multiple likes from same user)
CREATE TABLE IF NOT EXISTS public.post_likes (
    post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    PRIMARY KEY (post_id, user_id)
);

-- Enable RLS for post likes
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Post likes are viewable by everyone." ON public.post_likes
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can like posts." ON public.post_likes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike their own likes." ON public.post_likes
    FOR DELETE USING (auth.uid() = user_id);

-- RPC Functions for Likes
CREATE OR REPLACE FUNCTION public.increment_likes(post_id_val UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.community_posts
  SET likes_count = likes_count + 1
  WHERE id = post_id_val;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.decrement_likes(post_id_val UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.community_posts
  SET likes_count = likes_count - 1
  WHERE id = post_id_val;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

