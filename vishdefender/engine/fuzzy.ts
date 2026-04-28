// Simple Levenshtein distance for fuzzy matching
export function getLevenshteinDistance(a: string, b: string): number {
  const matrix = [];

  // increment along the first column of each row
  let i;
  for (i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  // increment each column in the first row
  let j;
  for (j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  // Fill in the rest of the matrix
  for (i = 1; i <= b.length; i++) {
    for (j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1
          )
        ); // deletion
      }
    }
  }

  return matrix[b.length][a.length];
}

export function fuzzyMatch(text: string, target: string, maxDistance: number = 2): boolean {
  const normalizedText = text.toLowerCase();
  const normalizedTarget = target.toLowerCase();
  
  // Exact match fast path
  if (normalizedText.includes(normalizedTarget)) {
    return true;
  }

  // Basic word-level fuzzy match
  const words = normalizedText.split(/[\s,.-]+/);
  const targetWords = normalizedTarget.split(/[\s,.-]+/);
  
  // If single word target
  if (targetWords.length === 1) {
    for (const word of words) {
      if (Math.abs(word.length - normalizedTarget.length) <= maxDistance) {
        if (getLevenshteinDistance(word, normalizedTarget) <= maxDistance) {
          return true;
        }
      }
    }
  } else {
    // Multi-word target matching is more complex, keeping simple for MVP
    // A sliding window approach over words
    for (let i = 0; i <= words.length - targetWords.length; i++) {
      let totalDistance = 0;
      for (let j = 0; j < targetWords.length; j++) {
        totalDistance += getLevenshteinDistance(words[i + j], targetWords[j]);
      }
      if (totalDistance <= maxDistance * targetWords.length) {
        return true;
      }
    }
  }
  
  return false;
}
