import { Reporter } from 'htmlhint';
import { Rule } from 'htmlhint/types';

/** One text edit, in absolute document offsets: replace [from, to) with `insert`. */
export type Change = { from: number, to: number, insert: string };

/** A safe, mechanical fix for one hint: what it does, and the edits that do it. */
export type Fix = { title: string, changes: Change[] };

type Report = {
    type?: 'error' | 'warning',
    message: string,
    from: number,
    to: number,
    /** Several stretches to underline, when the problem is more than one place (absolute offsets). */
    ranges?: { from: number, to: number }[],
    fix?: Fix
};

let cachedHtml: string | undefined;
let cachedStarts: number[] = [];

/** The offsets where each line of `html` starts. */
function lineStarts(html: string): number[] {
    if(html !== cachedHtml) {
        cachedHtml = html;
        cachedStarts = [ 0 ];

        for(let i = 0; i < html.length; i++) {
            if(html[i] === '\n') {
                cachedStarts.push(i + 1);
            }
        }
    }

    return cachedStarts;
}

/** The 1-based line and column of an absolute offset. */
export function position(html: string, offset: number): { line: number, col: number } {
    const starts = lineStarts(html);
    let lo = 0, hi = starts.length - 1;

    while(lo < hi) {
        const mid = (lo + hi + 1) >> 1;

        if(starts[mid] <= offset) {
            lo = mid;
        }
        else {
            hi = mid - 1;
        }
    }

    return { line: lo + 1, col: offset - starts[lo] + 1 };
}

/**
 * Reports a hint located by absolute offsets. `raw` is exactly the text between
 * them, so an editor underlines just the problem (from + raw.length), and the
 * optional fix rides along on the hint.
 */
export function report(reporter: Reporter, rule: Rule, { type = 'error', message, from, to, ranges, fix }: Report): void {
    const html: string = (reporter as unknown as { html: string }).html;

    // A fix that only removes text: the underline is exactly what goes
    // (whole <title>…</title>, whole rule), less the whitespace around it.
    // A fix that removes several stretches underlines each one (`ranges`),
    // and the hint itself sits at the first.
    if(!ranges && fix?.changes.length && fix.changes.every(change => change.insert === '')) {
        const trimmed = [ ...fix.changes ]
            .sort((a, b) => a.from - b.from)
            .map(change => {
                let start = change.from, end = change.to;

                while(start < end && /\s/.test(html[start])) {
                    start++;
                }

                while(end > start && /\s/.test(html[end - 1])) {
                    end--;
                }

                return { from: start, to: end };
            })
            .filter(range => range.to > range.from);

        if(trimmed.length) {
            from = trimmed[0].from;
            to = trimmed[0].to;

            if(trimmed.length > 1) {
                ranges = trimmed;
            }
        }
    }

    const { line, col } = position(html, from);
    const messages = (reporter as unknown as { messages: object[] }).messages;
    const count = messages.length;

    reporter[type === 'error' ? 'error' : 'warn'](message, line, col, rule, html.slice(from, Math.max(from, to)));

    if(messages.length > count) {
        const message = messages[messages.length - 1] as { fix?: Fix, ranges?: { from: number, to: number }[] };

        if(fix) {
            message.fix = fix;
        }

        if(ranges) {
            message.ranges = ranges;
        }
    }
}

/**
 * The range that deletes [from, to) cleanly: whole lines when the text sits on
 * lines of its own (indent and line break included), otherwise the text and the
 * spaces that trail it.
 */
export function removal(text: string, from: number, to: number): { from: number, to: number } {
    let start = from;

    while(start > 0 && (text[start - 1] === ' ' || text[start - 1] === '\t')) {
        start--;
    }

    let end = to;

    while(end < text.length && (text[end] === ' ' || text[end] === '\t')) {
        end++;
    }

    const ownLines = (start === 0 || text[start - 1] === '\n') && (end === text.length || text[end] === '\n' || text[end] === '\r');

    if(ownLines) {
        if(text[end] === '\r') {
            end++;
        }

        if(text[end] === '\n') {
            end++;
        }

        return { from: start, to: end };
    }

    return { from, to: end };
}

/** "line 12", for messages. */
export const onLine = (html: string, offset: number) => `line ${position(html, offset).line}`;
