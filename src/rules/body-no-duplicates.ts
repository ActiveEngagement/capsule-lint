import { Rule } from 'htmlhint/types';
import { duplicateSection } from '../lib/duplicateSection';

const rule: Rule = {
    id: 'body-no-duplicates',
    description: 'The body tag must not be a duplicate.',
    init(parser, reporter) {
        duplicateSection(this, parser, reporter, 'body');
    }
};

export default rule;
