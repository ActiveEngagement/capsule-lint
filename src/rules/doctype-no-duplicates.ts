import { Rule } from 'htmlhint/types';
import { onLine, removal, report } from '../lib/report';

/** A file has one doctype. Any later one is reported, with a fix that removes it. */
const rule: Rule = {
    id: 'doctype-no-duplicates',
    description: 'A document must have only one <!DOCTYPE>.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        let first: number | undefined;

        parser.addListener('comment', event => {
            if(!/^<!doctype\b/i.test(event.raw)) {
                return;
            }

            if(first === undefined) {
                first = event.pos;

                return;
            }

            const to = event.pos + event.raw.length;

            report(reporter, this, {
                message: `Duplicate <!DOCTYPE>. The first is on ${onLine(html(), first)}.`,
                from: event.pos,
                to,
                fix: { title: 'Remove Duplicate', changes: [ { ...removal(html(), event.pos, to), insert: '' } ] }
            });
        });
    }
};

export default rule;
