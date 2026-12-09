import { Rule } from 'htmlhint/types';
import { checkStylesheet } from '../lib/css';
import { group } from '../lib/cssRepair';
import { position, report } from '../lib/report';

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

        const check = (css: string, base: number) => {
            const issues = checkStylesheet(css, base, html());
            const list = options === 'each'
                ? issues
                : group(issues, css, base, checkStylesheet, '<style> block', offset => position(html(), offset).line);

            for(const issue of list) {
                report(reporter, this, issue);
            }
        };

        // `<style>` content arrives as `cdata` (so does `<script>`'s); its
        // `pos` is where the content starts.
        parser.addListener('cdata', event => {
            if(event.tagName?.toLowerCase() === 'style') {
                check(event.raw, event.pos);
            }
        });

        // Outlook's `<!--[if mso]><style>…</style><![endif]-->` reaches the
        // parser as one comment, so its CSS is found and checked here.
        parser.addListener('comment', event => {
            if(!/^<!--\s*\[if\b/i.test(event.raw)) {
                return;
            }

            for(const match of event.raw.matchAll(STYLE_IN_COMMENT)) {
                check(match[2], event.pos + match.index! + match[1].length);
            }
        });
    }
};

export default rule;
