
-- Courses
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  instructor text NOT NULL,
  avatar text NOT NULL DEFAULT '',
  price text NOT NULL,
  duration text NOT NULL,
  format text NOT NULL DEFAULT 'online',
  level text NOT NULL DEFAULT 'beginner',
  language text NOT NULL DEFAULT 'English',
  contact text,
  image text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Courses are viewable by authenticated users"
  ON public.courses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert their own courses"
  ON public.courses FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own courses"
  ON public.courses FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Events
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  date text NOT NULL,
  raw_date text NOT NULL DEFAULT '',
  time text NOT NULL,
  location text NOT NULL,
  tag text NOT NULL DEFAULT 'Campus',
  description text NOT NULL DEFAULT '',
  contact text NOT NULL DEFAULT '',
  image text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Events are viewable by authenticated users"
  ON public.events FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert their own events"
  ON public.events FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own events"
  ON public.events FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  artist text NOT NULL,
  price text NOT NULL,
  medium text NOT NULL DEFAULT 'Paintings',
  description text NOT NULL DEFAULT '',
  contact text NOT NULL DEFAULT '',
  image text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Products are viewable by authenticated users"
  ON public.products FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can insert their own products"
  ON public.products FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own products"
  ON public.products FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX courses_created_at_idx ON public.courses(created_at DESC);
CREATE INDEX events_created_at_idx ON public.events(created_at DESC);
CREATE INDEX products_created_at_idx ON public.products(created_at DESC);
