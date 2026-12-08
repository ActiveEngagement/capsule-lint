import { Rule } from 'htmlhint/types';
import { EventTree } from '../lib/EventTree';

const rule: Rule = {
    id: 'head-body-descendents-html',
    description: 'The head and body tags must be a direct child descendents of the html tag.',
    init(parser, reporter) {
        new EventTree(parser, reporter, root => {
            const html = root.findFirst('html');

            root.find('head', 'body')
                .filter(child => {
                    return !html || !child.isChildOf(html);
                })
                .forEach(child => {
                    const { line, col, raw } = child;
                    
                    const message = html
                        ? `<${child.tagName}> must be directly inside <html> (line ${html.line}), not inside <${child.parent?.tagName ?? 'html'}>.`
                        : `<${child.tagName}> must be inside an <html> tag.`;

                    reporter.error(message, line, col, this, raw);
                });
        });
    }
};

export default rule;