# Dark Preview Contrast Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the in-app dark preview readable without changing the light-only HTML delivered by email exports.

**Architecture:** Add a pure `preparePreviewHtml` transformation beside the Preview component and test it directly. Dark mode appends a scoped preview stylesheet to the generated document; light mode returns the document untouched. Renderer hooks identify the logo, divider, and CTA elements that need special treatment.

**Tech Stack:** React 19, TypeScript, Vitest, generated table-based email HTML.

## Global Constraints

- Exported emails remain light-only.
- Preview overrides must not change configured CTA background or text colors.
- Images are not recolored.
- Applying the transformation repeatedly must not duplicate the dark stylesheet.

---

### Task 1: Pure dark-preview transformation

**Files:**
- Create: `src/components/Preview/previewHtml.ts`
- Create: `src/components/Preview/previewHtml.test.ts`

**Interfaces:**
- Produces: `preparePreviewHtml(html: string, colorScheme: 'light' | 'dark'): string`

- [ ] **Step 1: Write failing transformation tests**

Create representative HTML containing an email container, heading, paragraph,
list, link, table, logo hook, divider hook, and CTA hook. Assert that light mode
returns the exact input. Assert that dark mode inserts one
`data-preview-dark-theme` style block before `</head>` with scoped colors for
surfaces, text, links, tables, logo, and divider, and with an `.email-cta`
exclusion.

- [ ] **Step 2: Run the focused test and verify red**

Run: `npm test -- --run src/components/Preview/previewHtml.test.ts`

Expected: FAIL because `previewHtml.ts` does not exist.

- [ ] **Step 3: Implement the minimal pure transformation**

Export the shared `PreviewColorScheme` type and `preparePreviewHtml`. Return
light HTML unchanged. For dark HTML, remove any previously injected
`data-preview-dark-theme` block and insert a scoped style before `</head>`.
Use `#1a1a2e` for the canvas, `#1e1e2e` for the email surface, `#d0d5dd` for
body copy, `#f8fafc` for headings, `#8b9cff` for links, and `#45455f` for
dividers and table rules. Give `.email-logo` a `#f8fafc` surface. Do not target
`.email-cta` colors.

- [ ] **Step 4: Run the focused test and verify green**

Run: `npm test -- --run src/components/Preview/previewHtml.test.ts`

Expected: all transformation tests pass.

### Task 2: Renderer hooks and iframe integration

**Files:**
- Modify: `src/components/Preview/EmailPreview.tsx`
- Modify: `src/utils/blockRenderers/buttonRenderer.ts`
- Modify: `src/utils/blockRenderers/dividerRenderer.ts`
- Modify: `src/utils/blockRenderers/headerRenderer.ts`
- Modify: `src/utils/blockRenderers/index.test.ts`

**Interfaces:**
- Consumes: `preparePreviewHtml(html, colorScheme)`
- Produces: `.email-logo`, `.email-divider`, and `.email-cta` markup hooks

- [ ] **Step 1: Add failing renderer-hook assertions**

Extend renderer tests to require `class="email-cta"` on the CTA anchor,
`class="email-divider"` on the divider line, and `email-logo` on the logo block
cell.

- [ ] **Step 2: Run the renderer and transformation tests and verify red**

Run: `npm test -- --run src/utils/blockRenderers/index.test.ts src/components/Preview/previewHtml.test.ts`

Expected: renderer-hook assertions fail because the classes are absent.

- [ ] **Step 3: Add hooks and replace the legacy iframe mutation**

Add the three renderer classes. Import `preparePreviewHtml` and
`PreviewColorScheme` into `EmailPreview.tsx`. Replace the obsolete dark-media
regex and global background replacements with one
`preparePreviewHtml(html, colorScheme)` call before `doc.write`.

- [ ] **Step 4: Run focused tests and verify green**

Run: `npm test -- --run src/utils/blockRenderers/index.test.ts src/components/Preview/previewHtml.test.ts`

Expected: all focused tests pass.

- [ ] **Step 5: Verify the complete project**

Run: `npm run test:run`

Expected: all tests pass.

Run: `npm run build`

Expected: TypeScript and Vite production build succeed.

Run: `git diff --check`

Expected: no whitespace errors.
