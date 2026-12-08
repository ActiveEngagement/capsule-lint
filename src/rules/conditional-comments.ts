import { Rule } from 'htmlhint/types';
import { removal, report } from '../lib/report';

/**
 * Outlook conditional comments must pair up:
 *
 * - `<!--[if mso]> … <![endif]-->` (hidden from other clients) is one comment
 *   and must contain its `<![endif]`.
 * - `<!--[if !mso]><!--> … <!--<![endif]-->` (shown to other clients) opens
 *   and closes with two comments that must match.
 */
const rule: Rule = {
    id: 'conditional-comments',
    description: 'Conditional comments (<!--[if …]> … <![endif]-->) must be opened and closed in pairs.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        const open: { pos: number, raw: string }[] = [];

        parser.addListener('comment', event => {
            const raw: string = event.raw;
            const opener = /^<!--\s*\[if\b[^\]]*\]>/i.exec(raw);
            const endif = /<!\[endif\]\s*-->$/i.test(raw);

            if(opener) {
                if(/^<!--\s*\[if\b[^\]]*\]>\s*<!-->$/i.test(raw)) {
                    open.push({ pos: event.pos, raw });
                }
                else if(!endif) {
                    report(reporter, this, {
                        message: `${opener[0]} is never closed. End it with <![endif]-->.`,
                        from: event.pos,
                        to: event.pos + opener[0].length
                    });
                }

                return;
            }

            if(/^<!--\s*<!\[endif\]\s*-->$/i.test(raw)) {
                if(open.pop()) {
                    return;
                }

                report(reporter, this, {
                    message: `${raw} has no matching <!--[if …]><!-->.`,
                    from: event.pos,
                    to: event.pos + raw.length,
                    fix: { title: 'Remove Comment', changes: [ { ...removal(html(), event.pos, event.pos + raw.length), insert: '' } ] }
                });
            }
        });

        parser.addListener('end', () => {
            for(const tag of open) {
                report(reporter, this, {
                    message: `${tag.raw} is never closed. End it with <!--<![endif]-->.`,
                    from: tag.pos,
                    to: tag.pos + tag.raw.length
                });
            }
        });
    }
};

export default rule;
