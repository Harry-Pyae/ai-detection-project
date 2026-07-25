-- ============================================================
-- Migration: 00003_masking_storage
-- Bucket: masking-images
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('masking-images', 'masking-images', true)
ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN
  CREATE POLICY "Masking images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'masking-images');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can upload masking images" ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'masking-images' AND auth.role() = 'authenticated' AND (storage.foldername(name))[1] = auth.uid()::text
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can delete own masking images" ON storage.objects FOR DELETE USING (
    bucket_id = 'masking-images' AND auth.role() = 'authenticated' AND (storage.foldername(name))[1] = auth.uid()::text
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can update own masking images" ON storage.objects FOR UPDATE USING (
    bucket_id = 'masking-images' AND auth.role() = 'authenticated' AND (storage.foldername(name))[1] = auth.uid()::text
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
