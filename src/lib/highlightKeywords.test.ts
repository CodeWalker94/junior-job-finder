import { expect, test } from "vitest";
import { highlightKeywords } from "./highlightKeywords";

test("marks a term inside a sentence", () => {
  expect(highlightKeywords("We use React daily", ["React"])).toEqual([
    { text: "We use ", isKeyword: false },
    { text: "React", isKeyword: true },
    { text: " daily", isKeyword: false },
  ]);
});

test("no terms: returns the whole text as one plain piece", () => {
  expect(highlightKeywords("abc", [])).toEqual([{ text: "abc", isKeyword: false }]);
});

test("empty text: returns an empty list", () => {
  expect(highlightKeywords("", ["React"])).toEqual([]);
});

test("a keyword at the very start and at the very end", () => {
  expect(highlightKeywords("React and React", ["React"])).toEqual([
    { text: "React", isKeyword: true },
    { text: " and ", isKeyword: false },
    { text: "React", isKeyword: true },
  ]);
});

test("ignores case but keeps the original capitalisation", () => {
  expect(highlightKeywords("We use react", ["React"])).toEqual([
    { text: "We use ", isKeyword: false },
    { text: "react", isKeyword: true },
  ]);
});

test("whole words only: Reactive does not match React", () => {
  expect(highlightKeywords("Reactive apps", ["React"])).toEqual([
    { text: "Reactive apps", isKeyword: false },
  ]);
});

test("longest term wins: REST API beats REST", () => {
  expect(highlightKeywords("REST API work", ["REST", "REST API"])).toEqual([
    { text: "REST API", isKeyword: true },
    { text: " work", isKeyword: false },
  ]);
});

test("special characters are plain: Next.js does not match NextXjs", () => {
  expect(highlightKeywords("NextXjs and Next.js", ["Next.js"])).toEqual([
    { text: "NextXjs and ", isKeyword: false },
    { text: "Next.js", isKeyword: true },
  ]);
});

test("special characters are plain: C++ does not crash", () => {
  expect(highlightKeywords("C++ dev", ["C++"])).toEqual([
    { text: "C++", isKeyword: true },
    { text: " dev", isKeyword: false },
  ]);
});
