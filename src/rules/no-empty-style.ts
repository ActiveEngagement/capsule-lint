import { Rule } from 'htmlhint/types';
import { report } from '../lib/report';
import { isEmptyCss, styleEnd, styleRemoval } from '../lib/styleElement';

const STYLE_IN_COMMENT = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;

const rule: Rule = {
    id: 'no-empty-style',
    description: 'A <style> element must hold some CSS.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        let start: { from: number, to: number } | null = null;

        const empty = (from: number, to: number, comment?: { from: number, to: number }) => {
            const range = styleRemoval(html(), { from, to }, comment);
            const whole = comment && range.to - range.from >= comment.to - comment.from;

            report(reporter, this, {
                type: 'warning',
                message: whole
                    ? 'Empty <style> tag, the only thing in this Outlook conditional comment. Remove Empty Style removes both.'
                    : 'Empty <style> tag. It has no CSS, so Remove Empty Style removes it.',
                from,
                to,
                fix: { title: 'Remove Empty Style', changes: [ { ...range, insert: '' } ] }
            });
        };

        parser.addListener('tagstart', event => {
            if(event.tagName.toLowerCase() === 'style' && !event.close) {
                start = { from: event.pos, to: event.pos + event.raw.length };
            }
        });

        parser.addListener('tagend', event => {
            if(event.tagName.toLowerCase() !== 'style' || !start) {
                return;
            }

            if(isEmptyCss(html().slice(start.to, event.pos))) {
                empty(start.from, styleEnd(html(), event.pos));
            }

            start = null;
        });

        // Outlook's `<!--[if mso]><style>…</style><![endif]-->` is one comment to the parser.
        parser.addListener('comment', event => {
            if(!/^<!--\s*\[if\b/i.test(event.raw)) {
                return;
            }

            const comment = { from: event.pos, to: event.pos + event.raw.length };

            for(const match of event.raw.matchAll(STYLE_IN_COMMENT)) {
                if(isEmptyCss(match[1])) {
                    empty(event.pos + match.index!, event.pos + match.index! + match[0].length, comment);
                }
            }
        });
    }
};

export default rule;
