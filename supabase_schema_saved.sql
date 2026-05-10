
-- Saved Items (Cities/Activities)
CREATE TABLE IF NOT EXISTS public.saved_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    item_id TEXT NOT NULL, -- Could be city ID or activity ID from mock/external API
    type TEXT NOT NULL, -- 'city' or 'activity'
    name TEXT NOT NULL,
    data JSONB, -- Store full item data for persistence
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saved items." ON public.saved_items
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can save items." ON public.saved_items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove saved items." ON public.saved_items
    FOR DELETE USING (auth.uid() = user_id);
