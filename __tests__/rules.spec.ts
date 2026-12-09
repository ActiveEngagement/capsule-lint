import { readFileSync } from 'fs';
import { resolve } from 'path';
import rules from '../src/capsule.config';
import { checkStylesheet } from '../src/lib/css';
import { lint } from '../src/index';

function doc(rule) {
    return readFileSync(resolve(__dirname, `examples/${rule}/document.html`), 'utf8');
}

async function errors(rule) {
    const mod = await import(resolve(__dirname, `examples/${rule}/errors.cjs`));
    return mod.default;
}

async function rule(rule) {
    const key = rule.split('/')[0];

    return expect(lint(doc(rule), {
        [key]: rules[key]
    })).toMatchObject(await errors(rule));
}

describe('Rule: "attr-no-duplication"', () => {
    it('Throws errors for duplicate attributes.', () => {
        return rule('attr-no-duplication');
    });
});

describe('Rule: "attr-value-no-duplication"', () => {
    it('Throws errors for duplicate values within an attribute.', () => {
        return rule('attr-value-no-duplication');
    });
});

describe('Rule: "body-no-duplicates"', () => {
    it('Throws errors for duplicate <body> tags.', () => {
        return rule('body-no-duplicates');
    });
});

describe('Rule: "head-body-descendents-html"', () => {
    it('Throws errors when the <head> tag is not a direct descendent of <html>.', () => {
        return rule('head-body-descendents-html/head');
    });
        
    it('Throws errors when the <body> tag is not a direct descendent of <html>', () => {
        return rule('head-body-descendents-html/body');
    });
});

describe('Rule: "head-no-duplicates"', () => {
    it('Throws errors for duplicate <head> tags.', () => {
        return rule('head-no-duplicates');
    });
    
    it('Throws errors for duplicate <html> tags.', () => {
        return rule('html-no-duplicates');
    });
});

describe('Rule: "html-root-node"', () => {
    it('Throws errors an error when the <html> element is not the root node.', () => {
        return rule('html-root-node');
    });
});

describe('Rule: "html-valid-children"', () => {
    it('Throws errors when the <html> element has invalid children elements.', () => {
        return rule('html-valid-children');
    });
});

describe('Rule: "html-valid-children-order"', () => {
    it('Throws errors for the <head> and <body> tag are in the incorrect order.', () => {
        return rule('html-valid-children-order');
    });
});

describe('Rule: "img-src-required"', () => {
    it('Throws errors when img tags don\'t have src attributes.', () => {
        return rule('img-src-required');
    });
});

describe('Rule: "invalid-attribute-char"', () => {
    it('Throws errors when attribute has invalid characters.', () => {
        return rule('invalid-attribute-char');
    });
});

describe('Rule: "nested-paragraphs"', () => {
    it('Throws errors when there are nested paragraphs tags.', () => {
        return rule('nested-paragraphs');
    });
});

describe('Rule: "valid-path-format"', () => {
    it('Throws errors for relative paths.', () => {
        return rule('valid-path-format');
    });
});

describe('Rule: "no-closing-void-tags"', () => {
    it('Throws errors when a void element is used as a closing tag.', () => {
        return rule('no-closing-void-tags');
    });
});

describe('Rule: "no-entities-in-attributes"', () => {
    it('Throws errors when HTML entities are inside of tag attributes.', () => {
        return rule('no-entities-in-attributes');
    });
});

describe('Rule: "freemarker-if-tags"', () => {
    it('Throws errors for invalid Freemarker if tags.', () => {
        return rule('freemarker-tags/freemarker-if-tags');
    });
});

describe('Rule: "freemarker-list-tags"', () => {
    it('Throws errors for invalid Freemarker list tags.', () => {
        return rule('freemarker-tags/freemarker-list-tags');
    });
});

describe('Rule: "freemarker-unknown-directive"', () => {
    it('Reports a focused error for an unrecognized directive without cascading to unrelated tags.', () => {
        return rule('freemarker-tags/unknown-directive');
    });
});

describe('Rule: "tag-pair"', () => {
    it('Throws errors when missing closing tag.', () => {
        return rule('tag-pair/missing-closing-tag');
    });

    it('Throws errors when missing nested closing tag.', () => {
        return rule('tag-pair/missing-nested-closing-tag');
    });

    it('Throws errors when missing closing tag.', () => {
        return rule('tag-pair/missing-opening-tag');
    });
});

describe('Rule: "tag-pair" markers', () => {
    it('Asks to self-close a custom marker instead of listing closing tags.', () => {
        return rule('tag-pair/custom-marker');
    });
});

describe('Rule: "valid-style-attrs"', () => {
    it('Reports every invalid declaration in a style attribute, each at its own text.', () => {
        return rule('valid-style-attrs');
    });

    it('Catches a missing semicolon that merges two declarations.', () => {
        return rule('valid-style-attrs/missing-semicolon');
    });

    it('Flags an empty value in a style attribute.', () => {
        return rule('valid-style-attrs/empty-value-attr');
    });

    it('Reports braces in a style attribute.', () => {
        return rule('valid-style-attrs/stray-brace');
    });

    it('Passes valid CSS (including url() values) in attributes.', () => {
        // The shared helper matches against `toMatchObject([])`, so assert
        // emptiness directly here to guard against false positives (notably
        // `url(https://…)` values).
        const html = readFileSync(resolve(__dirname, 'examples/valid-style-attrs/valid/document.html'), 'utf8');

        expect(lint(html, { 'valid-style-attrs': rules['valid-style-attrs'] })).toHaveLength(0);
    });
});

describe('Rule: "valid-style-blocks"', () => {
    it('Reports each bare selector, and says which rule it breaks.', () => {
        return rule('valid-style-blocks/bare-selectors');
    });

    it('Reports at-rules without a block, past comments, and a statement missing its ";".', () => {
        return rule('valid-style-blocks/at-rule-without-block');
    });

    it('Reports a rule that lost its "}" and keeps checking the rules after it.', () => {
        return rule('valid-style-blocks/unclosed-blocks');
    });

    it('Reports stray braces, nested rules, selector-less and empty blocks, and a misspelled !important.', () => {
        return rule('valid-style-blocks/stray-and-nested');
    });

    it('Checks the CSS inside Outlook conditional comments.', () => {
        return rule('valid-style-blocks/conditional-comment');
    });

    it('Catches a missing semicolon inside a <style> block.', () => {
        return rule('valid-style-blocks/missing-semicolon');
    });

    it('Flags an empty value inside a <style> block.', () => {
        return rule('valid-style-blocks/empty-value');
    });

    it('Reports an empty @media, an @media ended by ";", and an unclosed string or comment once each.', () => {
        return rule('valid-style-blocks/edge-cases');
    });

    it('Falls back to PostCSS for anything the checker passes but PostCSS rejects.', () => {
        expect(checkStylesheet('a { color: red }')).toEqual([]);
        expect(checkStylesheet('a[href {color:red}', 10)).toMatchObject([ { message: 'Invalid CSS: Unclosed bracket.', from: 11 } ]);
    });

    it('Passes real-world email CSS: resets, hacks, @font-face, @import, FreeMarker and conditional comments.', () => {
        const html = readFileSync(resolve(__dirname, 'examples/valid-style-blocks/valid/document.html'), 'utf8');

        expect(lint(html)).toHaveLength(0);
    });
});

describe('Rule: "single-document"', () => {
    it('Reports where a second document starts.', () => {
        return rule('single-document');
    });
});

describe('Rule: "conditional-comments"', () => {
    it('Reports a stray endif and conditional comments that never close.', () => {
        return rule('conditional-comments');
    });
});

describe('Rule: "head-no-duplicate-tags"', () => {
    it('Reports a repeated <title>, <base>, charset and named <meta> in one <head>, not tags outside it.', () => {
        return rule('head-no-duplicate-tags');
    });
});
