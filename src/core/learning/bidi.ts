export interface TextSegment {
  text: string;
  dir: 'rtl' | 'ltr' | 'neutral';
}

const LTR_ISOLATE_START = '\u2066'; // LRI
const ISOLATE_END = '\u2069'; // PDI

/**
 * Wraps embedded Latin/English spans inside a Hebrew RTL sentence with
 * Unicode LRI/PDI directional isolates so punctuation and word order render cleanly
 * in both HTML/plain-text emails and DOM text.
 */
export function formatMixedBidiText(text: string): string {
  return text.replace(/([A-Za-z][A-Za-z0-9'’\- ]*[A-Za-z0-9]|[A-Za-z0-9]+)/g, (match) => {
    const trimmed = match.trim();
    if (!trimmed) return match;
    const leading = match.slice(0, match.indexOf(trimmed));
    const trailing = match.slice(match.indexOf(trimmed) + trimmed.length);
    return `${leading}${LTR_ISOLATE_START}${trimmed}${ISOLATE_END}${trailing}`;
  });
}

/**
 * Splits a mixed Hebrew + English string into typed directional segments
 * so React components can wrap English tokens in an explicit LTR/phonics font span.
 */
export function segmentMixedText(text: string): TextSegment[] {
  const regex = /([A-Za-z][A-Za-z0-9'’\- ]*[A-Za-z0-9]|[A-Za-z]+)/g;
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, match.index),
        dir: 'rtl',
      });
    }
    segments.push({
      text: match[0],
      dir: 'ltr',
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      dir: 'rtl',
    });
  }

  return segments.length > 0 ? segments : [{ text, dir: 'rtl' }];
}
