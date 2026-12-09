import { CssIssue } from './css';
import { Change, Fix } from './report';

type Check = (css: string, base?: number) => CssIssue[];

/** `text` with the changes made, skipping any that overlap one already taken. */
function applyChanges(text: string, changes: Change[]): string {
    const taken: Change[] = [];

    for(const change of changes) {
        if(!taken.some(other => change.from < other.to && other.from < change.to
            || (change.from === change.to && change.from === other.from && other.from === other.to))) {
            taken.push(change);
        }
    }

    return taken
        .sort((a, b) => b.from - a.from)
        .reduce((result, change) => result.slice(0, change.from) + change.insert + result.slice(change.to), text);
}

/**
 * The CSS with every problem `check` finds fixed, and every problem those
 * fixes leave behind (an @media emptied by removing its selectors, say)
 * fixed too, so one fix never leads to another. Problems without a safe fix
 * stay.
 */
export function repair(css: string, check: Check): string {
    let text = css;

    for(let pass = 0; pass < 10; pass++) {
        const changes = check(text, 0).flatMap(issue => issue.fix?.changes ?? []);
        const next = applyChanges(text, changes);

        if(next === text) {
            break;
        }

        text = next;
    }

    if(text === css) {
        return css;
    }

    // Tidy the gaps the removed lines leave: no runs of blank lines, and none
    // at the start or before the closing tag's own line.
    return text
        .replace(/\n[ \t]+(?=\n)/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/^\n+(?=\n)/, '')
        .replace(/\n+([ \t]*)$/, '\n$1');
}

/**
 * Several problems in one block of CSS as one: reported at the first, with
 * one fix that repairs the whole block. One problem stays as it is.
 */
export function group(issues: CssIssue[], css: string, base: number, check: Check, where: string, lines: (offset: number) => number): CssIssue[] {
    if(issues.length < 2) {
        return issues;
    }

    const sorted = [ ...issues ].sort((a, b) => a.from - b.from);
    const first = sorted[0];
    const fixed = repair(css, check);
    const firstLine = lines(first.from);
    const lastLine = lines(sorted[sorted.length - 1].from);
    const span = firstLine === lastLine ? `line ${firstLine}` : `lines ${firstLine}–${lastLine}`;
    const removesOnly = sorted.every(issue => issue.fix?.changes.every(change => !change.insert));
    let fix: Fix | undefined;

    if(fixed !== css) {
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
            title: removesOnly ? 'Remove Broken CSS' : 'Fix CSS',
            changes: [ { from: base + start, to: base + css.length - end, insert: fixed.slice(start, fixed.length - end) } ]
        };
    }

    return [ {
        type: sorted.some(issue => issue.type === 'error') ? 'error' : 'warning',
        message: sorted.every(issue => /has no \{ \} block/.test(issue.message))
            ? `${sorted.length} selectors in this ${where} (${span}) have no { } block, so they do nothing or break the rule after them.`
            : `${sorted.length} CSS problems in this ${where} (${span}). The first: ${first.message.replace(/, so CSS merges.*$/, '.')}`,
        // From the first problem through the last: the broken CSS.
        from: first.from,
        to: Math.max(...sorted.map(issue => issue.to)),
        fix
    } ];
}
