import { readFileSync } from 'fs';
import { resolve } from 'path';
import { CapsuleHint, Change, defaultConfig as lintConfig, lint } from '../src/index';

const brokenEmail = readFileSync(resolve(__dirname, 'examples/broken-email/document.html'), 'utf8');

/** Applies every hint's fix that doesn't overlap one already taken, back to front. */
function applyFixes(html: string, hints: CapsuleHint[]): string {
    const changes: Change[] = [];

    for(const change of hints.flatMap(hint => hint.fix?.changes ?? [])) {
        if(!changes.some(taken => change.from < taken.to && taken.from < change.to)) {
            changes.push(change);
        }
    }

    return changes
        .sort((a, b) => b.from - a.from)
        .reduce((text, change) => text.slice(0, change.from) + change.insert + text.slice(change.to), html);
}

describe('lint() on a badly broken email', () => {
    const hints = lint(brokenEmail);

    it('Reports the second document once, without the duplicate html/head/body cascade.', () => {
        const ids = hints.map(hint => hint.rule.id);

        expect(ids.filter(id => id === 'single-document')).toHaveLength(1);
        expect(hints.find(hint => hint.rule.id === 'single-document')).toMatchObject({ line: 94, raw: '<html>' });
        expect(hints.find(hint => hint.rule.id === 'doctype-no-duplicates')).toMatchObject({ line: 93, fix: { title: 'Remove Duplicate' } });
        expect(ids).not.toContain('html-no-duplicates');
        expect(ids).not.toContain('head-no-duplicates');
        expect(ids).not.toContain('body-no-duplicates');
        expect(ids).not.toContain('head-body-descendents-html');
        expect(ids).not.toContain('html-valid-children');
        expect(hints.some(hint => hint.rule.id === 'tag-pair' && hint.raw.startsWith('<html'))).toBe(false);
    });

    it('Reports each broken <style> block once, not one "Unknown word".', () => {
        const css = hints.filter(hint => hint.rule.id === 'valid-style-blocks');

        // Underlined where the fix removes: the bare selectors and the
        // emptied @media (braces and heading comment too), never the valid
        // rules between them.
        expect(css.map(hint => [ hint.line, hint.raw.split('\n')[0] ])).toEqual([ [ 101, 'ReadMsgBody' ], [ 136, '<!--[if mso]>' ] ]);
        expect(css[0].ranges!.map(range => brokenEmail.slice(range.from, range.to).split('\n').map(line => line.trim())))
            .toEqual([
                [ 'ReadMsgBody', '.ExternalClass', '.ExternalClass,.ExternalClass p,.ExternalClass span,.ExternalClass font,.ExternalClass td,.ExternalClass div' ],
                [ 'p', 'table', 'table td', 'img', 'a img' ],
                expect.arrayContaining([ '.container', '@-ms-viewport', '/* Phones */', '/* Small phones */', '}' ])
            ]);
        expect(css[0].ranges!.every(range => !/\{[^}]*:/.test(brokenEmail.slice(range.from, range.to)))).toBe(true);
        expect(css[0].message).toBe('25 selectors in this <style> block (lines 101–133) have no { } block, so they do nothing.'
            + ' Remove Broken CSS deletes only the underlined CSS: those selectors and the @media they leave empty. Every valid rule stays.');
        expect(css[1].message).toBe('"body,table,td,p,a,span" has no { } block. Nothing valid is left, so Remove Broken CSS removes the whole <style> tag and the Outlook comment around it.');
    });

    it('Reports every bare selector when asked for each problem.', () => {
        const each = lint(brokenEmail, { 'valid-style-blocks': 'each' });

        expect(each).toHaveLength(26);
        expect(each.find(hint => hint.raw === 'ReadMsgBody')?.message).toContain('"html" rule on line 104');
    });

    it('Underlines only the offending text.', () => {
        for(const hint of hints) {
            const lines = brokenEmail.split('\n');
            const offset = lines.slice(0, hint.line - 1).reduce((sum, line) => sum + line.length + 1, 0) + hint.col - 1;

            expect(brokenEmail.slice(offset, offset + hint.raw.length)).toBe(hint.raw);
        }
    });

    it('Lists hints top to bottom.', () => {
        const positions = hints.map(hint => hint.line * 10000 + hint.col);

        expect(positions).toEqual([ ...positions ].sort((a, b) => a - b));
    });

    it('Has a fix for everything but the second document, and the fixes leave far fewer problems.', () => {
        expect(hints.filter(hint => !hint.fix).map(hint => hint.rule.id)).toEqual([ 'single-document' ]);

        const fixed = lint(applyFixes(brokenEmail, hints));

        expect(fixed.filter(hint => hint.rule.id === 'valid-style-blocks' && hint.type === 'error')).toHaveLength(0);
        expect(fixed.filter(hint => hint.rule.id === 'conditional-comments')).toHaveLength(0);
        expect(fixed.filter(hint => hint.rule.id === 'head-no-duplicate-tags')).toHaveLength(0);
    });
});

describe('lint() on a file with two doctypes but one <html>', () => {
    it('Reports just the extra doctype, not a second document.', () => {
        const html = readFileSync(resolve(__dirname, 'examples/doctype-no-duplicates/document.html'), 'utf8');

        expect(lint(html).map(hint => hint.rule.id)).toEqual([ 'doctype-no-duplicates' ]);
    });
});

describe('Underlines', () => {
    const examples = [ 'broken-email', 'head-no-duplicate-tags', 'conditional-comments', 'tag-pair/custom-marker',
        'valid-style-blocks/stray-and-nested', 'valid-style-blocks/edge-cases', 'valid-style-attrs' ];

    it.each(examples)('cover exactly what a removing fix removes, in %s', name => {
        const html = readFileSync(resolve(__dirname, `examples/${name}/document.html`), 'utf8');

        for(const options of [ undefined, { ...lintConfig, 'valid-style-blocks': 'each', 'valid-style-attrs': 'each' } as const ]) {
            for(const hint of lint(html, options)) {
                const changes = hint.fix?.changes ?? [];

                if(!changes.length || changes.some(change => change.insert)) {
                    continue;
                }

                // Each removed stretch, less the whitespace around it.
                const removed = [ ...changes ]
                    .sort((a, b) => a.from - b.from)
                    .map(change => html.slice(change.from, change.to).trim())
                    .filter(Boolean);
                const underlined = hint.ranges
                    ? hint.ranges.map(range => html.slice(range.from, range.to))
                    : [ hint.raw ];

                expect(underlined, hint.message).toEqual(removed);
                expect(hint.raw).toBe(underlined[0]);
            }
        }
    });
});

describe('Fixes', () => {
    const cases: [string, string, string][] = [
        [ 'removes a bare selector', '<style>\np\n.a{color:red}\n</style>', '<style>\n.a{color:red}\n</style>' ],
        [ 'adds a missing semicolon', '<p style="color:red background:blue"></p>', '<p style="color:red; background:blue"></p>' ],
        [ 'adds a missing "}"', '<style>\n.a{color:red;\n.b{color:blue}\n</style>', '<style>\n.a{color:red;}\n.b{color:blue}\n</style>' ],
        [ 'self-closes a custom marker', '<div><custom type="x"></div>', '<div><custom type="x"/></div>' ],
        [ 'removes a stray end tag', '<div></div>\n</span>\n', '<div></div>\n' ],
        [ 'removes a stray endif', '<head><!--<![endif]--><title>x</title></head>', '<head><title>x</title></head>' ],
    ];

    for(const [ name, html, expected ] of cases) {
        it(name, () => {
            const hints = lint(html).filter(hint => hint.fix);

            expect(hints.length).toBeGreaterThan(0);
            expect(applyFixes(html, hints.slice(0, 1))).toBe(expected);
        });
    }
});
