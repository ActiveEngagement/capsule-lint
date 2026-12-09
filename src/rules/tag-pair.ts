import { Block } from 'htmlhint/htmlparser';
import { Rule } from 'htmlhint/types';
import { isCustomMarker, VOID_ELEMENTS } from '../lib/elements';
import { onLine, removal, report } from '../lib/report';

type Open = Block & { tagName: string };

const rule: Rule = {
    id: 'tag-pair',
    description: 'Every start tag needs a matching end tag.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        const stack: Open[] = [];

        /** The offset just after the content before `pos` (back over whitespace). */
        const contentEnd = (pos: number) => {
            const text = html();

            while(pos > 0 && /\s/.test(text[pos - 1])) {
                pos--;
            }

            return pos;
        };

        // `<custom …>` markers: self-closing is the fix, wherever they are.
        const selfClose = (open: Open) => {
            const end = open.pos + open.raw.length - 1;

            report(reporter, this, {
                message: `<${open.tagName}> is never closed. Self-close it: <${open.tagName} … />.`,
                from: open.pos,
                to: open.pos + open.raw.length,
                fix: { title: 'Self-Close Tag', changes: [ { from: end, to: end, insert: '/' } ] }
            });
        };

        /** Reports tags left open, innermost last, that `closer` (an end tag, or the end of the file) closes. */
        const unclosed = (tags: Open[], closer?: Block) => {
            tags.filter(tag => isCustomMarker(tag.tagName)).forEach(selfClose);

            const elements = tags.filter(tag => !isCustomMarker(tag.tagName));

            if(!elements.length) {
                return;
            }

            const inner = elements[elements.length - 1];
            const closers = elements.map(tag => `</${tag.tagName}>`).reverse().join('');
            const where = closer ? `before ${closer.raw} on ${onLine(html(), closer.pos)}` : 'at the end';
            const others = elements.length - 1;
            const at = contentEnd(closer ? closer.pos : html().length);

            report(reporter, this, {
                message: others
                    ? `<${inner.tagName}> and ${others} tag${others > 1 ? 's' : ''} around it ${others > 1 ? 'are' : 'is'} never closed. ${elements.length <= 4 ? `Add ${closers} ${where}.` : `Close them ${where}.`}`
                    : `<${inner.tagName}> is never closed. Add ${closers} ${where}.`,
                from: inner.pos,
                to: inner.pos + inner.raw.length,
                fix: { title: 'Close Tag', changes: [ { from: at, to: at, insert: closers } ] }
            });
        };

        parser.addListener('tagstart', event => {
            const tagName = event.tagName.toLowerCase();

            if(!VOID_ELEMENTS.has(tagName) && !event.close) {
                stack.push({ ...event, tagName });
            }
        });

        parser.addListener('tagend', event => {
            const tagName = event.tagName.toLowerCase();

            if(tagName.startsWith('#')) {
                return;
            }

            let pos;

            for(pos = stack.length - 1; pos >= 0; pos--) {
                if(stack[pos].tagName === tagName) {
                    break;
                }
            }

            if(pos >= 0) {
                unclosed(stack.slice(pos + 1), event);
                stack.length = pos;

                return;
            }

            if(VOID_ELEMENTS.has(tagName)) {
                // no-closing-void-tags reports these.
                return;
            }

            report(reporter, this, {
                message: `${event.raw} has no matching <${tagName}>.`,
                from: event.pos,
                to: event.pos + event.raw.length,
                fix: { title: 'Remove Tag', changes: [ { ...removal(html(), event.pos, event.pos + event.raw.length), insert: '' } ] }
            });
        });

        parser.addListener('end', () => {
            unclosed(stack.splice(0));
        });
    },
};

export default rule;
