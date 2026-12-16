export type TextPiece = {
  text: string;
  isKeyword: boolean;
};

const escapeRegex = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const highlightKeywords = (text: string, terms: string[]): TextPiece[] => {
  const usableTerms = terms.filter((term) => term.trim() !== "");
  if (usableTerms.length === 0) return text ? [{ text, isKeyword: false }] : [];

  // Longest first, so "JavaScript" wins over "Java".
  const longestFirst = [...usableTerms].sort((shorter, longer) => longer.length - shorter.length);
  const pattern = longestFirst.map(escapeRegex).join("|");
  // The capture group makes split() keep the matches, at every odd index.
  const matcher = new RegExp(`(?<!\\w)(${pattern})(?!\\w)`, "gi");

  return text
    .split(matcher)
    .map((piece, pieceIndex) => ({ text: piece, isKeyword: pieceIndex % 2 === 1 }))
    .filter((piece) => piece.text !== "");
};
