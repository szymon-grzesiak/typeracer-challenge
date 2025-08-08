export const SENTENCES = [
  "The quick brown fox jumps over the lazy dog.",
  "Typing speed improves with deliberate daily practice.",
  "Real time collaboration can be challenging yet fun.",
  "JavaScript powers interactive web applications everywhere.",
  "Measure accuracy before focusing only on raw speed.",
  "Programming requires patience, practice, and persistence.",
  "Web development keeps evolving with new technologies.",
  "Clean code is written for humans to read and understand.",
];

export function getRandomSentence(previousSentence?: string): string {
  const availableSentences = SENTENCES.filter((s) => s !== previousSentence);
  if (availableSentences.length === 0) return SENTENCES[0];
  return availableSentences[
    Math.floor(Math.random() * availableSentences.length)
  ];
}
