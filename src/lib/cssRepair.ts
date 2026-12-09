import { CssIssue } from './css';
import { Change, Fix } from './report';

type Check = (css: string, base?: number) => CssIssue[];

/** Text being repaired, with the original offset of each of its characters (-1 for inserted ones). */
type Tracked = { text: string, origin: number[] };

/** The changes that don't overlap one taken before them. */
function compatible(changes: Change[]): Change[] {
    const taken: Change[] = [];

    for(const change of changes) {
        if(!taken.some(other => change.from < other.to && other.from < change.to
            || (change.from === change.to && change.from === other.from && other.from === other.to))) {
            taken.push(change);
        }
    }

    return taken;
}

/** `tracked` with the changes made, keeping each character's origin. */
function applyTracked({ text, origin }: Tracked, changes: Change[]): Tracked {
    for(const change of [ ...changes ].sort((a, b) => b.from - a.from)) {
        text = text.slice(0, change.from) + change.insert + text.slice(change.to);
        origin = [ ...origin.slice(0, change.from), ...Array(change.insert.length).fill(-1), ...origin.slice(change.to) ];
    }

    return { text, origin };
}

/** Removes, for each match of `pattern`, the part `part` picks ([start, end) within the match). */
function tidy(tracked: Tracked, pattern: RegExp, part: (match: RegExpExecArray) => [ number, number ]): Tracked {
    const changes: Change[] = [];

    for(const match of tracked.text.matchAll(pattern)) {
        const [ start, end ] = part(match as RegExpExecArray);

        if(end > start) {
            changes.push({ from: match.index! + start, to: match.index! + end, insert: '' });
        }
    }

    return applyTracked(tracked, changes);
}

function repairTracked(css: string, check: Check): Tracked {
    // Offsets are UTF-16 units, as everywhere else.
    let tracked: Tracked = { text: css, origin: Array.from({ length: css.length }, (_, i) => i) };

    for(let pass = 0; pass < 10; pass++) {
        const changes = compatible(check(tracked.text, 0).flatMap(issue => issue.fix?.changes ?? []));
        const next = applyTracked(tracked, changes);

        if(next.text === tracked.text) {
            break;
        }

        tracked = next;
    }

    if(tracked.text === css) {
        return tracked;
    }

    // Tidy the gaps the removed lines leave: no runs of blank lines, and none
    // at the start or before the closing tag's own line.
    tracked = tidy(tracked, /\n[ \t]+(?=\n)/g, match => [ 1, match[0].length ]);
    tracked = tidy(tracked, /\n{3,}/g, match => [ 2, match[0].length ]);
    tracked = tidy(tracked, /^\n+(?=\n)/g, match => [ 0, match[0].length ]);
    tracked = tidy(tracked, /\n+([ \t]*)$/g, match => [ 1, match[0].length - match[1].length ]);

    return tracked;
}

/**
 * The CSS with every problem `check` finds fixed, and every problem those
 * fixes leave behind (an @media emptied by removing its selectors, say)
 * fixed too, so one fix never leads to another. Problems without a safe fix
 * stay.
 */
export function repair(css: string, check: Check): string {
    return repairTracked(css, check).text;
}

/** The [from, to) ranges of `length` characters that `kept` leaves out. */
function removedRanges(length: number, kept: number[]): { from: number, to: number }[] {
    const keep = new Array<boolean>(length).fill(false);

    for(const offset of kept) {
        if(offset >= 0) {
            keep[offset] = true;
        }
    }

    const ranges: { from: number, to: number }[] = [];

    for(let i = 0; i < length; i++) {
        if(!keep[i]) {
            const last = ranges[ranges.length - 1];

            if(last && last.to === i) {
                last.to++;
            }
            else {
                ranges.push({ from: i, to: i + 1 });
            }
        }
    }

    return ranges;
}

/**
 * Several problems in one block of CSS as one, with one fix that repairs the
 * whole block. When the fix only removes CSS, it is one change per removed
 * stretch, so the editor underlines exactly what goes and nothing that stays.
 * One problem stays as it is.
 */
export function group(issues: CssIssue[], css: string, base: number, check: Check, where: string, lines: (offset: number) => number): CssIssue[] {
    if(issues.length < 2) {
        return issues;
    }

    const sorted = [ ...issues ].sort((a, b) => a.from - b.from);
    const first = sorted[0];
    const repaired = repairTracked(css, check);
    const fixed = repaired.text;
    const firstLine = lines(first.from);
    const lastLine = lines(sorted[sorted.length - 1].from);
    const span = firstLine === lastLine ? `line ${firstLine}` : `lines ${firstLine}–${lastLine}`;
    const removesOnly = fixed !== css && !repaired.origin.includes(-1);
    let fix: Fix | undefined;

    if(removesOnly) {
        fix = {
            title: 'Remove Broken CSS',
            changes: removedRanges(css.length, repaired.origin)
                .map(range => ({ from: base + range.from, to: base + range.to, insert: '' }))
        };
    }
    else if(fixed !== css) {
        // Narrow the change to the part that differs, so undo and the
        // editor's diff stay small.
        let start = 0;

        while(start < css.length && start < fixed.length && css[start] === fixed[start]) {
            start++;
        }

        let end = 0;

        while(end < css.length - start && end < fixed.length - start && css[css.length - 1 - end] === fixed[fixed.length - 1 - end]) {
            end++;
        }

        fix = {
            title: 'Fix CSS',
            changes: [ { from: base + start, to: base + css.length - end, insert: fixed.slice(start, fixed.length - end) } ]
        };
    }

    const bareSelectors = sorted.every(issue => /has no \{ \} block/.test(issue.message));
    const emptiesAtRule = removesOnly && fix!.changes.some(change => /@[a-z-]+[^{]*\{/i.test(css.slice(change.from - base, change.to - base)));
    let message: string;

    if(bareSelectors && removesOnly) {
        message = `${sorted.length} selectors in this ${where} (${span}) have no { } block, so they do nothing.`
            + ` Remove Broken CSS deletes only the underlined CSS: those selectors${emptiesAtRule ? ' and the @media they leave empty' : ''}. Every valid rule stays.`;
    }
    else if(bareSelectors) {
        message = `${sorted.length} selectors in this ${where} (${span}) have no { } block, so they do nothing or break the rule after them.`;
    }
    else {
        message = `${sorted.length} CSS problems in this ${where} (${span}). The first: ${first.message.replace(/, so CSS merges.*$/, '.')}`;
    }

    return [ {
        type: sorted.some(issue => issue.type === 'error') ? 'error' : 'warning',
        message,
        // From the first problem through the last; a removing fix narrows
        // the underline to what it removes.
        from: first.from,
        to: Math.max(...sorted.map(issue => issue.to)),
        fix
    } ];
}
