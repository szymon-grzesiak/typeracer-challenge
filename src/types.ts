export interface RoundInfo {
  id: string;
  sentence: string;
  startedAt: number;
  durationMs: number;
  endsAt: number;
}

export interface LivePlayerStats {
  playerId: string;
  name: string;
  currentInput: string;
  correctChars: number;
  totalKeysPressed: number;
  wpm: number;
  accuracy: number;
  updatedAt: number;
}

export interface DiffSegment {
  text: string;
  status: "correct" | "incorrect" | "pending";
}
