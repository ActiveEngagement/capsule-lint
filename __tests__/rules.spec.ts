import { readFileSync } from 'fs';
import { resolve } from 'path';
import rules from '../src/capsule.config';
import { checkStylesheet } from '../src/lib/css';
import { CapsuleHint, lint } from '../src/index';

function doc(rule) {
    return readFileSync(resolve(__dirname, `examples/${rule}/document.html`), 'utf8');
}

async function errors(rule) {
    const mod = await import(resolve(__dirname, `examples/${rule}/errors.cjs`));
    return mod.default;
}

async function rule(rule, options?) {
    const key = rule.split('/')[0];

    return expect(lint(doc(rule), {
        [key]: options ?? rules[key]
    })).toMatchObject(await errors(rule));
}

// The CSS rules' fixtures check every problem on its own ("each"); the
// default groups a block's problems into one (see the grouping tests).
const each = (name: string) => rule(name, 'each');

/** `html` with a hint's fix made (its changes never overlap). */
const applyFix = (html: string, hint: CapsuleHint) => [ ...hint.fix!.changes ]
    .sort((a, b) => b.from - a.from)
    .reduce((text, change) => text.slice(0, change.from) + change.insert + text.slice(change.to), html);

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
        return each('valid-style-attrs');
    });

    it('Catches a missing semicolon that merges two declarations.', () => {
        return each('valid-style-attrs/missing-semicolon');
    });

    it('Flags an empty value in a style attribute.', () => {
        return each('valid-style-attrs/empty-value-attr');
    });

    it('Reports braces in a style attribute.', () => {
        return each('valid-style-attrs/stray-brace');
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
        return each('valid-style-blocks/bare-selectors');
    });

    it('Reports at-rules without a block, past comments, and a statement missing its ";".', () => {
        return each('valid-style-blocks/at-rule-without-block');
    });

    it('Reports a rule that lost its "}" and keeps checking the rules after it.', () => {
        return each('valid-style-blocks/unclosed-blocks');
    });

    it('Reports stray braces, nested rules, selector-less and empty blocks, and a misspelled !important.', () => {
        return each('valid-style-blocks/stray-and-nested');
    });

    it('Checks the CSS inside Outlook conditional comments.', () => {
        return each('valid-style-blocks/conditional-comment');
    });

    it('Catches a missing semicolon inside a <style> block.', () => {
        return each('valid-style-blocks/missing-semicolon');
    });

    it('Flags an empty value inside a <style> block.', () => {
        return each('valid-style-blocks/empty-value');
    });

    it('Reports an empty @media, an @media ended by ";", and an unclosed string or comment once each.', () => {
        return each('valid-style-blocks/edge-cases');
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

describe('Grouping CSS problems', () => {
    it('Reports a <style> block\'s problems as one, with one fix that cleans the whole block.', async () => {
        const html = doc('valid-style-blocks/bare-selectors');
        const hints = lint(html, { 'valid-style-blocks': true });

        expect(hints).toHaveLength(1);
        expect(hints[0]).toMatchObject({
            line: 2,
            col: 5,
            raw: 'p\n    table td',
            message: '4 selectors in this <style> block (lines 2–7) have no { } block, so they do nothing.'
                + ' Remove Broken CSS deletes only the underlined CSS: those selectors and the @media they leave empty. Every valid rule stays.',
            fix: { title: 'Remove Broken CSS' }
        });

        // Underlined: the bare selectors and the whole emptied @media, not .wrapper.
        expect(hints[0].ranges!.map(range => html.slice(range.from, range.to)))
            .toEqual([ 'p\n    table td', '@media only screen and (max-width:600px){\n      .pad\n      h1\n    }' ]);

        const fixed = applyFix(html, hints[0]);

        // Nothing left to fix, not even the @media the removals emptied.
        expect(lint(fixed, { 'valid-style-blocks': 'each' })).toEqual([]);
        expect(fixed).toBe('<style>\n    .wrapper{width:100%;}\n</style>\n');
    });

    it('Keeps valid rules inside @media when bare selectors sit above and right before it.', () => {
        const html = [
            '<style>',
            '    .a',
            '    .b{color:red;}',
            '    .c',
            '    @media only screen and (max-width:600px){',
            '      .wrapper{width:100% !important;}',
            '      .d',
            '      .pad{padding:10px !important;}',
            '    }',
            '</style>',
            ''
        ].join('\n');
        const hints = lint(html, { 'valid-style-blocks': true });

        expect(hints).toHaveLength(1);
        expect(hints[0].message).toBe('3 selectors in this <style> block (lines 2–7) have no { } block, so they do nothing.'
            + ' Remove Broken CSS deletes only the underlined CSS: those selectors. Every valid rule stays.');
        // Only the three bare selectors: the @media and its rules aren't underlined.
        expect(hints[0].ranges!.map(range => html.slice(range.from, range.to))).toEqual([ '.a', '.c', '.d' ]);

        const fixed = applyFix(html, hints[0]);

        expect(fixed).toBe([
            '<style>',
            '    .b{color:red;}',
            '    @media only screen and (max-width:600px){',
            '      .wrapper{width:100% !important;}',
            '      .pad{padding:10px !important;}',
            '    }',
            '</style>',
            ''
        ].join('\n'));
        expect(lint(fixed, { 'valid-style-blocks': 'each' })).toEqual([]);
    });

    it('Names the first problem when they differ, and fixes them all.', () => {
        const html = doc('valid-style-blocks/stray-and-nested');
        const hints = lint(html, { 'valid-style-blocks': true });

        expect(hints).toHaveLength(1);
        expect(hints[0].message).toBe('5 CSS problems in this <style> block (lines 2–6). The first: Extra "}" with no matching "{".');
        expect(hints[0].fix!.title).toBe('Fix CSS');

        expect(lint(applyFix(html, hints[0]), { 'valid-style-blocks': 'each' })).toEqual([]);
    });

    it('Keeps a single problem as it is.', () => {
        return rule('valid-style-blocks/conditional-comment', true);
    });

    it('Groups a style attribute\'s problems the same way.', () => {
        const html = doc('valid-style-attrs');
        const hints = lint(html, { 'valid-style-attrs': true });

        expect(hints).toHaveLength(1);
        expect(hints[0].message).toBe('4 CSS problems in this style attribute (line 1). The first: "eb-garamond, serif" is missing the ":" between property and value.');

        const change = hints[0].fix!.changes[0];

        expect(html.slice(0, change.from) + change.insert + html.slice(change.to)).toBe('<div style=""></div>');
    });
});

describe('Rule: "single-document"', () => {
    it('Reports the second document at its <html> tag only.', () => {
        return rule('single-document');
    });
});

describe('Rule: "doctype-no-duplicates"', () => {
    it('Reports a second doctype, underlined whole, with a fix that removes it.', () => {
        return rule('doctype-no-duplicates');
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

describe('Repeated <head> and <body>', () => {
    const page = (head: string, body: string) => `<!DOCTYPE html>\n<html>\n${head}${body}</html>\n`;

    const cases: [string, string, string, string][] = [
        [
            'merges a second <head> into the first, skipping tags the first already has',
            page('<head>\n<title>a</title>\n</head>\n<head>\n<meta charset="utf-8">\n<title>b</title>\n</head>\n', '<body>\n<p>x</p>\n</body>\n'),
            'A second <head>. The first is on line 3. Merge Into First <head> moves its tags there, skipping any the first already has.',
            page('<head>\n<title>a</title>\n<meta charset="utf-8">\n</head>\n', '<body>\n<p>x</p>\n</body>\n')
        ],
        [
            'unwraps a <head> inside the first',
            page('<head>\n<title>a</title>\n<head>\n<meta charset="utf-8">\n</head>\n</head>\n', '<body>\n<p>x</p>\n</body>\n'),
            'A second <head>. The first is on line 3. Merge Into First <head> moves its tags there, skipping any the first already has.',
            page('<head>\n<title>a</title>\n<meta charset="utf-8">\n</head>\n', '<body>\n<p>x</p>\n</body>\n')
        ],
        [
            'merges a second <body> into the first',
            page('<head>\n<title>a</title>\n</head>\n', '<body>\n<p>x</p>\n</body>\n<body>\n<p>y</p>\n</body>\n'),
            'A second <body>. The first is on line 6. Merge Into First <body> moves its content there.',
            page('<head>\n<title>a</title>\n</head>\n', '<body>\n<p>x</p>\n<p>y</p>\n</body>\n')
        ],
        [
            'unwraps a <body> inside the first',
            page('<head>\n<title>a</title>\n</head>\n', '<body>\n<p>x</p>\n<body>\n<p>y</p>\n</body>\n</body>\n'),
            'A second <body>. The first is on line 6. Merge Into First <body> moves its content there.',
            page('<head>\n<title>a</title>\n</head>\n', '<body>\n<p>x</p>\n<p>y</p>\n</body>\n')
        ]
    ];

    for(const [ name, html, message, fixed ] of cases) {
        it(name, () => {
            const hints = lint(html);

            // One problem, underlined at the repeated start and end tags only.
            expect(hints).toHaveLength(1);
            expect(hints[0]).toMatchObject({ message, raw: hints[0].raw.startsWith('<head') ? '<head>' : '<body>' });
            expect(hints[0].ranges!.map(range => html.slice(range.from, range.to))).toEqual([ hints[0].raw, hints[0].raw.replace('<', '</') ]);

            // The fix leaves nothing behind.
            const result = applyFix(html, hints[0]);

            expect(result).toBe(fixed);
            expect(lint(result)).toEqual([]);
        });
    }
});

describe('Empty <style> tags', () => {
    const page = (head: string) => `<!DOCTYPE html>\n<html>\n<head>\n<title>x</title>\n${head}</head>\n<body>\n<p>x</p>\n</body>\n</html>\n`;
    const clean = page('');

    const cases: [string, string, string, string, string][] = [
        [ 'removes a <style> with only whitespace', page('<style type="text/css">\n    </style>\n'), '<style type="text/css">\n    </style>',
            'Empty <style> tag. It has no CSS, so Remove Empty Style removes it.', clean ],
        [ 'removes <style></style>', page('<style></style>\n'), '<style></style>',
            'Empty <style> tag. It has no CSS, so Remove Empty Style removes it.', clean ],
        [ 'removes a <style> with only comments', page('<style>/* nothing */</style>\n'), '<style>/* nothing */</style>',
            'Empty <style> tag. It has no CSS, so Remove Empty Style removes it.', clean ],
        [ 'removes an Outlook comment the empty <style> was all of', page('<!--[if mso]>\n<style>\n</style>\n<![endif]-->\n'), '<!--[if mso]>\n<style>\n</style>\n<![endif]-->',
            'Empty <style> tag, the only thing in this Outlook conditional comment. Remove Empty Style removes both.', clean ],
        [ 'keeps an Outlook comment that holds more', page('<!--[if mso]>\n<xml><o:x></o:x></xml>\n<style>\n</style>\n<![endif]-->\n'), '<style>\n</style>',
            'Empty <style> tag. It has no CSS, so Remove Empty Style removes it.', page('<!--[if mso]>\n<xml><o:x></o:x></xml>\n<![endif]-->\n') ],
    ];

    for(const [ name, html, raw, message, fixed ] of cases) {
        it(name, () => {
            const hints = lint(html);

            expect(hints).toHaveLength(1);
            expect(hints[0]).toMatchObject({ raw, message, type: 'warning', rule: { id: 'no-empty-style' }, fix: { title: 'Remove Empty Style' } });
            expect(applyFix(html, hints[0])).toBe(fixed);
            expect(lint(applyFix(html, hints[0]))).toEqual([]);
        });
    }

    it('leaves a <style> with CSS alone', () => {
        expect(lint(page('<style>p{color:red}</style>\n'))).toEqual([]);
    });

    const broken: [string, string, string][] = [
        [ 'one bare selector', page('<style>\n  p\n</style>\n'), '"p" has no { } block. Nothing valid is left, so Remove Broken CSS removes the whole <style> tag.' ],
        [ 'only bare selectors and the @media they empty', page('<style>\n  p\n  td\n  @media screen{\n    .pad\n  }\n</style>\n'),
            '3 selectors in this <style> block (lines 6–9) have no { } block, so they do nothing. Nothing valid is left, so Remove Broken CSS removes the whole <style> tag.' ],
        [ 'only bare selectors in an Outlook comment', page('<!--[if mso]>\n<style>\n  p\n  td\n</style>\n<![endif]-->\n'),
            '2 selectors in this <style> block (lines 7–8) have no { } block, so they do nothing. Nothing valid is left, so Remove Broken CSS removes the whole <style> tag and the Outlook comment around it.' ],
    ];

    for(const [ name, html, message ] of broken) {
        it(`Remove Broken CSS takes the whole <style> out when nothing valid is left: ${name}`, () => {
            const hints = lint(html);

            expect(hints).toHaveLength(1);
            expect(hints[0]).toMatchObject({ message, rule: { id: 'valid-style-blocks' }, fix: { title: 'Remove Broken CSS' } });
            // The underline is the whole element (and comment), exactly what goes.
            expect(hints[0].raw.startsWith('<style') || hints[0].raw.startsWith('<!--[if mso]>')).toBe(true);
            expect(applyFix(html, hints[0])).toBe(clean);
            expect(lint(applyFix(html, hints[0]))).toEqual([]);
        });
    }
});

describe('Empty conditional comments', () => {
    const page = (head: string) => `<!DOCTYPE html>\n<html>\n<head>\n<title>x</title>\n${head}</head>\n<body>\n<p>x</p>\n</body>\n</html>\n`;

    it.each([
        [ 'a revealed pair with nothing between', '<!--[if !mso]><!--><!--<![endif]-->' ],
        [ 'a revealed pair with only whitespace between', '<!--[if !mso]><!-->\n  <!--<![endif]-->' ],
        [ 'a hidden comment with nothing in it', '<!--[if mso]>\n<![endif]-->' ],
    ])('removes %s', (_, comment) => {
        const html = page(`${comment}\n`);
        const hints = lint(html);

        expect(hints).toHaveLength(1);
        expect(hints[0]).toMatchObject({ raw: comment, type: 'warning', rule: { id: 'conditional-comments' }, fix: { title: 'Remove Empty Comment' } });
        expect(applyFix(html, hints[0])).toBe(page(''));
    });

    it('leaves conditional comments with content alone', () => {
        expect(lint(page('<!--[if !mso]><!--><meta http-equiv="X-UA-Compatible" content="IE=edge"><!--<![endif]-->\n<!--[if mso]><xml></xml><![endif]-->\n'))).toEqual([]);
    });
});

describe('Runs of <br> tags', () => {
    const page = (body: string) => `<!DOCTYPE html>\n<html>\n<head>\n<title>x</title>\n</head>\n<body>\n${body}</body>\n</html>\n`;
    const brs = (count: number, indent = ' ') => Array.from({ length: count }, () => `${indent}<br>`).join('\n');

    it('removes a <div> that holds only line breaks and &nbsp;', () => {
        const html = page(`<p>x</p>\n<div>\n${brs(27)}\n &nbsp;</div>\n<p>y</p>\n`);
        const hints = lint(html);

        expect(hints).toHaveLength(1);
        expect(hints[0]).toMatchObject({
            type: 'warning',
            rule: { id: 'no-br-runs' },
            message: '27 <br> tags in a row only add blank space. Remove Line Breaks removes them and the <div> that holds only them.',
            fix: { title: 'Remove Line Breaks' }
        });
        // The underline is the whole <div>, exactly what goes.
        expect(hints[0].raw.startsWith('<div>') && hints[0].raw.endsWith('</div>')).toBe(true);
        expect(applyFix(html, hints[0])).toBe(page('<p>x</p>\n<p>y</p>\n'));
    });

    it('removes just the run when its parent holds more, or is a table cell', () => {
        for(const [ open, close ] of [ [ '<div>', '</div>' ], [ '<table><tr><td>', '</td></tr></table>' ] ]) {
            const html = page(`${open}text\n${brs(4)}\n${close}\n`);
            const hints = lint(html);

            expect(hints).toHaveLength(1);
            expect(hints[0].message).toBe('4 <br> tags in a row only add blank space. Remove Line Breaks removes them.');
            expect(hints[0].raw).toBe(brs(4).trim());
            expect(applyFix(html, hints[0])).toBe(page(`${open}text\n${close}\n`));
        }
    });

    it('leaves one or two line breaks, and breaks with text between them', () => {
        expect(lint(page('<p>a<br><br>b</p>\n<p>a<br>b<br>c<br>d</p>\n'))).toEqual([]);
    });

    it('counts <br/> and &nbsp; between them', () => {
        const html = page('<p>a<br/>&nbsp;<br />\n<br></p>\n');

        expect(lint(html)).toMatchObject([ { rule: { id: 'no-br-runs' }, raw: '<br/>&nbsp;<br />\n<br>' } ]);
    });
});

describe('Runs of <br> tags, with blank lines', () => {
    it('takes the blank lines right before the run too', () => {
        const html = '<!DOCTYPE html>\n<html>\n<head>\n<title>x</title>\n</head>\n<body>\n<p>x</p>\n  \n\n <br>\n <br>\n <br>\n</body>\n</html>\n';
        const hints = lint(html);

        expect(hints).toHaveLength(1);
        expect(applyFix(html, hints[0])).toBe('<!DOCTYPE html>\n<html>\n<head>\n<title>x</title>\n</head>\n<body>\n<p>x</p>\n</body>\n</html>\n');
    });
});
