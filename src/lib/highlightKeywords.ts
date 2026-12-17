export type TextPiece = {
  text: string;
  isKeyword: boolean;
};
// Regex = "Regular Expression"
// Characters a regex reads as commands instead of letters.
const specialCharacters = ".*+?^${}()|[]\\";

// Puts a "\" before each special character, so "Next.js" is searched as "Next\.js".
const escapeRegex = (term: string): string =>
  [...term]
    .map((character) => (specialCharacters.includes(character) ? `\\${character}` : character))
    .join("");

/**
 * Cuts `text` into pieces and flags the ones that match a keyword.
 * Matches whole words and ignores case, so "react" matches but "Reactive" does not.
 * Returns plain pieces, never HTML, so the caller decides how to render them.
 */
export const highlightKeywords = (text: string, terms: string[]): TextPiece[] => {
  // Longest first, so "REST API" wins over "REST" in the pattern.
  const longestFirst = terms
    .filter((term) => term.trim() !== "")
    .sort((termA, termB) => termB.length - termA.length);

  if (longestFirst.length === 0) return text ? [{ text, isKeyword: false }] : [];

  const pattern = longestFirst.map(escapeRegex).join("|");
  const matcher = new RegExp(`(?<!\\w)(${pattern})(?!\\w)`, "i");

  // Splitting on a capture group keeps the matches, and they land on the odd positions.
  return text
    .split(matcher)
    .map((piece, pieceIndex) => ({ text: piece, isKeyword: pieceIndex % 2 === 1 }))
    .filter((piece) => piece.text !== "");
};
