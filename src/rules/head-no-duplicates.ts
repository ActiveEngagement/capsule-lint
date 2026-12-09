import { Rule } from 'htmlhint/types';
import { duplicateSection } from '../lib/duplicateSection';

const rule: Rule = {
    id: 'head-no-duplicates',
    description: 'The head tag must not be a duplicate.',
    init(parser, reporter) {
        duplicateSection(this, parser, reporter, 'head');
    }
};

export default rule;
