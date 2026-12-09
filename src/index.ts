import { HTMLHint } from 'htmlhint';
import { Hint, Rule, Ruleset } from 'htmlhint/types';
import defaultConfig from './capsule.config';
import rules from './rules';
import { HeadValidChildrenOptions } from './rules/head-valid-children';
import { ValidPathFormatOptions } from './rules/valid-path-format';

Object.keys(rules).forEach((key) => {
    HTMLHint.addRule(rules[key]);
});

export * from './parser';
import type { Fix } from './lib/report';
export type { Change, Fix } from './lib/report';

export {
    defaultConfig
};

const FREEMARKER_RULE_IDS = ['freemarker-tags'];

type CapsuleRuleset = Ruleset & {
    'html-valid-children'?: HeadValidChildrenOptions,
    'valid-path-format'?: ValidPathFormatOptions
    'valid-style-attrs'?: boolean | 'each',
    'valid-style-blocks'?: boolean | 'each'
}

type LintOptions = {
    htmlLinting?: boolean
}

export type {
    CapsuleRuleset,
    Hint,
    LintOptions,
    Rule,
    Ruleset
};

// Structure errors that two documents run together always cause. When
// single-document reports the real problem, these only repeat it.
const DOCUMENT_CASCADE = new Set([
    'body-no-duplicates',
    'head-body-descendents-html',
    'head-no-duplicates',
    'head-valid-children',
    'html-no-duplicates',
    'html-root-node',
    'html-valid-children',
    'html-valid-children-order'
]);

// Rules that also report a repeated <head> or <body>, as misplaced.
const SECTION_PLACEMENT = new Set([
    'head-body-descendents-html',
    'head-valid-children',
    'html-valid-children',
    'html-valid-children-order'
]);

const isDocumentTag = (hint: Hint) => /^<(html|head|body)\b/i.test(hint.raw);

/**
 * A hint, and the fix for it when there is a safe one. `ranges` (absolute
 * offsets) are set when the fix removes several separate stretches: each is
 * underlined, and together they are exactly what the fix removes.
 */
export type CapsuleHint = Hint & { fix?: Fix, ranges?: { from: number, to: number }[] };

export function lint(html: string, ruleset?: CapsuleRuleset, options?: LintOptions): CapsuleHint[] {
    const activeRuleset = ruleset ?? defaultConfig;

    const effectiveRuleset = options?.htmlLinting === false
        ? Object.fromEntries(
            Object.entries(activeRuleset).filter(([key]) => FREEMARKER_RULE_IDS.includes(key))
          )
        : activeRuleset;

    let hints: CapsuleHint[] = HTMLHint.verify(html, effectiveRuleset).map(error => {
        error.rule.link = error.rule.link.replace(
            /https:\/\/htmlhint\.com\/(?:docs\/user-guide\/)?rules\//,
            'https://thecapsule.email/docs/codes/'
        );

        return error;
    });

    if(hints.some(hint => hint.rule.id === 'single-document')) {
        hints = hints.filter(hint => !DOCUMENT_CASCADE.has(hint.rule.id)
            && !(hint.rule.id === 'tag-pair' && isDocumentTag(hint)));
    }

    // A repeated <head> or <body> is one problem: drop the placement errors
    // that only say the same tag is in the wrong spot.
    const repeated = new Set(hints
        .filter(hint => hint.rule.id === 'head-no-duplicates' || hint.rule.id === 'body-no-duplicates')
        .map(hint => `${hint.line}:${hint.col}`));

    if(repeated.size) {
        hints = hints.filter(hint => !(SECTION_PLACEMENT.has(hint.rule.id) && repeated.has(`${hint.line}:${hint.col}`)));
    }

    // Top to bottom, so the list reads like the document. (Stable: hints at
    // the same spot keep their rule order.)
    return hints
        .map((hint, index) => ({ hint, index }))
        .sort((a, b) => a.hint.line - b.hint.line || a.hint.col - b.hint.col || a.index - b.index)
        .map(({ hint }) => hint);
}
