import { Rule } from 'htmlhint/types';
import { checkStylesheet } from '../lib/css';
import { group } from '../lib/cssRepair';
import { Fix, position, report } from '../lib/report';
import { isEmptyCss, styleEnd, styleRemoval } from '../lib/styleElement';

const STYLE_IN_COMMENT = /(<style\b[^>]*>)([\s\S]*?)<\/style\s*>/gi;

/**
 * `true` (the default): each <style> block with problems is one problem, with
 * one fix that repairs the whole block, so fixing never uncovers more.
 * `"each"`: every problem on its own, each with its own fix.
 */
export type ValidStyleBlocksOptions = boolean | 'each';

const rule: Rule = {
    id: 'valid-style-blocks',
    description: '<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.',
    init(parser, reporter, options: ValidStyleBlocksOptions) {
        const html = () => (reporter as unknown as { html: string }).html;

        // Where the <style> being checked starts (and the conditional comment around it).
        let start = 0;

        const check = (css: string, base: number, element: { from: number, to: number }, comment?: { from: number, to: number }) => {
            const issues = checkStylesheet(css, base, html());
            const list = options === 'each'
                ? issues
                : group(issues, css, base, checkStylesheet, '<style> block', offset => position(html(), offset).line);

            for(const issue of list) {
                // A fix that leaves no CSS at all takes the whole <style> out
                // (and an Outlook comment it was all of), so no empty <style>
                // is left to fix next.
                if(options !== 'each' && list.length === 1 && issue.fix && emptiesBlock(css, base, issue.fix)) {
                    const range = styleRemoval(html(), element, comment);

                    const whole = comment && range.to - range.from >= comment.to - comment.from;

                    issue.fix = { title: 'Remove Broken CSS', changes: [ { ...range, insert: '' } ] };
                    issue.message = issue.message.replace(/ Remove Broken CSS deletes only the underlined CSS:.*$/, '')
                        + (whole
                            ? ' Nothing valid is left, so Remove Broken CSS removes the whole <style> tag and the Outlook comment around it.'
                            : ' Nothing valid is left, so Remove Broken CSS removes the whole <style> tag.');
                }

                report(reporter, this, issue);
            }
        };

        parser.addListener('tagstart', event => {
            if(event.tagName?.toLowerCase() === 'style' && !event.close) {
                start = event.pos;
            }
        });

        // `<style>` content arrives as `cdata` (so does `<script>`'s); its
        // `pos` is where the content starts.
        parser.addListener('cdata', event => {
            if(event.tagName?.toLowerCase() === 'style') {
                check(event.raw, event.pos, { from: start, to: styleEnd(html(), event.pos + event.raw.length) });
            }
        });

        // Outlook's `<!--[if mso]><style>…</style><![endif]-->` reaches the
        // parser as one comment, so its CSS is found and checked here.
        parser.addListener('comment', event => {
            if(!/^<!--\s*\[if\b/i.test(event.raw)) {
                return;
            }

            const comment = { from: event.pos, to: event.pos + event.raw.length };

            for(const match of event.raw.matchAll(STYLE_IN_COMMENT)) {
                const from = event.pos + match.index!;

                check(match[2], from + match[1].length, { from, to: from + match[0].length }, comment);
            }
        });
    }
};

/** Whether a removing fix leaves the block with no CSS. */
function emptiesBlock(css: string, base: number, fix: Fix): boolean {
    if(fix.changes.some(change => change.insert)) {
        return false;
    }

    const fixed = [ ...fix.changes ]
        .sort((a, b) => b.from - a.from)
        .reduce((text, change) => text.slice(0, change.from - base) + text.slice(change.to - base), css);

    return isEmptyCss(fixed);
}

export default rule;
