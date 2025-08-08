/**
 * useTypingRace Hook - Core typing race logic with Supabase Realtime
 *
 * This hook manages the entire typing race state and real-time multiplayer functionality.
 *
 * Key responsibilities:
 * - Player identity and session management  }, [playerId, playerName, input, correctChars, totalKeysPressed, wpm, accuracy]);
 * - Real-time presence tracking via Supabase
 * - Deterministic round synchronization across all players
 * - Live metrics calculation (WPM, accuracy)
 * - Input handling and character validation
 *
 * Architecture:
 * - Uses Supabase Presence API for real-time player tracking
 * - Deterministic timing ensures all players see same sentence simultaneously
 * - Round duration: 30 seconds, sentences rotate automatically
 * - Metrics update in real-time as user types
 *
 * AI-implemented components:
 * - Supabase Realtime integration and presence management
 * - Round synchronization logic
 * - Real-time state broadcasting
 * - Error handling and loading states
 *
 * User-implemented components:
 * - Metrics calculation (WPM, accuracy)
 * - UI integration and input handling
 * - Type definitions and component structure
 */

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { calculateAccuracy, calculateWpm, diffSentence } from "@/lib/metrics";
import { supabase } from "@/lib/supabaseClient";
import { SENTENCES } from "@/data/sentences";
import type { LivePlayerStats, RoundInfo, DiffSegment } from "@/types";

interface TypingRaceState {
  sentence: string;
  input: string;
  setInput: (v: string) => void;
  segments: DiffSegment[];
  wpm: number;
  accuracy: number;
  correctChars: number;
  timeLeftMs: number;
  players: Record<string, LivePlayerStats>;
  playerName: string | null;
  sessionId: string;
  ready: boolean;
  loading: boolean;
  error: string | null;
  // Player stats persistence
  playerStats: {
    totalGames: number;
    avgWpm: number;
    avgAccuracy: number;
    bestWpm: number;
    bestAccuracy: number;
  } | null;
}

const ROUND_MS = 30_000;
const CHANNEL = "typing-room";

export function useTypingRace(): TypingRaceState {
  // Identity management
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState<string | null>(null);
  const [sessionId] = useState(() => crypto.randomUUID());

  // Game state
  const [round, setRound] = useState<RoundInfo | null>(null);
  const [sentence, setSentence] = useState("");
  const [input, setInput] = useState("");
  const [now, setNow] = useState(Date.now());

  // Metrics (calculated by user-implemented functions)
  const [correctChars, setCorrectChars] = useState(0);
  const [totalKeysPressed, setTotalKeysPressed] = useState(0); // Track all keystrokes
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(1);
  const previousInputRef = useRef<string>("");

  // Player stats persistence (Supabase database)
  const [playerStats, setPlayerStats] = useState<{
    totalGames: number;
    avgWpm: number;
    avgAccuracy: number;
    bestWpm: number;
    bestAccuracy: number;
  } | null>(null);
  const [roundCompleted, setRoundCompleted] = useState(false);

  // Realtime players (managed by AI-implemented Supabase logic)
  const [players, setPlayers] = useState<Record<string, LivePlayerStats>>({});
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Status
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize player identity
  useEffect(() => {
    try {
      const id = crypto.randomUUID();
      const name = `Player-${Math.floor(Math.random() * 999)}`;
      setPlayerId(id);
      setPlayerName(name);
      setLoading(false);
    } catch {
      setError("Failed to initialize player");
      setLoading(false);
    }
  }, []);

  // Clock timer for round synchronization
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  // Update metrics when typing changes (uses user-implemented functions)
  useEffect(() => {
    if (!round) return;
    const elapsed = Date.now() - round.startedAt;
    setWpm(calculateWpm(correctChars, elapsed));
    setAccuracy(calculateAccuracy(correctChars, totalKeysPressed));
  }, [correctChars, totalKeysPressed, round]);

  /**
   * Supabase Realtime Integration (AI-implemented)
   *
   * This effect manages:
   * - Presence channel subscription
   * - Real-time player tracking
   * - Live stats broadcasting
   * - Connection state management
   */
  useEffect(() => {
    if (!playerId || !playerName) return;

    const ch = supabase.channel(CHANNEL, {
      config: { presence: { key: sessionId } },
    });
    channelRef.current = ch;

    ch.on("presence", { event: "sync" }, () => {
      type PresenceEntry = {
        name?: string;
        currentInput?: string;
        correctChars?: number;
        totalKeysPressed?: number;
        wpm?: number;
        accuracy?: number;
        updatedAt?: number;
      };

      const raw = ch.presenceState() as Record<string, PresenceEntry[]>;
      const next: Record<string, LivePlayerStats> = {};

      Object.keys(raw).forEach((id) => {
        const last = raw[id][raw[id].length - 1] || {};
        next[id] = {
          playerId: id,
          name: last.name || id,
          currentInput: last.currentInput || "",
          correctChars: last.correctChars || 0,
          totalKeysPressed: last.totalKeysPressed || 0,
          wpm: last.wpm || 0,
          accuracy: last.accuracy || 1,
          updatedAt: last.updatedAt || Date.now(),
        };
      });

      setPlayers(next);
    }).subscribe((status) => {
      if (status === "SUBSCRIBED") {
        ch.track({
          name: playerName,
          currentInput: input,
          correctChars,
          totalKeysPressed,
          wpm,
          accuracy,
          updatedAt: Date.now(),
        });
      }
    });

    return () => {
      supabase.removeChannel(ch);
    };
  }, [
    playerId,
    playerName,
    sessionId,
    input,
    correctChars,
    totalKeysPressed,
    wpm,
    accuracy,
  ]);

  /**
   * Deterministic Round Management (AI-implemented)
   *
   * Ensures all players see the same sentence at the same time
   * by using wall clock time to determine current round.
   */
  useEffect(() => {
    const roundIndex = Math.floor(Date.now() / ROUND_MS);
    const startedAt = roundIndex * ROUND_MS;
    const endsAt = startedAt + ROUND_MS;

    // Choose sentence based on round index for deterministic selection
    const chosenSentence = SENTENCES[roundIndex % SENTENCES.length];

    const currentRound: RoundInfo = {
      id: `round-${roundIndex}`,
      sentence: chosenSentence,
      startedAt,
      durationMs: ROUND_MS,
      endsAt,
    };

    // Only update if it's a new round to prevent unnecessary resets
    if (!round || round.id !== currentRound.id) {
      setRound(currentRound);
      setSentence(chosenSentence);
      setInput("");
      setCorrectChars(0);
      setTotalKeysPressed(0);
      setWpm(0);
      setAccuracy(1);
      previousInputRef.current = "";
    }
  }, [now, round]);

  /**
   * Periodic Presence Updates (AI-implemented)
   *
   * Broadcasts current player state to other players
   * at regular intervals for smooth real-time experience.
   */
  useEffect(() => {
    const timer = setInterval(() => {
      if (!channelRef.current || !playerId || !playerName) return;

      channelRef.current.track({
        name: playerName,
        currentInput: input,
        correctChars,
        totalKeysPressed,
        wpm,
        accuracy,
        updatedAt: Date.now(),
      });
    }, 800);

    return () => clearInterval(timer);
  }, [
    playerId,
    playerName,
    input,
    correctChars,
    totalKeysPressed,
    wpm,
    accuracy,
  ]);

  /**
   * Player Stats Persistence (Supabase Database)
   *
   * Load player statistics when player identity is established
   */
  useEffect(() => {
    if (!playerId || !playerName) return;

    const loadPlayerStats = async () => {
      try {
        const { data, error } = await supabase
          .from("player_stats")
          .select("*")
          .eq("player_id", playerId)
          .single();

        if (error && error.code !== "PGRST116") {
          // PGRST116 = no rows found
          console.warn("Error loading player stats:", error);
          return;
        }

        if (data) {
          setPlayerStats({
            totalGames: data.total_games || 0,
            avgWpm: data.avg_wpm || 0,
            avgAccuracy: data.avg_accuracy || 1,
            bestWpm: data.best_wpm || 0,
            bestAccuracy: data.best_accuracy || 1,
          });
        }
      } catch (err) {
        console.warn("Failed to load player stats:", err);
      }
    };

    loadPlayerStats();
  }, [playerId, playerName]);

  /**
   * Save Round Results to Database
   *
   * Saves game results when round completes and player has typed something
   */
  const saveRoundResult = useCallback(async () => {
    if (!playerId || !playerName || !round || totalKeysPressed === 0) return;

    try {
      const sentenceIndex = SENTENCES.indexOf(round.sentence);

      const { error } = await supabase.from("player_results").insert({
        player_id: playerId,
        player_name: playerName,
        wpm: Math.round(wpm),
        accuracy: accuracy,
        correct_chars: correctChars,
        total_keys_pressed: totalKeysPressed,
        sentence_id: sentenceIndex >= 0 ? sentenceIndex : 0,
        session_id: sessionId,
      });

      if (error) {
        console.warn("Error saving round result:", error);
      } else {
        // Refresh player stats after saving
        const { data } = await supabase
          .from("player_stats")
          .select("*")
          .eq("player_id", playerId)
          .single();

        if (data) {
          setPlayerStats({
            totalGames: data.total_games || 0,
            avgWpm: data.avg_wpm || 0,
            avgAccuracy: data.avg_accuracy || 1,
            bestWpm: data.best_wpm || 0,
            bestAccuracy: data.best_accuracy || 1,
          });
        }
      }
    } catch (err) {
      console.warn("Failed to save round result:", err);
    }
  }, [
    playerId,
    playerName,
    round,
    totalKeysPressed,
    wpm,
    accuracy,
    correctChars,
    sessionId,
  ]);

  /**
   * Round Completion Detection
   *
   * Detects when a round ends and saves results if player participated
   */
  useEffect(() => {
    if (!round) return;

    const timeLeft = round.endsAt - now;

    // Round just ended
    if (timeLeft <= 0 && !roundCompleted && totalKeysPressed > 0) {
      setRoundCompleted(true);
      saveRoundResult();
    }

    // New round started - reset completion flag
    if (timeLeft > 0 && roundCompleted) {
      setRoundCompleted(false);
    }
  }, [round, now, roundCompleted, totalKeysPressed, saveRoundResult]);

  /**
   * Input Handler with Character Validation (User-implemented logic)
   *
   * Processes user input and calculates metrics in real-time.
   * Tracks all keystrokes for accurate accuracy calculation.
   */
  function setInputAndMetrics(val: string) {
    if (round && val.length > round.sentence.length) return;

    const previousInput = previousInputRef.current;
    previousInputRef.current = val;

    // Count keystrokes: if length increased, user typed; if decreased, user deleted but we still count the original keystroke
    if (val.length > previousInput.length) {
      // User typed new characters
      const newChars = val.length - previousInput.length;
      setTotalKeysPressed((prev) => prev + newChars);
    }
    // Note: We don't subtract when user deletes - those keystrokes already happened

    setInput(val);

    // Calculate correct characters by comparing with target sentence
    let correct = 0;
    for (let i = 0; i < val.length; i++) {
      if (round?.sentence[i] === val[i]) correct++;
    }

    setCorrectChars(correct);
  }

  // Calculate derived state
  const timeLeftMs = round ? Math.max(0, round.endsAt - now) : 0;
  const segments = diffSentence(sentence, input);

  return {
    sentence,
    input,
    setInput: setInputAndMetrics,
    segments,
    wpm,
    accuracy,
    correctChars,
    timeLeftMs,
    players,
    playerName,
    sessionId,
    ready: !!round && !!playerId,
    loading,
    error,
    playerStats,
  };
}
