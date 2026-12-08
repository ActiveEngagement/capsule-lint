import { Rule } from 'htmlhint/types';
import { checkStylesheet } from '../lib/css';
import { report } from '../lib/report';

const STYLE_IN_COMMENT = /(<style\b[^>]*>)([\s\S]*?)<\/style\s*>/gi;

const rule: Rule = {
    id: 'valid-style-blocks',
    description: '<style> blocks must contain valid CSS: every selector needs a { } block, and every block must close.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;

        // `<style>` content arrives as `cdata` (so does `<script>`'s); its
        // `pos` is where the content starts.
        parser.addListener('cdata', event => {
            if(event.tagName?.toLowerCase() !== 'style') {
                return;
            }

            for(const issue of checkStylesheet(event.raw, event.pos, html())) {
                report(reporter, this, issue);
            }
        });

        // Outlook's `<!--[if mso]><style>…</style><![endif]-->` reaches the
        // parser as one comment, so its CSS is found and checked here.
        parser.addListener('comment', event => {
            if(!/^<!--\s*\[if\b/i.test(event.raw)) {
                return;
            }

            for(const match of event.raw.matchAll(STYLE_IN_COMMENT)) {
                const base = event.pos + match.index! + match[1].length;

                for(const issue of checkStylesheet(match[2], base, html())) {
                    report(reporter, this, issue);
                }
            }
        });
    }
};

export default rule;
