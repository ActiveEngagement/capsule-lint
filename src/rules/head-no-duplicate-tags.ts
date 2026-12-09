import { Block } from 'htmlhint/htmlparser';
import { Rule } from 'htmlhint/types';
import { onLine, removal, report } from '../lib/report';

/** What makes a head tag unique: one <title>, one <base>, one meta per charset/name/http-equiv. */
export function key(event: Block): string | null {
    const name = event.tagName.toLowerCase();
    const attr = (attrName: string) => event.attrs.find(a => a.name.toLowerCase() === attrName)?.value.toLowerCase().trim();

    if(name === 'title' || name === 'base') {
        return `<${name}>`;
    }

    if(name !== 'meta') {
        return null;
    }

    if(attr('charset') !== undefined) {
        return '<meta charset>';
    }

    const metaName = attr('name');

    if(metaName) {
        return `<meta name="${metaName}">`;
    }

    const httpEquiv = attr('http-equiv');

    return httpEquiv ? `<meta http-equiv="${httpEquiv}">` : null;
}

const rule: Rule = {
    id: 'head-no-duplicate-tags',
    description: 'A <head> must not repeat <title>, <base> or the same <meta>.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        let seen: Map<string, number> | null = null;
        let title: { pos: number, first: number } | null = null;

        parser.addListener('tagstart', event => {
            const name = event.tagName.toLowerCase();

            if(name === 'head') {
                seen = new Map();

                return;
            }

            if(!seen) {
                return;
            }

            const k = key(event);

            if(!k) {
                return;
            }

            const first = seen.get(k);

            if(first === undefined) {
                seen.set(k, event.pos);

                return;
            }

            if(name === 'title') {
                // Reported at </title>, so the fix removes the whole element.
                title = { pos: event.pos, first };

                return;
            }

            const to = event.pos + event.raw.length;

            report(reporter, this, {
                message: `Duplicate ${k}. The first is on ${onLine(html(), first)}.`,
                from: event.pos,
                to,
                fix: { title: 'Remove Duplicate', changes: [ { ...removal(html(), event.pos, to), insert: '' } ] }
            });
        });

        parser.addListener('tagend', event => {
            const name = event.tagName.toLowerCase();

            if(name === 'head') {
                seen = null;
            }
            else if(name === 'title' && title) {
                const to = event.pos + event.raw.length;
                const start = html().indexOf('>', title.pos) + 1;

                report(reporter, this, {
                    message: `Duplicate <title>. The first is on ${onLine(html(), title.first)}.`,
                    from: title.pos,
                    to: start,
                    fix: { title: 'Remove Duplicate', changes: [ { ...removal(html(), title.pos, to), insert: '' } ] }
                });

                title = null;
            }
        });
    }
};

export default rule;
