import { removal } from './report';

/** Whether CSS holds nothing that does anything: only whitespace and comments. */
export function isEmptyCss(css: string): boolean {
    return !css.replace(/\/\*[\s\S]*?(\*\/|$)/g, '').trim();
}

/** A <style> element's start tag, content and end, in absolute offsets. */
export type StyleElement = { from: number, to: number };

/** Where the `</style>` that closes content ending at `contentTo` ends. */
export function styleEnd(html: string, contentTo: number): number {
    const match = /^<\/style\s*>/i.exec(html.slice(contentTo));

    return match ? contentTo + match[0].length : contentTo;
}

/**
 * What to remove to take a <style> element out cleanly: its whole lines, or,
 * when it is all an Outlook `<!--[if mso]>…<![endif]-->` holds, that whole
 * comment, so no empty conditional comment is left behind.
 */
export function styleRemoval(html: string, element: StyleElement, comment?: { from: number, to: number }): { from: number, to: number } {
    if(comment) {
        const raw = html.slice(comment.from, comment.to);
        const rest = raw.slice(0, element.from - comment.from) + raw.slice(element.to - comment.from);

        if(/^<!--\s*\[if\b[^\]]*\]>\s*<!\[endif\]\s*-->$/i.test(rest)) {
            return removal(html, comment.from, comment.to);
        }
    }

    return removal(html, element.from, element.to);
}
