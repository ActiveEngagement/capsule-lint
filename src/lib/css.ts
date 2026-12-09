import postcss from 'postcss';
import { Fix, position, removal } from './report';

/**
 * One CSS problem, located by absolute document offsets. `fix`, when there is
 * one, only ever removes something a browser ignores anyway, or adds the one
 * character the problem names (a missing `;` or `}`), so it is always safe.
 */
export type CssIssue = {
    type: 'error' | 'warning',
    message: string,
    from: number,
    to: number,
    fix?: Fix
};

// At-rules whose block holds rules, holds declarations, or that end with `;`.
const GROUP_RULES = /^@(-[a-z]+-)?(media|supports|document|layer|container|scope|keyframes)$/i;
const DECLARATION_RULES = /^@(-[a-z]+-)?(font-face|page|viewport|counter-style|property|font-feature-values)$/i;
const STATEMENT_RULES = /^@(import|charset|namespace|layer)$/i;

// Properties whose value legitimately holds `word:` (IE filters).
const COLON_VALUE_PROPS = /^-?(ms-)?(filter|behavior)$/i;

const PROPERTY_NAME = /^[*_]?-?-?[a-zA-Z_][\w-]*$/;

/** Shortens `text` for a message, on one line. */
export function quote(text: string, max = 40): string {
    const flat = text.replace(/\s+/g, ' ').trim();

    return `"${flat.length > max ? `${flat.slice(0, max - 1)}…` : flat}"`;
}

/** `text` with `pattern`'s matches blanked to `fill` (line breaks kept), so offsets don't move. */
function blank(text: string, pattern: RegExp, fill: string): string {
    return text.replace(pattern, match => match.replace(/[^\n]/g, fill));
}

/**
 * The CSS with everything that isn't CSS blanked out, offsets unchanged:
 * FreeMarker directives go (they sit between rules), `${…}` interpolations
 * become a placeholder word (they stand in for values), and `<!--`/`-->`,
 * which CSS ignores, go too. In attributes, entities (`&quot;`) become a word
 * so their `;` doesn't end the declaration.
 */
function mask(css: string, attribute: boolean): string {
    let text = blank(css, /\$\{[^}]*\}/g, 'x');

    text = blank(text, /<\/?[#@][^>]*>|\[\/?[#@][^\]]*\]/g, ' ');
    text = blank(text, /<!--|-->/g, ' ');

    if(attribute) {
        text = blank(text, /&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi, 'x');
    }

    return text;
}

/** Checks a whole stylesheet (a `<style>` block's content) that starts at `base` in the document. */
export function checkStylesheet(css: string, base = 0, doc?: string): CssIssue[] {
    const masked = mask(css, false);
    const scanner = new Scanner(css, masked, base, doc);

    scanner.ruleList(null);

    return scanner.issues.length ? scanner.issues : postcssIssues(masked, base, false);
}

/** Checks a `style` attribute's value that starts at `base` in the document. */
export function checkDeclarations(css: string, base = 0, doc?: string): CssIssue[] {
    const masked = mask(css, true);
    const scanner = new Scanner(css, masked, base, doc);

    scanner.declarations(null, null);

    return scanner.issues.length ? scanner.issues : postcssIssues(masked, base, true);
}

/**
 * The safety net: CSS this checker passes must also parse in PostCSS, the
 * parser capsule-capsulate inlines styles with, so nothing that lints clean
 * chokes downstream. Only consulted when the checker found nothing.
 */
function postcssIssues(css: string, base: number, attribute: boolean): CssIssue[] {
    try {
        postcss.parse(attribute ? `*{${css}}` : css);

        return [];
    }
    catch (e) {
        const error = e as { reason?: string, message?: string, line?: number, column?: number };
        let offset = 0;

        if(error.line != null) {
            for(let line = 1; line < error.line; line++) {
                offset = css.indexOf('\n', offset) + 1;
            }

            offset += (error.column ?? 1) - 1 - (attribute && error.line === 1 ? 2 : 0);
        }

        offset = Math.max(0, Math.min(offset, Math.max(0, css.length - 1)));

        return [ {
            type: 'error',
            message: `Invalid CSS: ${error.reason ?? error.message ?? 'parse error'}.`,
            from: base + offset,
            to: base + offset + 1
        } ];
    }
}

type Part = { from: number, to: number };

class Scanner {
    public issues: CssIssue[] = [];
    private pos = 0;
    /** Where an unclosed string or comment starts: it, not a selector, is the problem there. */
    private broken: number[] = [];

    constructor(
        private readonly css: string,
        private readonly src: string,
        private readonly base: number,
        private readonly doc?: string
    ) {}

    // MARK: Reporting

    private text(from: number, to: number): string {
        return this.css.slice(from, to);
    }

    /** The document line of an offset in this CSS. */
    private line(offset: number): number {
        if(this.doc !== undefined) {
            return position(this.doc, this.base + offset).line;
        }

        let line = 1;

        for(let i = 0; i < offset; i++) {
            if(this.css[i] === '\n') {
                line++;
            }
        }

        return line;
    }

    private issue(message: string, from: number, to: number, fix?: { title: string, changes: { from: number, to: number, insert: string }[] }, type: 'error' | 'warning' = 'error') {
        this.issues.push({
            type,
            message,
            from: this.base + from,
            to: this.base + Math.max(from + 1, to),
            fix: fix && {
                title: fix.title,
                changes: fix.changes.map(change => ({ ...change, from: this.base + change.from, to: this.base + change.to }))
            }
        });
    }

    private removeFix(title: string, from: number, to: number) {
        return { title, changes: [ { ...removal(this.css, from, to), insert: '' } ] };
    }

    /** `from`, moved back over comment lines right above it (`/* Phones *\/` heading an @media). */
    private withHeadingComments(from: number): number {
        let lineStart = this.css.lastIndexOf('\n', from - 1) + 1;

        if(this.css.slice(lineStart, from).trim()) {
            return from;
        }

        while(lineStart > 0) {
            const previous = this.css.lastIndexOf('\n', lineStart - 2) + 1;
            const line = this.css.slice(previous, lineStart - 1).trim();

            if(!/^\/\*[\s\S]*\*\/$/.test(line) || line.slice(2, -2).includes('*/')) {
                break;
            }

            from = previous;
            lineStart = previous;
        }

        return from;
    }

    // MARK: Lexing

    private get eof(): boolean {
        return this.pos >= this.src.length;
    }

    /** Skips whitespace and comments; reports a comment that never closes. */
    private skipSpace(): void {
        while(!this.eof) {
            const c = this.src[this.pos];

            if(/\s/.test(c)) {
                this.pos++;
            }
            else if(c === '/' && this.src[this.pos + 1] === '*') {
                this.skipComment();
            }
            else {
                return;
            }
        }
    }

    private skipComment(): void {
        const end = this.src.indexOf('*/', this.pos + 2);

        if(end < 0) {
            this.broken.push(this.pos);
            this.issue('Comment is never closed. Add "*/".', this.pos, this.pos + 2, {
                title: 'Close Comment',
                changes: [ { from: this.src.length, to: this.src.length, insert: ' */' } ]
            });
            this.pos = this.src.length;
        }
        else {
            this.pos = end + 2;
        }
    }

    private skipString(): void {
        const start = this.pos;
        const q = this.src[this.pos++];

        while(!this.eof) {
            const c = this.src[this.pos];

            if(c === '\\') {
                this.pos += 2;
            }
            else if(c === q) {
                this.pos++;

                return;
            }
            else if(c === '\n') {
                break;
            }
            else {
                this.pos++;
            }
        }

        this.broken.push(start);
        this.issue(`The ${q === '"' ? 'double' : 'single'} quote here is never closed. Add ${q}.`, start, start + 1);
    }

    /**
     * Reads up to one of `stops` outside strings, comments and parentheses
     * (`{` and `}` stop even inside parentheses, so one stray `(` can't swallow
     * the rest of the sheet). With `atRules`, an at-rule that starts its own
     * line also stops the read. Returns the stop found, '' at the end.
     */
    private readUntil(stops: string, atRules = false): string {
        let depth = 0;
        const start = this.pos;

        while(!this.eof) {
            const c = this.src[this.pos];

            if(c === '"' || c === '\'') {
                this.skipString();
                continue;
            }

            if(c === '/' && this.src[this.pos + 1] === '*') {
                this.skipComment();
                continue;
            }

            if(c === '(') {
                depth++;
            }
            else if(c === ')') {
                depth = Math.max(0, depth - 1);
            }
            else if(c === '{' || c === '}') {
                if(stops.includes(c)) {
                    return c;
                }
            }
            else if(c === ';' && depth === 0 && stops.includes(c)) {
                return c;
            }
            else if(c === '@' && atRules && this.pos > start && this.startsLine(start, this.pos)) {
                return '@';
            }

            this.pos++;
        }

        return '';
    }

    /** Whether only whitespace (or comments) sits between the last line break and `at`. */
    private startsLine(start: number, at: number): boolean {
        const before = this.src.slice(start, at).replace(/\/\*[\s\S]*?\*\//g, '');
        const lastBreak = before.lastIndexOf('\n');

        return lastBreak >= 0 && !before.slice(lastBreak + 1).trim();
    }

    /** [from, to) narrowed past whitespace and comments. */
    private trim(from: number, to: number): Part {
        while(from < to) {
            if(/\s/.test(this.src[from])) {
                from++;
            }
            else if(this.src.startsWith('/*', from)) {
                const end = this.src.indexOf('*/', from + 2);

                if(end < 0 || end + 2 > to) {
                    break;
                }

                from = end + 2;
            }
            else {
                break;
            }
        }

        while(to > from) {
            if(/\s/.test(this.src[to - 1])) {
                to--;
            }
            else if(this.src.slice(from, to).endsWith('*/')) {
                const start = this.src.lastIndexOf('/*', to - 3);

                if(start < from) {
                    break;
                }

                to = start;
            }
            else {
                break;
            }
        }

        return { from, to };
    }

    // MARK: Rules

    /** Rules up to the `}` that closes the block opened at `open` (or the end). */
    ruleList(open: { at: number, name: string } | null): void {
        while(true) {
            this.skipSpace();

            if(this.eof) {
                if(open) {
                    this.unclosed(open);
                }

                return;
            }

            const c = this.src[this.pos];

            if(c === '}') {
                if(open) {
                    this.pos++;

                    return;
                }

                this.issue('Extra "}" with no matching "{".', this.pos, this.pos + 1, this.removeFix('Remove "}"', this.pos, this.pos + 1));
                this.pos++;
                continue;
            }

            if(c === ';') {
                this.pos++;
                continue;
            }

            const start = this.pos;
            const stop = this.readUntil('{};', true);
            const prelude = this.trim(start, this.pos);

            if(this.src[prelude.from] === '@') {
                this.atRule(prelude, stop);
            }
            else {
                this.rule(prelude, stop);
            }
        }
    }

    private unclosed(open: { at: number, name: string }): void {
        this.issue(
            `${quote(open.name)} is never closed. Add "}".`,
            open.at,
            open.at + open.name.length,
            { title: 'Add "}"', changes: [ { from: this.src.length, to: this.src.length, insert: '}' } ] }
        );
    }

    /**
     * A selector's lines, grouped into the selectors they really are: a line
     * break after a comma or combinator continues the selector; any other line
     * break means the line before it lost its `{ … }` block.
     */
    private selectorParts(range: Part): Part[] {
        const masked = this.src.slice(range.from, range.to).replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, ' '));
        const parts: Part[] = [];
        let offset = range.from;
        let previousIndent = Infinity;

        for(const line of masked.split('\n')) {
            const part = this.trim(offset, offset + line.length);
            offset += line.length + 1;

            if(part.from === part.to) {
                continue;
            }

            const previous = parts[parts.length - 1];
            const indent = part.from - (this.src.lastIndexOf('\n', part.from - 1) + 1);
            const continues = previous && (
                /[,>+~(]$/.test(this.src.slice(previous.from, previous.to))
                || /^[,>+~)]/.test(this.src.slice(part.from, part.to))
                // Indented deeper than the line before: written as one selector.
                || indent > previousIndent
            );

            previousIndent = continues ? previousIndent : indent;

            if(continues) {
                previous.to = part.to;
            }
            else {
                parts.push(part);
            }
        }

        return parts;
    }

    private rule(prelude: Part, stop: string): void {
        const parts = this.selectorParts(prelude);

        // A selector that runs into an unclosed string or comment is reported
        // as that, once.
        if(parts.some(part => this.broken.some(at => part.from <= at && at < part.to))) {
            if(stop === '{' || stop === ';') {
                this.pos++;
            }

            if(stop === '{') {
                this.skipBlock({ at: prelude.from, name: this.text(prelude.from, prelude.to) });
            }

            return;
        }

        if(stop === '{') {
            const selector = parts.pop();

            if(!selector) {
                const at = this.pos;
                this.pos++;
                this.skipBlock({ at, name: '{' });
                this.issue('This { } block has no selector.', at, at + 1, this.removeFix('Remove Block', at, this.pos));

                return;
            }

            const name = this.text(selector.from, selector.to);

            for(const part of parts) {
                this.issue(
                    `${quote(this.text(part.from, part.to))} has no { } block, so CSS merges it into the ${quote(name, 30)} rule on line ${this.line(selector.from)}, which stops working.`,
                    part.from,
                    part.to,
                    this.removeFix('Remove Selector', part.from, part.to)
                );
            }

            this.pos++;
            this.declarations({ at: selector.from, name }, name);

            return;
        }

        for(const [ index, part ] of parts.entries()) {
            const last = index === parts.length - 1;
            const semicolon = last && stop === ';';

            this.issue(
                semicolon
                    ? `${quote(this.text(part.from, part.to))} ends with ";" instead of a { } block.`
                    : `${quote(this.text(part.from, part.to))} has no { } block.`,
                part.from,
                part.to,
                this.removeFix('Remove Selector', part.from, semicolon ? this.pos + 1 : part.to)
            );
        }

        if(stop === ';') {
            this.pos++;
        }
    }

    private atRule(prelude: Part, stop: string): void {
        const text = this.text(prelude.from, prelude.to);
        const name = this.src.slice(prelude.from, prelude.to).match(/^@[\w-]*/)![0];

        if(stop === '{') {
            const at = prelude.from;
            this.pos++;

            if(GROUP_RULES.test(name)) {
                const before = this.issues.length;
                const bodyStart = this.pos;
                this.ruleList({ at, name: text });

                if(this.issues.length === before && !this.src.slice(bodyStart, this.pos - 1).replace(/\/\*[\s\S]*?\*\//g, '').trim()) {
                    this.issue(`${quote(text)} is empty.`, prelude.from, prelude.to, this.removeFix(`Remove ${name}`, this.withHeadingComments(prelude.from), this.pos), 'warning');
                }
            }
            else if(DECLARATION_RULES.test(name)) {
                this.declarations({ at, name: text }, null);
            }
            else {
                this.skipBlock({ at, name: text });
            }

            return;
        }

        if(stop === ';') {
            this.pos++;

            if(GROUP_RULES.test(name) || DECLARATION_RULES.test(name)) {
                this.issue(`${name} needs a { } block, not ";".`, prelude.from, prelude.to + 1, this.removeFix(`Remove ${name}`, prelude.from, prelude.to + 1));
            }

            return;
        }

        if(STATEMENT_RULES.test(name)) {
            this.issue(`${quote(text)} is missing its ";".`, prelude.from, prelude.to, {
                title: 'Add ";"', changes: [ { from: prelude.to, to: prelude.to, insert: ';' } ]
            });

            return;
        }

        this.issue(`${quote(text)} has no { } block.`, prelude.from, prelude.to, this.removeFix(`Remove ${name}`, this.withHeadingComments(prelude.from), prelude.to));
    }

    /** Skips a block this checker doesn't look inside, through its closing `}`. */
    private skipBlock(open: { at: number, name: string }): void {
        let depth = 1;

        while(!this.eof) {
            const stop = this.readUntil('{}');

            if(stop === '{') {
                depth++;
            }
            else if(stop === '}' && --depth === 0) {
                this.pos++;

                return;
            }

            this.pos++;
        }

        this.unclosed(open);
    }

    // MARK: Declarations

    /**
     * Declarations up to the `}` that closes the block opened at `open`, or
     * to the end of a `style` attribute when `open` is null.
     */
    declarations(open: { at: number, name: string } | null, selector: string | null): void {
        let count = 0;

        while(true) {
            this.skipSpace();

            if(this.eof) {
                if(open) {
                    this.unclosed(open);
                }

                return;
            }

            const c = this.src[this.pos];

            if(c === '}') {
                if(open) {
                    this.pos++;

                    if(!count && selector) {
                        this.issue(`${quote(selector)} has an empty { } block.`, open.at, open.at + selector.length, this.removeFix('Remove Rule', open.at, this.pos), 'warning');
                    }

                    return;
                }

                this.issue('Extra "}" in a style attribute.', this.pos, this.pos + 1, this.removeFix('Remove "}"', this.pos, this.pos + 1));
                this.pos++;
                continue;
            }

            if(c === ';') {
                this.pos++;
                continue;
            }

            const start = this.pos;
            const stop = this.readUntil(';{}');

            if(stop === '{') {
                if(this.nested(open, start)) {
                    return;
                }

                continue;
            }

            this.declaration(this.trim(start, this.pos));
            count++;

            if(stop === ';') {
                this.pos++;
            }
        }
    }

    /**
     * A `{` inside a declaration block. When the line before it has no `:`
     * (`.b {`), the block before it lost its `}`: report that, and hand the
     * new rule back to the rule list (returns true). Otherwise it's a nested
     * rule (`&:hover {`), which email clients don't support: report it and
     * skip it (returns false).
     */
    private nested(open: { at: number, name: string } | null, start: number): boolean {
        const lineStart = Math.max(start, this.src.lastIndexOf('\n', this.pos - 1) + 1);
        const head = this.trim(lineStart, this.pos);
        const headText = this.src.slice(head.from, head.to);
        // A selector on a line of its own: the block before it lost its "}".
        // (`&…` is CSS nesting, which gets its own message.)
        const ownLine = this.src.slice(this.src.lastIndexOf('\n', head.from - 1) + 1, head.from).trim() === ''
            && this.src.lastIndexOf('\n', head.from - 1) >= 0;
        const looksLikeSelector = head.from < head.to && !headText.startsWith('&')
            && (ownLine || !headText.includes(':'));

        if(open && looksLikeSelector && (ownLine || lineStart > start)) {
            const before = this.trim(start, lineStart);

            if(before.from < before.to) {
                this.declaration(before);
            }

            const at = before.from < before.to ? before.to : this.trim(open.at, lineStart).to;

            this.issue(
                `${quote(open.name)} is missing its closing "}".`,
                open.at,
                open.at + open.name.length,
                { title: 'Add "}"', changes: [ { from: at, to: at, insert: before.from < before.to && this.src[at - 1] !== ';' ? ';}' : '}' } ] }
            );

            this.pos = lineStart;

            return true;
        }

        const rule = this.trim(start, this.pos);
        const name = this.text(rule.from, rule.to);
        const blockStart = this.pos;

        this.pos++;
        this.skipBlock({ at: rule.from, name });
        this.issue(
            open
                ? `Nested rule ${quote(name)} doesn't work in email CSS. Move it out of ${quote(open.name, 30)}.`
                : name ? `A style attribute can't hold a rule like ${quote(name)}.` : 'A style attribute can\'t contain a { } block.',
            rule.from,
            Math.max(rule.to, blockStart),
            this.removeFix('Remove Rule', rule.from, this.pos)
        );

        return false;
    }

    private declaration(range: Part): void {
        if(range.from === range.to) {
            return;
        }

        const text = this.text(range.from, range.to);
        const src = this.src.slice(range.from, range.to);
        const colon = topLevelIndex(src, ':');
        const remove = this.removeFix('Remove Declaration', range.from, this.src[range.to] === ';' ? range.to + 1 : range.to);

        if(colon < 0) {
            this.issue(
                /^[\w-]+$/.test(src)
                    ? `${quote(text)} is missing ":" and a value.`
                    : `${quote(text)} is missing the ":" between property and value.`,
                range.from,
                range.to,
                remove
            );

            return;
        }

        const prop = this.trim(range.from, range.from + colon);
        const propName = this.src.slice(prop.from, prop.to);
        const value = this.trim(range.from + colon + 1, range.to);
        const valueText = this.src.slice(value.from, value.to);

        if(!propName) {
            this.issue(`${quote(text)} has no property name.`, range.from, range.to, remove);

            return;
        }

        if(!PROPERTY_NAME.test(propName)) {
            this.issue(`${quote(propName)} is not a valid property name.`, prop.from, prop.to, remove);

            return;
        }

        if(!valueText.replace(/!\s*important$/i, '').trim()) {
            this.issue(`${quote(propName)} has no value.`, range.from, range.to, remove);

            return;
        }

        if(!COLON_VALUE_PROPS.test(propName)) {
            const missed = missedSemicolon(valueText);

            if(missed) {
                const at = value.from + missed.index;
                const insertAt = this.trim(value.from, at).to;

                this.issue(
                    `Missing ";" before ${quote(missed.prop)}.`,
                    at,
                    at + missed.prop.length,
                    { title: 'Add ";"', changes: [ { from: insertAt, to: insertAt, insert: ';' } ] }
                );

                return;
            }
        }

        const bang = valueText.match(/!\s*([a-z]+)\s*$/i);

        if(bang && bang[1].toLowerCase() !== 'important') {
            const at = value.from + bang.index!;

            this.issue(`${quote(bang[0].trim())} should be "!important".`, at, value.to, {
                title: 'Use !important', changes: [ { from: at, to: value.to, insert: '!important' } ]
            });

            return;
        }

        if(depthAfter(valueText) > 0) {
            this.issue(`${quote(propName)} has a "(" that is never closed.`, value.from, value.to);
        }
    }
}

/** Index of `char` outside strings and parentheses, or -1. */
function topLevelIndex(text: string, char: string): number {
    let depth = 0;
    let q = '';

    for(let i = 0; i < text.length; i++) {
        const c = text[i];

        if(q) {
            if(c === '\\') {
                i++;
            }
            else if(c === q) {
                q = '';
            }
        }
        else if(c === '"' || c === '\'') {
            q = c;
        }
        else if(c === '(') {
            depth++;
        }
        else if(c === ')') {
            depth = Math.max(0, depth - 1);
        }
        else if(c === char && depth === 0) {
            return i;
        }
    }

    return -1;
}

/** Unclosed parentheses at the end of `text`. */
function depthAfter(text: string): number {
    let depth = 0;
    let q = '';

    for(let i = 0; i < text.length; i++) {
        const c = text[i];

        if(q) {
            if(c === '\\') {
                i++;
            }
            else if(c === q) {
                q = '';
            }
        }
        else if(c === '"' || c === '\'') {
            q = c;
        }
        else if(c === '(') {
            depth++;
        }
        else if(c === ')') {
            depth = Math.max(0, depth - 1);
        }
    }

    return depth;
}

/**
 * Where a value runs into the next declaration (`Arial sans-serif
 * background:blue`): a word followed by `:` after whitespace, outside strings
 * and parentheses.
 */
function missedSemicolon(value: string): { index: number, prop: string } | null {
    const colon = topLevelIndex(value, ':');

    if(colon < 0) {
        return null;
    }

    const match = value.slice(0, colon).match(/\s([a-zA-Z-][\w-]*)\s*$/);

    if(!match) {
        return null;
    }

    return { index: match.index! + 1, prop: match[1] };
}
