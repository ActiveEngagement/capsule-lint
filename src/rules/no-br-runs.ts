import { Rule } from 'htmlhint/types';
import { removal, report } from '../lib/report';

/** How many line breaks in a row count as spacing someone meant to clean up. */
const MIN_RUN = 3;

// Wrappers that do nothing once their line breaks go (a <td> or <p> keeps its
// place in the layout, so it stays).
const WRAPPERS = new Set([ 'div', 'center', 'span', 'font' ]);

type Open = { name: string, from: number, contentFrom: number, closeFrom?: number, to?: number };
type Run = { from: number, to: number, count: number, parent?: Open };

/**
 * Runs of `<br>` tags (with only whitespace or `&nbsp;` between them) are
 * valid but only add blank space, usually left over from a pasted email.
 * Suggests removing them, and the wrapper they leave empty.
 */
const rule: Rule = {
    id: 'no-br-runs',
    description: 'Several <br> tags in a row only add blank space; remove them.',
    init(parser, reporter) {
        const html = () => (reporter as unknown as { html: string }).html;
        const stack: Open[] = [];
        const runs: Run[] = [];
        let run: Run | null = null;

        const end = () => {
            if(run && run.count >= MIN_RUN) {
                runs.push(run);
            }

            run = null;
        };

        parser.addListener('tagstart', event => {
            const name = event.tagName.toLowerCase();

            if(name === 'br') {
                const to = event.pos + event.raw.length;

                if(run) {
                    run.to = to;
                    run.count++;
                }
                else {
                    run = { from: event.pos, to, count: 1, parent: stack[stack.length - 1] };
                }

                return;
            }

            end();

            if(!event.close && !/^(area|base|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(name)) {
                stack.push({ name, from: event.pos, contentFrom: event.pos + event.raw.length });
            }
        });

        parser.addListener('tagend', event => {
            end();

            const name = event.tagName.toLowerCase();
            const index = stack.map(open => open.name).lastIndexOf(name);

            if(index >= 0) {
                stack[index].closeFrom = event.pos;
                stack[index].to = event.pos + event.raw.length;
                stack.length = index;
            }
        });

        parser.addListener('text', event => {
            if(event.raw.replace(/&nbsp;|&#160;| /gi, '').trim()) {
                end();
            }
        });

        // Comments, CDATA and anything else end a run.
        parser.addListener('comment', end);
        parser.addListener('cdata', end);

        parser.addListener('end', () => {
            end();

            for(const { from, to, count, parent } of runs) {
                const doc = html();
                const rest = parent?.to !== undefined
                    ? doc.slice(parent.contentFrom, parent.closeFrom).replace(/<br\s*\/?>|&nbsp;|&#160;| /gi, '').trim()
                    : 'x';
                const wrapper = parent && WRAPPERS.has(parent.name) && !rest;
                const range = wrapper ? removal(doc, parent.from, parent.to!) : removal(doc, from, to);

                // Blank lines right before the spacing are spacing too.
                while(range.from > 0 && doc[range.from - 1] === '\n') {
                    const lineStart = doc.lastIndexOf('\n', range.from - 2) + 1;

                    if(doc.slice(lineStart, range.from - 1).trim()) {
                        break;
                    }

                    range.from = lineStart;
                }

                report(reporter, this, {
                    type: 'warning',
                    message: wrapper
                        ? `${count} <br> tags in a row only add blank space. Remove Line Breaks removes them and the <${parent.name}> that holds only them.`
                        : `${count} <br> tags in a row only add blank space. Remove Line Breaks removes them.`,
                    from: range.from,
                    to: range.to,
                    fix: { title: 'Remove Line Breaks', changes: [ { ...range, insert: '' } ] }
                });
            }
        });
    }
};

export default rule;
