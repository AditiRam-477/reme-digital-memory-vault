/*
# RE:ME — Digital Memory Vault Schema

## Overview
Creates the complete database schema for RE:ME, a digital time capsule application.
Users store memories in capsules locked until a future unlock date. When unlocked,
users answer the same questions they answered at creation time, then see a
"Past Me vs Present Me" comparison before the original memory is revealed.

## New Tables

1. **profiles** — Extends Supabase auth.users with a display name.
   - `id` (uuid, PK, references auth.users)
   - `display_name` (text)
   - `created_at` (timestamptz)

2. **capsules** — The core memory capsule table.
   - `id` (uuid, PK)
   - `user_id` (uuid, FK to auth.users, defaults to auth.uid())
   - `title` (text, not null)
   - `message` (text, not null) — the memory/message content
   - `mood` (text) — user's mood when creating
   - `category` (text) — e.g. Memory, Goal, Prediction, Question
   - `tags` (text[]) — user-defined tags
   - `location` (text) — where the memory was made
   - `photo_url` (text, nullable) — optional photo
   - `song` (text, nullable) — optional song name
   - `quote` (text, nullable) — optional quote
   - `unlock_date` (date, not null) — when the capsule can be opened
   - `status` (text, default 'locked') — 'locked' or 'opened'
   - `created_at` (timestamptz)

3. **capsule_questions** — Questions attached to each capsule.
   - `id` (uuid, PK)
   - `capsule_id` (uuid, FK to capsules, CASCADE)
   - `question_text` (text, not null)
   - `is_custom` (boolean, default false)
   - `created_at` (timestamptz)

4. **capsule_responses** — Past and present answers to questions.
   - `id` (uuid, PK)
   - `capsule_id` (uuid, FK to capsules, CASCADE)
   - `question_id` (uuid, FK to capsule_questions, CASCADE)
   - `user_id` (uuid, FK to auth.users, defaults to auth.uid())
   - `answer` (text, not null)
   - `response_type` (text, default 'past') — 'past' or 'present'
   - `created_at` (timestamptz)

5. **reflections** — User reflections after opening a capsule.
   - `id` (uuid, PK)
   - `capsule_id` (uuid, FK to capsules, CASCADE)
   - `user_id` (uuid, FK to auth.users, defaults to auth.uid())
   - `content` (text, not null)
   - `growth_score` (integer, default 5) — 1 to 10
   - `created_at` (timestamptz)

## Security
- RLS enabled on ALL tables.
- Profiles: owner-scoped (auth.uid() = id) for SELECT, INSERT, UPDATE.
- Capsules: owner-scoped (auth.uid() = user_id) for full CRUD.
- Child tables (questions, responses, reflections): scoped through parent capsule
  ownership using EXISTS subqueries.
- All policies use TO authenticated (sign-in required app).

## Automation
- Trigger `on_auth_user_created` automatically creates a profile row when a user
  registers, using the email prefix as the default display name.

## Notes
1. The `status` column stores 'locked' or 'opened'. The frontend computes the
   effective status ('locked', 'ready', 'opened') by comparing unlock_date to
   today's date.
2. The `tags` column is a text array for flexible tagging.
3. The `response_type` column distinguishes original answers ('past') from
   answers given at unlock time ('present').
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ===== PROFILES =====
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ===== CAPSULES =====
CREATE TABLE IF NOT EXISTS capsules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  mood text,
  category text,
  tags text[] DEFAULT '{}',
  location text,
  photo_url text,
  song text,
  quote text,
  unlock_date date NOT NULL,
  status text NOT NULL DEFAULT 'locked',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE capsules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_capsules" ON capsules;
CREATE POLICY "select_own_capsules" ON capsules FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_capsules" ON capsules;
CREATE POLICY "insert_own_capsules" ON capsules FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_capsules" ON capsules;
CREATE POLICY "update_own_capsules" ON capsules FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_capsules" ON capsules;
CREATE POLICY "delete_own_capsules" ON capsules FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ===== CAPSULE_QUESTIONS =====
CREATE TABLE IF NOT EXISTS capsule_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  capsule_id uuid NOT NULL REFERENCES capsules(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  is_custom boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE capsule_questions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_questions" ON capsule_questions;
CREATE POLICY "select_own_questions" ON capsule_questions FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = capsule_questions.capsule_id AND capsules.user_id = auth.uid())
  );
DROP POLICY IF EXISTS "insert_own_questions" ON capsule_questions;
CREATE POLICY "insert_own_questions" ON capsule_questions FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = capsule_questions.capsule_id AND capsules.user_id = auth.uid())
  );
DROP POLICY IF EXISTS "delete_own_questions" ON capsule_questions;
CREATE POLICY "delete_own_questions" ON capsule_questions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = capsule_questions.capsule_id AND capsules.user_id = auth.uid())
  );

-- ===== CAPSULE_RESPONSES =====
CREATE TABLE IF NOT EXISTS capsule_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  capsule_id uuid NOT NULL REFERENCES capsules(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES capsule_questions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  answer text NOT NULL,
  response_type text NOT NULL DEFAULT 'past',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE capsule_responses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_responses" ON capsule_responses;
CREATE POLICY "select_own_responses" ON capsule_responses FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = capsule_responses.capsule_id AND capsules.user_id = auth.uid())
  );
DROP POLICY IF EXISTS "insert_own_responses" ON capsule_responses;
CREATE POLICY "insert_own_responses" ON capsule_responses FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = capsule_responses.capsule_id AND capsules.user_id = auth.uid())
  );

-- ===== REFLECTIONS =====
CREATE TABLE IF NOT EXISTS reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  capsule_id uuid NOT NULL REFERENCES capsules(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  growth_score integer NOT NULL DEFAULT 5,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_reflections" ON reflections;
CREATE POLICY "select_own_reflections" ON reflections FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = reflections.capsule_id AND capsules.user_id = auth.uid())
  );
DROP POLICY IF EXISTS "insert_own_reflections" ON reflections;
CREATE POLICY "insert_own_reflections" ON reflections FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM capsules WHERE capsules.id = reflections.capsule_id AND capsules.user_id = auth.uid())
  );

-- ===== INDEXES =====
CREATE INDEX IF NOT EXISTS idx_capsules_user_id ON capsules(user_id);
CREATE INDEX IF NOT EXISTS idx_capsules_unlock_date ON capsules(unlock_date);
CREATE INDEX IF NOT EXISTS idx_capsule_questions_capsule_id ON capsule_questions(capsule_id);
CREATE INDEX IF NOT EXISTS idx_capsule_responses_capsule_id ON capsule_responses(capsule_id);
CREATE INDEX IF NOT EXISTS idx_capsule_responses_question_id ON capsule_responses(question_id);
CREATE INDEX IF NOT EXISTS idx_reflections_capsule_id ON reflections(capsule_id);

-- ===== AUTO-CREATE PROFILE ON SIGNUP =====
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
