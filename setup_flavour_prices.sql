-- SQL Script to create the flavour_prices table
-- Run this in the Supabase SQL Editor

CREATE TABLE flavor_prices (
  id uuid primary key default uuid_generate_v4(),
  flavour_id text references flavors(id) on delete cascade,
  city text not null,
  size text not null default 'base',
  price numeric not null,
  created_at timestamptz default now(),
  unique(flavour_id, city, size)
);

-- Note: We use the spelling "flavor_prices" to match the existing "flavors" table, 
-- but will use it identically as flavour_prices in documentation.

-- Allow read access to everyone
ALTER TABLE flavor_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON flavor_prices FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON flavor_prices FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON flavor_prices FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON flavor_prices FOR DELETE USING (true);

-- (Optional) If you want to disable RLS entirely as you did previously for immediate testing stability:
ALTER TABLE flavor_prices DISABLE ROW LEVEL SECURITY;
