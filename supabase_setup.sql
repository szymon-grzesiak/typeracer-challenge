-- TypeRacer Player Results Table
-- Run this SQL in your Supabase SQL Editor to create the necessary table

CREATE TABLE IF NOT EXISTS player_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  wpm INTEGER NOT NULL,
  accuracy DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
  correct_chars INTEGER NOT NULL,
  total_keys_pressed INTEGER NOT NULL,
  sentence_id INTEGER NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_id TEXT NOT NULL
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_player_results_player_id ON player_results(player_id);
CREATE INDEX IF NOT EXISTS idx_player_results_completed_at ON player_results(completed_at);

-- RLS (Row Level Security) - Optional but recommended
-- ALTER TABLE player_results ENABLE ROW LEVEL SECURITY;

-- View for player statistics
CREATE OR REPLACE VIEW player_stats AS
SELECT 
  player_id,
  player_name,
  COUNT(*) as total_games,
  AVG(wpm)::INTEGER as avg_wpm,
  AVG(accuracy)::DECIMAL(5,4) as avg_accuracy,
  MAX(wpm) as best_wpm,
  MAX(accuracy) as best_accuracy,
  MAX(completed_at) as last_played
FROM player_results 
GROUP BY player_id, player_name;
