import { Rule } from 'htmlhint/types';
import { onLine, report } from '../lib/report';

/**
 * A file must hold one HTML document. Two documents run together (an email
 * pasted whole into a template, or two exports concatenated) get one error at
 * the point the next document starts, in place of the duplicate <html>,
 * <head> and <body> errors that follow from it (see `lint()`).
 */
const rule: Rule = {
    id: 'single-document',
    description: 'A file must contain exactly one HTML document.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        let first: number | undefined;
        // A doctype waiting for the <html> it introduces.
        let doctypePending = false;

        const start = (pos: number, raw: string) => {
            if(first === undefined) {
                first = pos;

                return;
            }

            report(reporter, this, {
                message: `Another HTML document starts here; the first starts on ${onLine(html(), first)}. Merge them into one document.`,
                from: pos,
                to: pos + raw.length
            });
        };

        parser.addListener('comment', event => {
            if(/^<!doctype\b/i.test(event.raw)) {
                start(event.pos, event.raw.split('\n')[0]);
                doctypePending = true;
            }
        });

        parser.addListener('tagstart', event => {
            if(event.tagName.toLowerCase() !== 'html') {
                return;
            }

            if(!doctypePending) {
                start(event.pos, event.raw);
            }

            doctypePending = false;
        });
    }
};

export default rule;
