export interface TitleLayout {
  lines: string[];
  fontSize: number;
  /** Baseline of each line, measured from the top of the card half */
  lineY: number[];
}

/** Cards are 500 wide, so this keeps titles 30 clear of each trimmed edge. */
export const TITLE_MAX_WIDTH = 440;

const MIN_ONE_LINE_SIZE = 44;
const HYPHEN_BREAK_BELOW = 36;

// Title area is the space above the white box, which starts at y=140
const LINE_STYLES = [
  { maxSize: 54, lineY: [90] },
  { maxSize: 44, lineY: [65, 110] },
  { maxSize: 36, lineY: [54, 90, 126] },
];

/** Every way to split the parts into the given number of lines. */
function splitInto(parts: string[], lineCount: number): string[][] {
  if (lineCount === 1) return [[parts.join("").trim()]];
  const results: string[][] = [];
  for (let i = 1; i <= parts.length - lineCount + 1; i++) {
    const first = parts.slice(0, i).join("").trim();
    for (const rest of splitInto(parts.slice(i), lineCount - 1)) {
      results.push([first, ...rest]);
    }
  }
  return results;
}

/**
 * Picks the line breaks and font size that keep a title readable and clear of
 * the card edge. `measure` returns the width of the text at 1px font size.
 */
export function layoutTitle(
  text: string,
  measure: (text: string) => number,
): TitleLayout {
  const best = (parts: string[], lineCount: number): TitleLayout | null => {
    if (parts.length < lineCount) return null;
    const { maxSize, lineY } = LINE_STYLES[lineCount - 1];
    const widest = (lines: string[]) => Math.max(...lines.map(measure));
    const lines = splitInto(parts, lineCount).reduce((a, b) =>
      widest(b) < widest(a) ? b : a,
    );
    const fontSize = Math.min(
      maxSize,
      Math.floor(TITLE_MAX_WIDTH / widest(lines)),
    );
    return { lines, fontSize, lineY };
  };

  // Never start a line with "&"
  const words = text.split(/(?<= )(?!& )/);
  const oneLine = best(words, 1)!;
  // Titles of three or more words always wrap, as on the existing cards
  if (words.length < 3 && oneLine.fontSize >= MIN_ONE_LINE_SIZE) return oneLine;

  const largest = (parts: string[], start: TitleLayout) =>
    [best(parts, 2), best(parts, 3)].reduce<TitleLayout>(
      (a, b) => (b && b.fontSize > a.fontSize ? b : a),
      start,
    );

  const wrapped = largest(words, best(words, 2) ?? oneLine);
  if (wrapped.fontSize >= HYPHEN_BREAK_BELOW) return wrapped;
  return largest(text.split(/(?<=[ -])/), wrapped);
}
