import { Rule } from 'htmlhint/types';
import { onLine, report } from '../lib/report';

/**
 * A file must hold one HTML document. Two documents run together (an email
 * pasted whole into a template, or two exports concatenated) get one error at
 * the second document's <html> tag, in place of the duplicate <html>, <head>
 * and <body> errors that follow from it (see `lint()`). A second doctype is
 * doctype-no-duplicates' to report.
 */
const rule: Rule = {
    id: 'single-document',
    description: 'A file must contain exactly one HTML document.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        let first: number | undefined;

        parser.addListener('tagstart', event => {
            if(event.tagName.toLowerCase() !== 'html') {
                return;
            }

            if(first === undefined) {
                first = event.pos;

                return;
            }

            report(reporter, this, {
                message: `A second document starts at this <html> (the first <html> is on ${onLine(html(), first)}). Merge the two into one document.`,
                from: event.pos,
                to: event.pos + event.raw.length
            });
        });
    }
};

export default rule;
