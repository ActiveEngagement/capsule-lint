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
export function report(reporter: Reporter, rule: Rule, { type = 'error', message, from, to, fix }: Report): void {
    const html: string = (reporter as unknown as { html: string }).html;

    // A fix that only removes text: the underline is exactly what goes
    // (whole <title>…</title>, whole rule), less the whitespace around it.
    if(fix?.changes.length && fix.changes.every(change => change.insert === '')) {
        from = Math.min(...fix.changes.map(change => change.from));
        to = Math.max(...fix.changes.map(change => change.to));

        while(from < to && /\s/.test(html[from])) {
            from++;
        }

        while(to > from && /\s/.test(html[to - 1])) {
            to--;
        }
    }
    const { line, col } = position(html, from);
    const messages = (reporter as unknown as { messages: object[] }).messages;
    const count = messages.length;

    reporter[type === 'error' ? 'error' : 'warn'](message, line, col, rule, html.slice(from, Math.max(from, to)));

    if(fix && messages.length > count) {
        (messages[messages.length - 1] as { fix?: Fix }).fix = fix;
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
