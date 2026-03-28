-- ============================================
-- RENTED - Database Schema for Supabase
-- ============================================
-- Run this in Supabase SQL Editor: 
-- https://supabase.com/dashboard/project/YOUR_PROJECT/sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
-- This table extends Supabase auth.users with profile data

CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  location TEXT,
  phone TEXT,
  rating DECIMAL(3,2) DEFAULT 5.0,
  rentals_completed INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies for profiles
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Trigger to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ITEMS TABLE
-- ============================================

CREATE TABLE public.items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  condition TEXT CHECK (condition IN ('new', 'like_new', 'good', 'fair')),
  price_per_day INTEGER NOT NULL,
  weekly_price INTEGER,
  images TEXT[] DEFAULT '{}',
  location TEXT NOT NULL,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'rented', 'unavailable')),
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;

-- Policies for items
CREATE POLICY "Items are viewable by everyone" 
  ON public.items FOR SELECT 
  USING (true);

CREATE POLICY "Users can create items" 
  ON public.items FOR INSERT 
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own items" 
  ON public.items FOR UPDATE 
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own items" 
  ON public.items FOR DELETE 
  USING (auth.uid() = owner_id);

-- Index for faster queries
CREATE INDEX items_owner_id_idx ON public.items(owner_id);
CREATE INDEX items_category_idx ON public.items(category);
CREATE INDEX items_status_idx ON public.items(status);
CREATE INDEX items_location_idx ON public.items(location);

-- ============================================
-- CONVERSATIONS TABLE
-- ============================================

CREATE TABLE public.conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
  participant_1 UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  participant_2 UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Policies for conversations
CREATE POLICY "Users can view their own conversations" 
  ON public.conversations FOR SELECT 
  USING (auth.uid() = participant_1 OR auth.uid() = participant_2);

CREATE POLICY "Users can create conversations" 
  ON public.conversations FOR INSERT 
  WITH CHECK (auth.uid() = participant_1 OR auth.uid() = participant_2);

-- Indexes
CREATE INDEX conversations_participant_1_idx ON public.conversations(participant_1);
CREATE INDEX conversations_participant_2_idx ON public.conversations(participant_2);
CREATE INDEX conversations_item_id_idx ON public.conversations(item_id);

-- ============================================
-- MESSAGES TABLE
-- ============================================

CREATE TABLE public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  image_url TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policies for messages
CREATE POLICY "Users can view messages in their conversations" 
  ON public.messages FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations 
      WHERE id = conversation_id 
      AND (participant_1 = auth.uid() OR participant_2 = auth.uid())
    )
  );

CREATE POLICY "Users can send messages in their conversations" 
  ON public.messages FOR INSERT 
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversations 
      WHERE id = conversation_id 
      AND (participant_1 = auth.uid() OR participant_2 = auth.uid())
    )
  );

-- Index for faster queries
CREATE INDEX messages_conversation_id_idx ON public.messages(conversation_id);
CREATE INDEX messages_sender_id_idx ON public.messages(sender_id);
CREATE INDEX messages_created_at_idx ON public.messages(created_at);

-- ============================================
-- FAVORITES TABLE
-- ============================================

CREATE TABLE public.favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES public.items(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

-- Enable Row Level Security
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Policies for favorites
CREATE POLICY "Users can view their own favorites" 
  ON public.favorites FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add favorites" 
  ON public.favorites FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their favorites" 
  ON public.favorites FOR DELETE 
  USING (auth.uid() = user_id);

-- Index
CREATE INDEX favorites_user_id_idx ON public.favorites(user_id);
CREATE INDEX favorites_item_id_idx ON public.favorites(item_id);

-- ============================================
-- RENTALS TABLE
-- ============================================

CREATE TABLE public.rentals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_id UUID REFERENCES public.items(id) ON DELETE SET NULL,
  renter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_amount INTEGER NOT NULL,
  deposit_amount INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.rentals ENABLE ROW LEVEL SECURITY;

-- Policies for rentals
CREATE POLICY "Users can view their own rentals" 
  ON public.rentals FOR SELECT 
  USING (auth.uid() = renter_id OR auth.uid() = owner_id);

CREATE POLICY "Users can create rentals" 
  ON public.rentals FOR INSERT 
  WITH CHECK (auth.uid() = renter_id);

CREATE POLICY "Owners can update rental status" 
  ON public.rentals FOR UPDATE 
  USING (auth.uid() = owner_id OR auth.uid() = renter_id);

-- Indexes
CREATE INDEX rentals_item_id_idx ON public.rentals(item_id);
CREATE INDEX rentals_renter_id_idx ON public.rentals(renter_id);
CREATE INDEX rentals_owner_id_idx ON public.rentals(owner_id);
CREATE INDEX rentals_status_idx ON public.rentals(status);

-- ============================================
-- REVIEWS TABLE
-- ============================================

CREATE TABLE public.reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  rental_id UUID REFERENCES public.rentals(id) ON DELETE CASCADE NOT NULL,
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  reviewed_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Policies for reviews
CREATE POLICY "Reviews are viewable by everyone" 
  ON public.reviews FOR SELECT 
  USING (true);

CREATE POLICY "Users can create reviews for their rentals" 
  ON public.reviews FOR INSERT 
  WITH CHECK (auth.uid() = reviewer_id);

-- Indexes
CREATE INDEX reviews_reviewed_id_idx ON public.reviews(reviewed_id);
CREATE INDEX reviews_rental_id_idx ON public.reviews(rental_id);

-- ============================================
-- STORAGE BUCKETS
-- ============================================
-- Run these in the Supabase Dashboard > Storage

-- Create bucket for item images (do this in the UI or via API)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('items', 'items', true);

-- ============================================
-- REALTIME
-- ============================================
-- Enable realtime for messages (for live chat)

ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Uncomment to add sample items for testing:
/*
INSERT INTO public.items (owner_id, title, description, category, condition, price_per_day, weekly_price, location, images) VALUES
  ('YOUR_USER_ID', 'Bici da città Bianchi', 'Bici da città perfetta per muoversi in Copenhagen. 7 marce, luci integrate, portapacchi posteriore.', 'bikes', 'good', 50, 280, 'Nørrebro, Copenhagen', ARRAY['https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400']),
  ('YOUR_USER_ID', 'Canon EOS 80D', 'Fotocamera reflex perfetta per foto e video. Include obiettivo 18-135mm.', 'electronics', 'like_new', 200, 1000, 'Indre By, Copenhagen', ARRAY['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400']),
  ('YOUR_USER_ID', 'Trapano Bosch Professional', 'Trapano a percussione con valigetta e set punte.', 'tools', 'good', 75, 400, 'Vesterbro, Copenhagen', ARRAY['https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400']);
*/
