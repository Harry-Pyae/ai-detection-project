DO $$ BEGIN
  CREATE POLICY "All authenticated users can view quiz history for leaderboard" ON quiz_history
    FOR SELECT
    USING (auth.role() = 'authenticated');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
