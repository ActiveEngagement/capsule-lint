---
"capsule-lint": minor
---

Clearer, more accurate lint for badly broken emails, with safe fixes on the hints.

- New `valid-style-blocks` rule checks `<style>` blocks (and the CSS inside `<!--[if mso]>` comments) with a recovering checker that reports every problem, each underlined at its own text: selectors with no `{ }` block (and which rule they silently merge into), at-rules without a block, blocks that never close or lost their `}`, stray `}`, nested rules, missing `;` or `:`, empty values, misspelled `!important`, unclosed strings and comments. PostCSS stays as a safety net. A block with several problems is reported once, at the first, with one fix (Remove Broken CSS) that repairs the whole block and underlines exactly what it removes (hint `ranges`), never the valid rules between, including what the repairs leave behind, so fixing never uncovers more CSS errors; set the rule to `"each"` to list every problem.  `valid-style-attrs` now covers only `style` attributes, with the same messages and grouping, and finds every bad declaration instead of the first.
- New `single-document` rule reports a second document at its `<html>` tag, and `lint()` drops the duplicate `<html>`/`<head>`/`<body>` errors that only repeat it.
- New `doctype-no-duplicates` rule: a second `<!DOCTYPE>`, with a fix that removes it.
- `head-no-duplicates` and `body-no-duplicates` report a repeated `<head>` or `<body>` once, underlined at its own start and end tags, with one fix (Merge Into First `<head>`/`<body>`) that moves its content into the first; for `<head>` it skips any `<title>`, `<base>` or `<meta>` the first already has. The placement errors for the same tag are dropped.
- New `conditional-comments` rule: a stray `<!--<![endif]-->`, a conditional comment that never closes, or one with nothing in it (Remove Empty Comment).
- New `no-br-runs` warning: three or more `<br>` tags in a row (only whitespace or `&nbsp;` between), with Remove Line Breaks, which also removes a `<div>`, `<center>`, `<span>` or `<font>` that holds nothing else.
- New `no-empty-style` rule: a `<style>` with no CSS (Remove Empty Style removes it, and the Outlook comment around it when it was all that comment held). Remove Broken CSS takes out a `<style>` it would leave empty the same way.
- New `head-no-duplicate-tags` rule: a repeated `<title>`, `<base>`, charset or same-named `<meta>` in one `<head>`.
- `tag-pair` messages are short ("`<td>` and 14 tags around it are never closed. Close them before `</html>` on line 249."), and an unclosed custom marker like `<custom type="tracking">` is reported as needing to self-close.
- Shorter messages for the document-structure rules; `head-valid-children` now checks every child (it stopped at the first valid one).
- Hints carry an optional `fix` (`{ title, changes: [{ from, to, insert }] }`, absolute offsets) when a mechanical fix is safe, and `lint()` returns hints top to bottom.
