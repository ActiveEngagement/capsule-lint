import { Reporter } from 'htmlhint';
import { Rule } from 'htmlhint/types';
import { key } from '../rules/head-no-duplicate-tags';
import { EventTree } from './EventTree';
import { Change, removal, report } from './report';

type Node = {
    tagName?: string,
    from?: number,
    to?: number,
    line?: number,
    parent?: Node,
    children: Node[],
    event?: { raw: string, tagName?: string, attrs?: { name: string, value: string }[] }
};

/** Where a node's start and end tags sit, when it has an end tag. */
function tags(html: string, node: Node) {
    const open = { from: node.from!, to: node.from! + node.event!.raw.length };

    if(node.to === undefined) {
        return { open, close: undefined };
    }

    const closeFrom = html.toLowerCase().lastIndexOf(`</${node.tagName}`, node.to);

    return { open, close: closeFrom >= open.to ? { from: closeFrom, to: node.to } : undefined };
}

const inside = (node: Node, ancestor: Node) => {
    for(let parent = node.parent; parent; parent = parent.parent) {
        if(parent === ancestor) {
            return true;
        }
    }

    return false;
};

/**
 * Reports each repeated <head> or <body> at its own start and end tags, with
 * one fix: its content joins the first one (for <head>, less any <title>,
 * <base> or <meta> the first already has, so merging never leaves a
 * duplicate behind), and the repeated tags go.
 */
export function duplicateSection(rule: Rule, parser: ConstructorParameters<typeof EventTree>[0], reporter: Reporter, name: 'head' | 'body') {
    new EventTree(parser, reporter, root => {
        const html: string = (reporter as unknown as { html: string }).html;
        const [ first, ...rest ] = root.find(name) as Node[];

        if(!first) {
            return;
        }

        const firstTags = tags(html, first);
        // What the first <head> already has, by the key head-no-duplicate-tags uses.
        const has = new Set(name === 'head' ? first.children.map(child => child.event && key(child.event as never)).filter(Boolean) : []);
        const title = name === 'head' ? 'Merge Into First <head>' : 'Merge Into First <body>';

        for(const node of rest) {
            const { open, close } = tags(html, node);
            const where = `line ${first.line}`;
            const changes: Change[] = [];

            // The children the first <head> already has: dropped.
            const repeats: Change[] = name === 'head'
                ? node.children
                    .filter(child => child.event && has.has(key(child.event as never) as string))
                    .map(child => ({ ...removal(html, child.from!, child.to ?? child.from! + child.event!.raw.length), insert: '' }))
                : [];

            if(close && inside(node, first)) {
                // Already inside the first: just drop the repeated tags.
                changes.push({ ...removal(html, open.from, open.to), insert: '' }, ...repeats, { ...removal(html, close.from, close.to), insert: '' });
            }
            else if(close && firstTags.close && !inside(first, node)) {
                // Elsewhere: move the content to the end of the first.
                let content = html.slice(open.to, close.from);

                for(const repeat of [ ...repeats ].sort((a, b) => b.from - a.from)) {
                    content = content.slice(0, repeat.from - open.to) + content.slice(repeat.to - open.to);
                }

                content = content.replace(/^[ \t]*\n/, '').replace(/\n[ \t]*$/, '');

                const whole = removal(html, open.from, close.to);
                const lineStart = html.lastIndexOf('\n', firstTags.close.from - 1) + 1;
                const closeOnOwnLine = /^[ \t]*$/.test(html.slice(lineStart, firstTags.close.from));

                if(content.trim()) {
                    changes.push(closeOnOwnLine
                        ? { from: lineStart, to: lineStart, insert: `${content}\n` }
                        : { from: firstTags.close.from, to: firstTags.close.from, insert: content });
                }

                changes.push({ from: whole.from, to: whole.to, insert: '' });
            }

            report(reporter, rule, {
                message: name === 'head'
                    ? `A second <head>. The first is on ${where}. ${title} moves its tags there, skipping any the first already has.`
                    : `A second <body>. The first is on ${where}. ${title} moves its content there.`,
                from: open.from,
                to: open.to,
                ranges: close ? [ open, close ] : undefined,
                fix: changes.length ? { title, changes } : undefined
            });
        }
    });
}
