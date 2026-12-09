import { Rule } from 'htmlhint/types';
import { checkDeclarations } from '../lib/css';
import { group } from '../lib/cssRepair';
import { position, report } from '../lib/report';

/** Where an attribute's value starts in the document. */
export function attrValueOffset(event: { pos: number, raw: string }, attr: { raw: string, value: string, quote: string }): number {
    const rawStart = event.pos + event.raw.indexOf(attr.raw);

    return rawStart + attr.raw.length - (attr.quote ? 1 : 0) - attr.value.length;
}

const rule: Rule = {
    id: 'valid-style-attrs',
    description: 'Style attributes must contain valid CSS declarations.',
    init(parser, reporter, options: boolean | 'each') {
        const html = () => (reporter as unknown as { html: string }).html;

        parser.addListener('tagstart', event => {
            for(const attr of event.attrs.filter(({ name }) => name.toLowerCase() === 'style')) {
                const base = attrValueOffset(event, attr);
                const issues = checkDeclarations(attr.value, base, html());
                // Several problems in one attribute: one problem, one fix (see valid-style-blocks).
                const list = options === 'each'
                    ? issues
                    : group(issues, attr.value, base, checkDeclarations, 'style attribute', offset => position(html(), offset).line);

                for(const issue of list) {
                    report(reporter, this, issue);
                }
            }
        });
    }
};

export default rule;
