import React, { useMemo } from 'react';
import katex from 'katex';

interface InlineMathProps {
  math: string;
  className?: string;
}

export const InlineMath: React.FC<InlineMathProps> = React.memo(({ math, className = '' }) => {
  const html = useMemo(() => {
    return katex.renderToString(math, {
      displayMode: false,
      throwOnError: false,
      strict: false,
    });
  }, [math]);

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center justify-center leading-none ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

InlineMath.displayName = 'InlineMath';

interface Segment {
  type: 'text' | 'inline-math' | 'display-math';
  content: string;
}

/**
 * Splits a single logical line into plain text, inline math ($...$), and display math ($$...$$).
 * Operating line-by-line ensures an unmatched `$` in OCR data never corrupts subsequent lines.
 */
function tokenizeLine(line: string): Segment[] {
  let normalized = line;
  const unescapedDollars = normalized.match(/(?<!\\)\$/g);
  if (unescapedDollars && unescapedDollars.length % 2 === 1) {
    if (normalized.trim().endsWith('$') && /\\[a-zA-Z]+|[_^]/.test(normalized)) {
      normalized = `$${normalized}`;
    } else {
      const lastIdx = normalized.lastIndexOf('$');
      if (lastIdx !== -1) {
        normalized = normalized.slice(0, lastIdx) + normalized.slice(lastIdx + 1);
      }
    }
  }

  const segments: Segment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\])+\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: normalized.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        type: 'display-math',
        content: token.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        type: 'inline-math',
        content: token.slice(1, -1).trim(),
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    segments.push({
      type: 'text',
      content: normalized.slice(lastIndex),
    });
  }

  return segments;
}

/**
 * Inserts line breaks before numbered/lettered question parts outside math blocks
 * when OCR data placed multiple parts on one line (e.g. "1) أ) ... ب) ..."),
 * while keeping combined prefixes like "1) أ)" or "(I) 1)" together.
 */
function splitQuestionMarkersInLine(line: string): string[] {
  // Split only outside $...$ math expressions
  const parts: string[] = [];
  let inMath = false;
  let buf = '';

  const isQuestionPrefixOnly = (s: string) =>
    /^(?:(?:\((?:I|II|III|IV)\)|[1-9]\)|[1-9]\.|[أبجدهـ]\)|[أبجدهـ]\.|[أبجدهـ]-)\s*)+$/.test(
      s.trim()
    );

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '$' && line[i - 1] !== '\\') {
      inMath = !inMath;
      buf += ch;
      continue;
    }

    if (!inMath && i > 0) {
      const rest = line.slice(i);
      const prevChar = line[i - 1];
      const precededByBoundary = /\s/.test(prevChar);

      if (precededByBoundary) {
        const markerMatch = rest.match(
          /^(?:(\((?:I|II|III|IV)\)(?:\s|$))|(\((?:I|II|III|IV)(?=\s))|([1-9]\)(?=\s))|([أبجدهـ](?:ـ)?\)(?=\s))|([أبجدهـ](?:ـ)?-(?=\s))|(?:^-\s))/
        );

        if (markerMatch && buf.trim().length > 0 && !isQuestionPrefixOnly(buf)) {
          parts.push(buf.trim());
          buf = ch;
          continue;
        }
      }
    }

    buf += ch;
  }

  if (buf.trim().length > 0) {
    parts.push(buf.trim());
  }

  return parts;
}

/**
 * Splits raw LaTeX prose by explicit newlines, outside-math `\\` line breaks,
 * and inline numbered/lettered question markers so statements and solutions
 * never appear as a single squashed paragraph.
 */
function splitProseLines(raw: string): string[] {
  const initialLines: string[] = [];
  let current = '';
  let inMath = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '$' && raw[i - 1] !== '\\') {
      inMath = !inMath;
      current += ch;
      continue;
    }
    if (!inMath && ch === '\\' && raw[i + 1] === '\\') {
      initialLines.push(current);
      current = '';
      i += 1;
      continue;
    }
    if (ch === '\n') {
      initialLines.push(current);
      current = '';
      continue;
    }
    current += ch;
  }

  if (current.length > 0) {
    initialLines.push(current);
  }

  const expanded: string[] = [];
  for (const line of initialLines) {
    const trimmed = line.trim();
    if (!trimmed) {
      expanded.push('');
      continue;
    }
    const subLines = splitQuestionMarkersInLine(trimmed);
    expanded.push(...subLines);
  }

  return expanded;
}

function renderKatexHtml(tex: string, displayMode: boolean): string {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: false,
  });
}

interface LatexTextProps {
  text: string;
  className?: string;
  inlineOnly?: boolean;
}

export const LatexText: React.FC<LatexTextProps> = React.memo(
  ({ text, className = '', inlineOnly = false }) => {
    const lines = useMemo(() => {
      if (inlineOnly) {
        return [tokenizeLine(text)];
      }
      return splitProseLines(text).map((line) => tokenizeLine(line));
    }, [text, inlineOnly]);

    if (inlineOnly) {
      return (
        <span className={className}>
          {lines[0].map((seg, idx) => {
            if (seg.type === 'text') {
              return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
            }
            return (
              <span
                key={idx}
                dir="ltr"
                className="katex-inline"
                dangerouslySetInnerHTML={{
                  __html: renderKatexHtml(seg.content, false),
                }}
              />
            );
          })}
        </span>
      );
    }

    return (
      <div className={`space-y-3 whitespace-pre-line ${className}`}>
        {lines.map((segments, lineIdx) => {
          if (segments.length === 0 || (segments.length === 1 && segments[0].content === '')) {
            return <div key={lineIdx} className="h-1" aria-hidden="true" />;
          }

          return (
            <p key={lineIdx} className="leading-[1.85] text-pretty">
              {segments.map((seg, segIdx) => {
                if (seg.type === 'text') {
                  return <React.Fragment key={segIdx}>{seg.content}</React.Fragment>;
                }
                if (seg.type === 'display-math') {
                  return (
                    <span
                      key={segIdx}
                      dir="ltr"
                      className="katex-display-block block"
                      dangerouslySetInnerHTML={{
                        __html: renderKatexHtml(seg.content, true),
                      }}
                    />
                  );
                }
                return (
                  <span
                    key={segIdx}
                    dir="ltr"
                    className="katex-inline"
                    dangerouslySetInnerHTML={{
                      __html: renderKatexHtml(seg.content, false),
                    }}
                  />
                );
              })}
            </p>
          );
        })}
      </div>
    );
  }
);

LatexText.displayName = 'LatexText';
