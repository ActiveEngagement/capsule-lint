## [0.5.4](https://github.com/ActiveEngagement/capsule-lint/compare/v0.5.3...v0.5.4) (2024-11-20)

## 0.10.0

### Minor Changes

- e1c1d90: Clearer, more accurate lint for badly broken emails, with safe fixes on the hints.

  - New `valid-style-blocks` rule checks `<style>` blocks (and the CSS inside `<!--[if mso]>` comments) with a recovering checker that reports every problem, each underlined at its own text: selectors with no `{ }` block (and which rule they silently merge into), at-rules without a block, blocks that never close or lost their `}`, stray `}`, nested rules, missing `;` or `:`, empty values, misspelled `!important`, unclosed strings and comments. PostCSS stays as a safety net. A block with several problems is reported once, at the first, with one fix (Remove Broken CSS) that repairs the whole block and underlines exactly what it removes (hint `ranges`), never the valid rules between, including what the repairs leave behind, so fixing never uncovers more CSS errors; set the rule to `"each"` to list every problem. `valid-style-attrs` now covers only `style` attributes, with the same messages and grouping, and finds every bad declaration instead of the first.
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

## 0.9.0

### Minor Changes

- d589304: Validate CSS with a real parser instead of string-splitting, and extend
  coverage to `<style>` blocks.

  `valid-style-attrs` previously validated inline `style` attributes with a
  hand-rolled split-on-`;` heuristic that missed structural errors — most notably
  a missing semicolon that silently merges two declarations
  (e.g. `font-family:...sans-serif background-color:transparent`), which then made
  `capsule-capsulate` throw downstream. It now parses each chunk with PostCSS (the
  same engine capsulate uses to inline styles via juice) and inspects the parsed
  AST for empty properties/values, so anything that lints clean is safe downstream
  and no regex is involved. The rule also now validates the CSS inside `<style>`
  blocks, reporting errors at their true document line/column, not just inline
  `style` attributes.

## 0.8.0

### Minor Changes

- 6a396d3: Enable the `attr-value-no-duplication` rule in the default config.

  HTMLHint 1.9.x (already in range via `^1.1.4`) added this rule, which flags
  duplicate values within an attribute (e.g. `class="btn btn"`). It checks
  `class` by default and is configurable to other attributes.

## 0.7.2

### Patch Changes

- a2ff0ab: Skip the FreeMarker tokenizer for text with no FreeMarker markers.

  The `freemarker-tags` and `spec-char-escape` rules ran every text chunk through the Peggy parser, which dominated whole-document lint time (~60% on a 1MB email). Every construct the grammar recognizes opens with `<#`, `</#`, `<@`, `</@` or `${`, so chunks without any marker now bypass the parse — a ~3x speedup on documents whose text is mostly plain, with identical diagnostics.

## 0.7.1

### Patch Changes

- c05114a: Improve the `freemarker-tags` error output when a directive fails to parse (e.g. a mistyped `<#assgn>`):

  - Replaces Peggy's "expected `<#attempt>`, `<#autoesc>`, …" alternative dump with a focused message that names the offending directive (`Unrecognized`/`Malformed FreeMarker directive "<#assgn>"`).
  - Confines the reported range to the failing line instead of the entire (possibly multi-line) text chunk, which the editor would otherwise underline in full.
  - Salvages `<#if>`/`<#list>` opens from a failed chunk so their closing tags are no longer reported as unpaired ("no start tag") — the error stays on the directive that actually broke.

## 0.7.0

### Minor Changes

- 8547a21: Expand FreeMarker grammar coverage so valid FTL is no longer flagged as invalid:

  - Default (`!`) and exists (`??`) operators, e.g. `${user.name!"Friend"}`, `<#if x??>`
  - Sequence and hash literals, e.g. `<#assign items = ["a", "b"]>`, `<#list ["x"] as y>`
  - Multiple assignments on one directive, e.g. `<#assign x = 1 y = 2>`
  - Optional `as` clause on `<#list>` to support the `<#list xs><#items as x>...</#items></#list>` form
  - Directives previously unsupported: `#switch`/`#case`/`#default`/`#break`, `#macro`/`#function`/`#nested`/`#return`, `#include`/`#import`/`#setting`, `#items`/`#sep`, `#attempt`/`#recover`, `#escape`/`#noescape`, `#autoesc`/`#noautoesc`, `#compress`, `#noparse`, `#outputformat`, `#stop`/`#flush`/`#continue`/`#visit`/`#recurse`, and the `#t`/`#lt`/`#rt`/`#nt` whitespace directives
  - User-directive (macro call) invocations, e.g. `<@button label="x" />` and `<@my.macro>...</@my.macro>`

  Also fixes two rules that mis-flagged valid FreeMarker:

  - `spec-char-escape` no longer reports `<`/`>`/`&` inside multi-line FreeMarker constructs or `<@...>` macro calls.
  - `valid-path-format` now accepts a `${...}` interpolation as a valid `href` value.

### Patch Changes

- 18aa952: Fix the release workflow failing with `yaml.safeLoad is removed in js-yaml 4`.

  The blanket `js-yaml: ">=4.2.0"` override forced `read-yaml-file` (a transitive
  dependency of `@changesets/cli`) onto js-yaml 4, which removed the `safeLoad` API
  it still calls. Scope the override so `read-yaml-file` stays on js-yaml 3.x while
  keeping a `js-yaml@<3.13.1` guard to preserve the original security fix. `pnpm
audit` reports no known vulnerabilities.

## 0.6.4

### Patch Changes

- 79d7141: Add `no-closing-void-tags` rule to flag void elements used as closing tags (e.g. `</br>`).

## 0.6.3

### Patch Changes

- b513f63: Fix `invalid-attribute-char` falsely rejecting the digit `0` in attribute names. The allowed-character pattern used the range `1-9` instead of `0-9`, so valid names such as `data-0` or `col0` were reported as errors.

## 0.6.2

### Patch Changes

- ef11139: Move ts-pegjs to devDependencies. It is only used at build time to compile grammar.pegjs into the pre-built parser — consumers no longer see a transitive peggy peer dependency warning.

## 0.6.1

### Patch Changes

- 45dff9f: Migrate from Jest to Vitest, upgrade vite 4→8, and fix security vulnerabilities. Reduces audit vulnerabilities from 17 to 1.

## 0.6.0

### Minor Changes

- 63cdd5e: Add htmlLinting option and improve FreeMarker grammar support

  - Add `htmlLinting: false` option to `lint()` to suppress HTML errors for plain-text email use cases
  - Fix FreeMarker syntax error positions being reported relative to HTML chunks instead of the full document
  - Support parenthesized expressions with modifiers: `${(hpcAmount?number*0.5)?round}`
  - Support arithmetic in parentheses: `${(a+b)*c}`
  - Add FreeMarker comment support: `<#-- ... -->`
  - Fix operator ordering to correctly handle `==`, `!=`, `<=`, `>=`
  - Add `<#local>` and `<#global>` assign directives
  - Support modulo operator `%`

### Bug Fixes

- added lt, lte, gt and gte syntax support ([0e2a7aa](https://github.com/ActiveEngagement/capsule-lint/commit/0e2a7aace6689d0efb6fd06380b8208e6fd1ea73))

## [0.5.3](https://github.com/ActiveEngagement/capsule-lint/compare/v0.5.2...v0.5.3) (2024-09-18)

### Bug Fixes

- fix yet another col issue ([611d1dc](https://github.com/ActiveEngagement/capsule-lint/commit/611d1dc3b27c6194069bfa88d60a9f9bef86a77d))

## [0.5.2](https://github.com/ActiveEngagement/capsule-lint/compare/v0.5.1...v0.5.2) (2024-09-18)

### Bug Fixes

- fix another issue with the col of the error ([53c1349](https://github.com/ActiveEngagement/capsule-lint/commit/53c1349a153edaed0bc74a087dd7d43f1c5ace8f))

## [0.5.1](https://github.com/ActiveEngagement/capsule-lint/compare/v0.5.0...v0.5.1) (2024-09-18)

### Bug Fixes

- cleanup code ([9f716df](https://github.com/ActiveEngagement/capsule-lint/commit/9f716dfd7553f2ec7bd3fbd3cc15ab1649d94c06))
- fix col reporting issues ([0d39c91](https://github.com/ActiveEngagement/capsule-lint/commit/0d39c916bb47c8b9e8c6c32a7fe1295160f0aa79))
- fixed broken tests ([2fd96f6](https://github.com/ActiveEngagement/capsule-lint/commit/2fd96f6d4757b0f8e2bd15a02fc6a0d7108b5cd8))

# [0.5.0](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.17...v0.5.0) (2024-09-18)

### Features

- added validation rule to validate CSS in style attributes ([0e25254](https://github.com/ActiveEngagement/capsule-lint/commit/0e25254eb0cbc7c4de6b92d1c255e1dbcef78ad1))

## [0.4.17](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.16...v0.4.17) (2024-06-24)

### Bug Fixes

- fixed freemarker grammar ([d8abd95](https://github.com/ActiveEngagement/capsule-lint/commit/d8abd954396b3a1316c3a97d24afa23e9eb8f3c3))

## [0.4.16](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.15...v0.4.16) (2024-06-18)

### Bug Fixes

- improved freemarker tag parsing ([b0ada99](https://github.com/ActiveEngagement/capsule-lint/commit/b0ada998e73746085a429026156e8bc93cfb1fe2))

## [0.4.15](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.14...v0.4.15) (2024-06-17)

### Bug Fixes

- fixed issue with <#/list> being thrown ([cd9ca8b](https://github.com/ActiveEngagement/capsule-lint/commit/cd9ca8be7b11c8b119397520eb9d16eb14febc81))

## [0.4.14](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.13...v0.4.14) (2024-06-13)

### Bug Fixes

- added default config to export ([149404d](https://github.com/ActiveEngagement/capsule-lint/commit/149404d47bcc7616ea91e245c9328a7d4354c7e7))

## [0.4.13](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.12...v0.4.13) (2024-06-13)

### Bug Fixes

- merged default rules with the ruleset arg ([4dc5d90](https://github.com/ActiveEngagement/capsule-lint/commit/4dc5d907561b922e0d95347908e28bef54a9cabf))
- revert last change due to failing tests ([5c0ac85](https://github.com/ActiveEngagement/capsule-lint/commit/5c0ac8501e193c09a68b90d32315b560e6f71b39))

## [0.4.12](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.11...v0.4.12) (2024-06-13)

### Bug Fixes

- add argument to lint() to pass a capsule ruleset ([82d133c](https://github.com/ActiveEngagement/capsule-lint/commit/82d133c7037288d2606a9a1428b66c991e9b1e15))

## [0.4.11](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.10...v0.4.11) (2024-06-11)

### Bug Fixes

- update freemarker grammar ([cfb6ee1](https://github.com/ActiveEngagement/capsule-lint/commit/cfb6ee1a48e23b50d188e67707117778abd77006))

## [0.4.10](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.9...v0.4.10) (2024-05-31)

### Bug Fixes

- fixed issue with missing operator for freemarker conditionals ([7280984](https://github.com/ActiveEngagement/capsule-lint/commit/728098469d0bf3e34d0f2e2f1e80c2d892e01f90))
- issue with frozen lockfile in pipleline ([7309bf6](https://github.com/ActiveEngagement/capsule-lint/commit/7309bf650f2a1d7bdb7e41efb07abf24d01997fd))

## [0.4.9](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.8...v0.4.9) (2024-05-17)

### Bug Fixes

- added linting support for list tags ([5c8f05a](https://github.com/ActiveEngagement/capsule-lint/commit/5c8f05ad748910a6d0654582b410ffcf87cfefd3))

## [0.4.8](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.7...v0.4.8) (2024-04-15)

### Bug Fixes

- improved tag-pair rule line numbers and tests ([be53ea0](https://github.com/ActiveEngagement/capsule-lint/commit/be53ea00700523d2f7e1c6e34f811ae859d69d82))

## [0.4.7](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.6...v0.4.7) (2023-12-22)

### Bug Fixes

- fixed issue with no-entities-in-attributes ([7d1f26a](https://github.com/ActiveEngagement/capsule-lint/commit/7d1f26aee1d701ce6455d809a7594967254c1c3b))

## [0.4.6](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.5...v0.4.6) (2023-12-21)

### Bug Fixes

- more freemarker issues ([60882ac](https://github.com/ActiveEngagement/capsule-lint/commit/60882ac066c8d432b96ff0c278ff54bdf5d994cb))

## [0.4.5](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.4...v0.4.5) (2023-12-21)

### Bug Fixes

- more freemarker parsing issues ([665344f](https://github.com/ActiveEngagement/capsule-lint/commit/665344f35ea52b0f485435ef6fc8e79e2cbb4dc0))

## [0.4.4](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.3...v0.4.4) (2023-12-21)

### Bug Fixes

- issue with freemarker grammar ([24ea050](https://github.com/ActiveEngagement/capsule-lint/commit/24ea0505d05f915c23ce994eb2c03e8ce554178f))

## [0.4.3](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.2...v0.4.3) (2023-12-21)

### Bug Fixes

- updated package.json ([2296078](https://github.com/ActiveEngagement/capsule-lint/commit/229607879b20a2d773435ee85eaea131d972df2e))

## [0.4.2](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.1...v0.4.2) (2023-12-21)

### Bug Fixes

- files in the package ([a54880f](https://github.com/ActiveEngagement/capsule-lint/commit/a54880f6bbab860f2bd4e5d079a136bded2d737c))

## [0.4.1](https://github.com/ActiveEngagement/capsule-lint/compare/v0.4.0...v0.4.1) (2023-12-21)

### Bug Fixes

- added rule for mailto links ([f5b03ed](https://github.com/ActiveEngagement/capsule-lint/commit/f5b03ed71e7db5f459cdec1a759eb18413ffe0d4))
- tweak to the output of error messages ([ad81669](https://github.com/ActiveEngagement/capsule-lint/commit/ad8166933380f3fb1a7ade923b8a4f3f9ce75c44))

# [0.4.0](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.13...v0.4.0) (2023-12-21)

### Features

- add new lint rule “no-entities-in-attributes” ([b060474](https://github.com/ActiveEngagement/capsule-lint/commit/b060474b82e0bc770d4ef8e67d1ed69ce411bb7d))

## [0.3.13](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.12...v0.3.13) (2023-12-19)

### Bug Fixes

- issue with freemarker syntax ([05a32b3](https://github.com/ActiveEngagement/capsule-lint/commit/05a32b30791fea685bf169abd0950572abb1f487))
- issues with tag-pair so we can better lint closing tags ([afe76ba](https://github.com/ActiveEngagement/capsule-lint/commit/afe76ba066bc95191f5f4add9daa7d1148977bf5))
- ts issues ([c272f10](https://github.com/ActiveEngagement/capsule-lint/commit/c272f104aa64c7ee6490107e57c5e634af4e544c))

## [0.3.12](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.11...v0.3.12) (2023-10-09)

### Bug Fixes

- parser issues ([bba6e55](https://github.com/ActiveEngagement/capsule-lint/commit/bba6e55befa137c78afb57be8f6bea30acab4b5a))

## [0.3.11](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.10...v0.3.11) (2023-10-05)

### Bug Fixes

- added unit tests ([cf3e16b](https://github.com/ActiveEngagement/capsule-lint/commit/cf3e16b717da4ba49fb35b61a5d3b197dfe18830))

## [0.3.10](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.9...v0.3.10) (2023-10-05)

### Bug Fixes

- remove console.log’s ([9674af0](https://github.com/ActiveEngagement/capsule-lint/commit/9674af0e00bd44a811ae49202027d3823358953e))

## [0.3.9](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.8...v0.3.9) (2023-10-05)

### Bug Fixes

- issue with special char encoding rule ([a1c5441](https://github.com/ActiveEngagement/capsule-lint/commit/a1c54417c484ca4a8e3949b4f4d40b6818008833))

## [0.3.8](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.7...v0.3.8) (2023-10-05)

### Bug Fixes

- audit issues ([03a6bb3](https://github.com/ActiveEngagement/capsule-lint/commit/03a6bb3e9d886408e814a6dae581441870313111))
- grammar issues ([947321c](https://github.com/ActiveEngagement/capsule-lint/commit/947321c9aad95ea56e898fdd3549d2a882f411d9))

## [0.3.7](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.6...v0.3.7) (2023-10-02)

### Bug Fixes

- issues with special-char-escape rule ([b575900](https://github.com/ActiveEngagement/capsule-lint/commit/b57590068c58eedd3e0f6af59664d91f129da5d2))

## [0.3.6](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.5...v0.3.6) (2023-10-02)

### Bug Fixes

- more issues with freemarker parsing. added </#if> to parser ([9513082](https://github.com/ActiveEngagement/capsule-lint/commit/95130825507313bcb5767acaa4fd33cbccfbe7fa))
- updated ts and grammar ([6fcd5be](https://github.com/ActiveEngagement/capsule-lint/commit/6fcd5be43410f22bc1370071e5048be9c21a83f1))

## [0.3.5](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.4...v0.3.5) (2023-10-02)

### Bug Fixes

- added parser to exports ([5b49f38](https://github.com/ActiveEngagement/capsule-lint/commit/5b49f380dd197c8f22de792e56b42eba03e2dc9b))

## [0.3.4](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.3...v0.3.4) (2023-09-29)

### Bug Fixes

- more mg parsing issues ([6818ab9](https://github.com/ActiveEngagement/capsule-lint/commit/6818ab92f134e88b0954509bbac3e7323380e217))

## [0.3.3](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.2...v0.3.3) (2023-09-29)

### Bug Fixes

- freemarker grammar rules ([189969e](https://github.com/ActiveEngagement/capsule-lint/commit/189969e2a82c9670717453f468111211ea04e584))

## [0.3.2](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.1...v0.3.2) (2023-09-28)

### Bug Fixes

- issues with linting Freemarker tags ([f98e0af](https://github.com/ActiveEngagement/capsule-lint/commit/f98e0af11a26fbc326cb4a07ea6e0e5c63b2a6fa))

## [0.3.1](https://github.com/ActiveEngagement/capsule-lint/compare/v0.3.0...v0.3.1) (2023-09-11)

### Bug Fixes

- removed codemirror deps ([82f8e7d](https://github.com/ActiveEngagement/capsule-lint/commit/82f8e7db36cae2b6abeb9690e2aa31254b04f56b))

# [0.3.0](https://github.com/ActiveEngagement/capsule-lint/compare/v0.2.2...v0.3.0) (2023-08-15)

### Features

- added TS support ([62f96ca](https://github.com/ActiveEngagement/capsule-lint/commit/62f96caeb51f6d5b5cbf8404e0a00693dedda4b1))
