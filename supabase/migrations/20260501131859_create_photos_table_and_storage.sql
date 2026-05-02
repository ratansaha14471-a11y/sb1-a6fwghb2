/*
  # Create photos table and storage bucket for wedding gallery

  1. New Tables
    - `photos`
      - `id` (uuid, primary key) - unique photo identifier
      - `url` (text, not null) - full-size image URL in storage
      - `thumbnail_url` (text) - thumbnail image URL for fast loading
      - `caption` (text) - optional photo caption
      - `is_video` (boolean, default false) - whether the media is a video
      - `file_size` (bigint) - file size in bytes
      - `mime_type` (text) - MIME type of the file
      - `created_at` (timestamptz, default now()) - upload timestamp
      - `uploaded_by` (uuid) - reference to auth user who uploaded

  2. Storage
    - Create `wedding-photos` storage bucket for photo uploads
    - Set bucket as public so gallery visitors can view photos

  3. Security
    - Enable RLS on `photos` table
    - SELECT policy: anyone can view photos (public gallery)
    - INSERT policy: only authenticated admin can upload
    - UPDATE policy: only authenticated admin can update
    - DELETE policy: only authenticated admin can delete
*/

-- Create photos table
CREATE TABLE IF NOT EXISTS photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  thumbnail_url text,
  caption text DEFAULT '',
  is_video boolean DEFAULT false,
  file_size bigint DEFAULT 0,
  mime_type text DEFAULT 'image/jpeg',
  created_at timestamptz DEFAULT now(),
  uploaded_by uuid REFERENCES auth.users(id)
);

-- Create index for sorting by newest first
CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos (created_at DESC);

-- Enable RLS
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- Anyone can view photos (public gallery for wedding guests)
CREATE POLICY "Anyone can view photos"
  ON photos FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only authenticated users can insert photos
CREATE POLICY "Authenticated users can upload photos"
  ON photos FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = uploaded_by);

-- Only authenticated users can update photos
CREATE POLICY "Authenticated users can update photos"
  ON photos FOR UPDATE
  TO authenticated
  USING (auth.uid() = uploaded_by)
  WITH CHECK (auth.uid() = uploaded_by);

-- Only authenticated users can delete photos
CREATE POLICY "Authenticated users can delete photos"
  ON photos FOR DELETE
  TO authenticated
  USING (auth.uid() = uploaded_by);

-- Insert storage bucket for wedding photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('wedding-photos', 'wedding-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: anyone can view, only authenticated can upload/delete
CREATE POLICY "Anyone can view wedding photos"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'wedding-photos');

CREATE POLICY "Authenticated users can upload wedding photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'wedding-photos');

CREATE POLICY "Authenticated users can update wedding photos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'wedding-photos');

CREATE POLICY "Authenticated users can delete wedding photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'wedding-photos');
