import type { DiffSegment } from "@/types";

// User-implemented functions for metrics calculation
export function calculateWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const minutes = elapsedMs / (1000 * 60);
  const words = correctChars / 5; // Standard: 5 characters = 1 word
  return Math.round(words / minutes);
}

export function calculateAccuracy(
  correctChars: number,
  totalKeysPressed: number
): number {
  if (totalKeysPressed === 0) return 1;
  return correctChars / totalKeysPressed;
}

// AI-implemented function for text diffing and visual feedback
export function diffSentence(target: string, input: string): DiffSegment[] {
  const segments: DiffSegment[] = [];
  let i = 0;

  // Process typed characters
  while (i < input.length) {
    const isCorrect = target[i] === input[i];
    let j = i;

    // Group consecutive characters with same status
    while (j < input.length && (target[j] === input[j]) === isCorrect) {
      j++;
    }

    segments.push({
      text: input.slice(i, j),
      status: isCorrect ? "correct" : "incorrect",
    });

    i = j;
  }

  // Add remaining untyped characters
  if (i < target.length) {
    segments.push({
      text: target.slice(i),
      status: "pending",
    });
  }

  return segments;
}
