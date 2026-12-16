import { keywordTerms } from "@/lib/config/keywordTerms";
import { highlightKeywords } from "@/lib/highlightKeywords";

type HighlightProps = {
  text: string;
};

export const Highlight = ({ text }: HighlightProps) => (
  <>
    {highlightKeywords(text, keywordTerms).map((piece, pieceIndex) =>
      piece.isKeyword ? (
        <span key={pieceIndex} className="keyword">
          {piece.text}
        </span>
      ) : (
        piece.text
      ),
    )}
  </>
);
