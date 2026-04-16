# Export Pipeline & Repeater Block — Design Spec

**Date:** 2026-04-16
**Status:** Approved

## Problem

Exported HTML from the newsletter builder fails HubSpot's module validation:

1. `<html>`, `<head>`, `<body>` tags rejected — HubSpot modules are fragments
2. `<style>` blocks in body unsupported by most email clients
3. External stylesheets (`@import` Google Fonts) stripped
4. Email wider than 600px — overflows HubSpot's column and doesn't wrap
5. Bare `{{ contact.X }}` tokens rejected — HubSpot requires `personalization_token()` syntax
6. No way to repeat a group of blocks per item in an array (e.g. per-org sections in Daily Commercial Digest)

## Design Decisions

- **Option A (always `personalization_token()`)** chosen for token syntax — all variables emit `personalization_token("key", "default")` in HubL mode.
- **Option B (one pipeline, two transformers)** chosen for export architecture — single core generator, lightweight post-processors for each platform.
- **Option A (new Repeater block)** chosen for repeating sections — a container block that wraps children in a loop at export time.

---

## 1. Export Pipeline Architecture

### Core Generator (unchanged)

`generateEmailHtml()` produces a full standalone HTML document — the "Standalone" tab output. Identical to today's output except for the layout fixes in Section 2.

### Two Post-Processors

```
generateEmailHtml(newsletter)
    │
    ├─ Standalone tab: output as-is
    │
    ├─ toHubSpot(html):
    │   1. juice: inline all <style> rules into style="" attributes
    │   2. Strip <!DOCTYPE>, <html>, <head>, <body> — extract inner content
    │   3. Remove <style> blocks and <link> tags
    │   4. Rewrite tokens:
    │      {{ contact.X | default:"Y" }}  →  {{ personalization_token("contact.X", "Y") }}
    │      {{ contact.X }}                →  {{ personalization_token("contact.X", "") }}
    │      {{ site_settings.X }}          →  pass through (HubSpot-native)
    │   5. Repeater blocks wrapped in {% for alias in dataSource %}...{% endfor %}
    │
    └─ toSendGrid(html):
        1. juice: inline CSS
        2. Strip doc wrappers
        3. Remove <style> + <link>
        4. Keep {{var}} Handlebars syntax as-is
        5. Repeater blocks wrapped in {{#each dataSource}}...{{/each}}
```

### New Dependency

- `juice` — client-side CSS inliner (~3KB minified). Only runs on HubSpot/SendGrid outputs.

---

## 2. Width & Layout Fixes

Applied in the core generator (affects all three outputs).

### Outer Container

- Change from `width="700"` to `width="600"` (industry standard, fits HubSpot modules)
- Add `style="width:100%; max-width:600px;"` for mobile scaling

### Inner Tables

- Add `table-layout: fixed` on content tables
- Add `word-break: break-word; overflow-wrap: anywhere;` on all text `<td>` elements

### Smart-Table Columns

- Respect the optional `width` field already in the schema
- Distribute remaining width evenly when no widths specified
- Add `table-layout: fixed` on smart-table `<table>`

---

## 3. Repeater Block

### Schema

```ts
interface RepeaterBlock extends BaseBlock {
  type: 'repeater';
  dataSource: string;   // e.g. "digest.organisations"
  itemAlias: string;    // e.g. "org"
  children: Block[];    // blocks that repeat per item
}
```

### Canvas UX

- Dragged from palette like any other block
- Container outline (similar to columns/conditional) with label: "Repeat for each `{alias}` in `{dataSource}`"
- User nests blocks inside — text, smart-table, dividers, etc.
- Canvas shows one iteration with variable pills using the alias (e.g. `org.name`)

### Export Output

**HubL:**
```
{% for org in digest.organisations %}
  <!-- rendered child blocks -->
{% endfor %}
```

**Handlebars (SendGrid):**
```
{{#each digest.organisations}}
  <!-- rendered child blocks -->
{{/each}}
```

### Preview Mode

- If `sampleData` contains the array, render one iteration per item
- If missing or empty, render one iteration with placeholder pills

---

## 4. Export Modal UI

### Tab Structure

Replace the current `Radio.Group` with a `Segmented` control:

```
[ Standalone ]  [ HubSpot ]  [ SendGrid ]
```

### Per Tab

- Terminal view shows the correct output for that format
- Syntax highlighting unchanged (tags green, attrs blue, tokens orange)
- HubSpot/SendGrid tabs also highlight `personalization_token()` / `{{#each}}` in orange
- Copy + Download buttons work per active tab
- File extension: `.html` for all three
- Size indicator with KB warning for Gmail clipping (>102KB)

### Pre-Export Warnings Panel

- Only shows on HubSpot/SendGrid tabs when issues detected
- Displayed below the tabs, above the terminal
- Scans for:
  - Variables without fallback defaults
  - Empty `dataSource` on repeater blocks
  - Missing subject line personalization
- Yellow warning chips, e.g.: "⚠ `contact.firstname` has no fallback — HubSpot will show blank if unset"

---

## 5. File Changes

### New Files

| File | Purpose |
|------|---------|
| `src/utils/exportTransformers.ts` | `toHubSpot(html)` and `toSendGrid(html)` |
| `src/utils/exportWarnings.ts` | Scan blocks for missing defaults, empty dataSources |
| `src/utils/blockRenderers/repeaterRenderer.ts` | Render loop wrapper + children |
| `src/components/Blocks/RepeaterBlockEditor.tsx` | Canvas editor for repeater |
| `src/components/Properties/RepeaterProps.tsx` | dataSource + itemAlias fields |

### Modified Files

| File | Change |
|------|--------|
| `src/types/blocks.ts` | Add `'repeater'` to `BlockType`, add `RepeaterBlock` interface |
| `src/utils/blockFactory.ts` | Add `repeater` case to `createBlock()` |
| `src/utils/htmlGenerator.ts` | Container 700→600px, `table-layout:fixed`, `word-break` |
| `src/utils/blockRenderers/index.ts` | Register repeater renderer |
| `src/utils/blockRenderers/variablePills.ts` | Add `personalization_token()` rewriter |
| `src/utils/blockRenderers/textRenderer.ts` | Add `word-break` on `<td>` |
| `src/components/Export/ExportModal.tsx` | Three-tab Segmented, warnings panel, per-tab output |
| `src/components/Blocks/BlockRenderer.tsx` | Register repeater editor |
| Palette component | Add repeater to block palette |

### Unchanged

- Header/footer renderers (already correct)
- Starter templates (update Daily Commercial Digest to use repeater after feature ships)
