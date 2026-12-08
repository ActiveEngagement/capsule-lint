import { Rule } from 'htmlhint/types';
import { checkDeclarations } from '../lib/css';
import { report } from '../lib/report';

/** Where an attribute's value starts in the document. */
export function attrValueOffset(event: { pos: number, raw: string }, attr: { raw: string, value: string, quote: string }): number {
    const rawStart = event.pos + event.raw.indexOf(attr.raw);

    return rawStart + attr.raw.length - (attr.quote ? 1 : 0) - attr.value.length;
}

const rule: Rule = {
    id: 'valid-style-attrs',
    description: 'Style attributes must contain valid CSS declarations.',
    init(parser, reporter) {
        parser.addListener('tagstart', event => {
            for(const attr of event.attrs.filter(({ name }) => name.toLowerCase() === 'style')) {
                for(const issue of checkDeclarations(attr.value, attrValueOffset(event, attr), (reporter as unknown as { html: string }).html)) {
                    report(reporter, this, issue);
                }
            }
        });
    }
};

export default rule;
