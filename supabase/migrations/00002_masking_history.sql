CREATE TABLE IF NOT EXISTS masking_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title TEXT NOT NULL,
  strength TEXT NOT NULL DEFAULT 'balanced',
  original_image_url TEXT,
  original_image_path TEXT,
  masked_image_url TEXT,
  masked_image_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_masking_history_user_id ON masking_history(user_id);
CREATE INDEX IF NOT EXISTS idx_masking_history_created_at ON masking_history(created_at DESC);

ALTER TABLE masking_history ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can view own masking history" ON masking_history FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can insert own masking history" ON masking_history FOR INSERT WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can delete own masking history" ON masking_history FOR DELETE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
