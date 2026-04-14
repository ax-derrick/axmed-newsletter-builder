# Block-Based Email Template Builder — Design Spec

**Date:** 2026-04-14
**Status:** Approved (brainstorming)
**Supersedes:** Current document-style newsletter builder

---

## Context

The Axmed Newsletter Builder was originally built as an internal tool for stakeholders to create simple email newsletters. Scope has expanded: the team now sends customer-facing emails that require conditional rendering (e.g., product tables that vary by customer type) and more complex layouts. The current tool — with fixed sections (preheader, headline, body, signoff) and a single TipTap rich text area — cannot support these use cases without manual HTML editing.

**Pain point:** Conditional HTML is currently hand-written by developers in raw HubL. This is error-prone, blocks marketing users from shipping emails independently, and doesn't scale.

**Outcome:** An in-house, drag-and-drop HTML email template builder for non-technical marketing users. Visual conditional rendering, dynamic tables, starter templates, variable pills, and email-safe HTML output for HubSpot and SendGrid.

---

## Users & Principles

- **Primary users:** Marketing / non-technical. No template syntax visible in the editor.
- **Storage:** Client-side only (localStorage). No backend.
- **Output targets:** HubSpot (HubL) and SendGrid (Handlebars) — user picks at export time.
- **Email client compatibility:** Gmail, Outlook, Apple Mail, Yahoo, HubSpot, Mailchimp.

---

## Shipping Milestones

### V1 (MVP)

Block-based editor with the following blocks: **Text, Image, Button, Divider, Spacer, Columns, Header, Footer**. Drag-and-drop from palette to canvas and for reordering. Variable pills via slash-command insertion. 4-5 starter templates. Email-safe HTML export with HubSpot/SendGrid syntax toggle.

### V2

- **Smart Table block** — dynamic tables with implicit looping
- **Conditional block** — rule-builder UI with IF / ELSE IF / ELSE branches
- **Save as Template** — persist user-created templates
- **Undo/redo**, sample data editor

---

## Architecture

### Data Model (recursive tree)

Newsletter holds a tree of blocks. Container blocks hold `children: Block[]` recursively.

```typescript
interface Newsletter {
  id: string;
  name: string;
  preheader: string;
  blocks: Block[];
  sampleData: Record<string, unknown>; // for preview
  version: number; // for migration
  createdAt: string;
  updatedAt: string;
}

interface BaseBlock {
  id: string;
  type: string;
  style?: BlockStyle; // padding, backgroundColor, borderRadius
}

// V1 leaf blocks
TextBlock     { type: 'text', content: string /* TipTap HTML with variable pills */ }
ImageBlock    { type: 'image', src, alt, width, align, linkUrl? }
ButtonBlock   { type: 'button', text, url, bgColor, textColor, borderRadius, align }
DividerBlock  { type: 'divider', color, thickness }
SpacerBlock   { type: 'spacer', height }
HeaderBlock   { type: 'header', logoUrl, logoWidth }
FooterBlock   { type: 'footer', companyName, address, socialLinks[] }

// V1 container blocks
ColumnsBlock { type: 'columns', columns: { id, width, children: Block[] }[] }

// V2 additions
SmartTableBlock  { type: 'smart-table', dataSource, columns: { header, variable }[] }
ConditionalBlock { type: 'conditional', branches: { condition, blocks }[], elseBlocks: Block[] }
```

### State Management

React Context + `useReducer`. No external state library.

- `EditorContext` exposes: `newsletter`, `selectedBlockId`, and block CRUD actions (`addBlock`, `updateBlock`, `deleteBlock`, `moveBlock`, `duplicateBlock`), selection (`selectBlock`), newsletter-level ops (`setName`, `setPreheader`, `updateSampleData`, `clearAll`, `loadNewsletter`), and V2 history (`undo`, `redo`).
- **Recursive tree utilities** (`src/hooks/useBlockTree.ts`): `findBlock`, `updateBlock`, `deleteBlock`, `insertBlock`, `moveBlock`. All pure functions.
- **Undo/redo:** snapshot-based history, cap 50 entries.

### HTML Generation (renderer registry)

Monolithic `htmlGenerator.ts` is replaced with a block-type → renderer registry.

```
src/utils/
  htmlGenerator.ts         (email shell + dispatch to renderers)
  blockRenderers/
    index.ts               (registry, renderBlock, renderBlocks)
    textRenderer.ts
    imageRenderer.ts
    buttonRenderer.ts
    dividerRenderer.ts
    spacerRenderer.ts
    columnsRenderer.ts
    headerRenderer.ts
    footerRenderer.ts
    // V2:
    smartTableRenderer.ts
    conditionalRenderer.ts
```

**Render modes:**
- **Email:** Table-based, inline styles, MSO conditionals, HubL or Handlebars template tags.
- **Preview:** Modern CSS (flexbox for columns), evaluates conditions/loops against `sampleData`.

**Column email markup** uses the proven MSO conditional comments + `display:inline-block` pattern. Mobile fallback stacks to single column via `@media (max-width: 620px)`.

### Syntax Abstraction

Conditionals/loops store structured data. Export-time renderer emits the chosen syntax:

```
internal: { variable: 'contact.type', op: 'equals', value: 'pharma' }

HubSpot (HubL):      {% if contact.type == "pharma" %} ... {% endif %}
SendGrid (Handlebars): {{#if (eq contact.type "pharma")}} ... {{/if}}
```

Variable pills serialize to `{{ contact.firstname | default:"there" }}` (HubL) or `{{firstname}}` (Handlebars).

### Drag-and-Drop

`@dnd-kit/core` + `@dnd-kit/sortable`.

Three drag zones:
1. **Palette → canvas** — dropping creates a new block at the drop position.
2. **Canvas reorder** — `SortableContext` with vertical list strategy.
3. **Nested container drops** — `ColumnsBlock` (V1), `ConditionalBlock`/`SmartTableBlock` (V2) each host their own nested `SortableContext`.

Sensors: `PointerSensor` with 5px activation distance (prevents accidental drags on click).

---

## UI Layout

### 3-Column Editor

```
┌──────────────────────────────────────────────────────────────────┐
│ Header: Axmed Template Builder · "Email Name"                    │
│         [New] [Load] [Save] [Preview] [Export HTML ▾]            │
├────────┬────────────────────────────────────┬────────────────────┤
│ BLOCK  │          CANVAS                    │  PROPERTIES        │
│ PALETTE│          (flex: 1)                 │  (280px)           │
│ (240px)│                                    │                    │
│ Content│  Block tree rendered here,         │  Context-sensitive │
│ Layout │  with CanvasBlock wrappers         │  form for selected │
│ Dynamic│  providing drag handles,           │  block (Ant Design │
│        │  selection, and hover toolbars.    │  Form fields).     │
└────────┴────────────────────────────────────┴────────────────────┘
```

**Preview toggle:** Replaces canvas with rendered email HTML. Not a persistent side panel (avoids cramping).

### Component Tree

```
App
├── Header (name, New/Load/Save/Preview/Export)
├── EditorLayout (CSS grid, 3 cols)
│   ├── BlockPalette
│   │   ├── PaletteCategory "Content" (Text, Image, Button)
│   │   ├── PaletteCategory "Layout" (Columns, Divider, Spacer)
│   │   └── PaletteCategory "Dynamic" (V2: Smart Table, Conditional)
│   ├── EditorCanvas (DndContext + SortableContext)
│   │   └── CanvasBlock (wrapper: drag handle, selection, toolbar)
│   │       └── BlockRenderer (switch on block.type)
│   │           ├── TextBlockEditor (TipTap + variable pills)
│   │           ├── ImageBlockEditor
│   │           ├── ButtonBlockEditor
│   │           ├── ColumnsBlockEditor (nested SortableContext per column)
│   │           └── ... (other block editors)
│   └── PropertiesPanel
│       └── Per-block-type property form
└── Modals
    ├── TemplatePickerModal (on New)
    ├── LoadDraftsModal
    └── ExportModal (HubSpot/SendGrid toggle)
```

### Block Palette Categories

| Category | Blocks (V1) | Blocks (V2) |
|----------|-------------|-------------|
| Content | Text, Image, Button | — |
| Layout  | Columns, Divider, Spacer | — |
| Dynamic | — | Smart Table, Conditional |

Header and Footer are default blocks in every new newsletter (not in the palette).

### Property Forms

| Block | Properties |
|-------|-----------|
| TextBlock | Alignment (inline formatting toolbar stays on canvas via TipTap) |
| ImageBlock | URL, alt text, width slider, alignment, link URL |
| ButtonBlock | Label, URL, bg color, text color, border radius, alignment |
| DividerBlock | Color, thickness |
| SpacerBlock | Height |
| ColumnsBlock | Column count (2 or 3), individual widths, gap |

Ant Design components: `Form`, `Input`, `InputNumber`, `Select`, `Radio.Group`, `ColorPicker`, `Slider`.

---

## Variable Pill System

### Behavior

User types `/` or `{{` in any TipTap text field → autocomplete dropdown opens, grouped by category. Selecting a variable inserts a styled inline span (purple "pill"). Users never see template syntax in the editor.

**Example pill in editor:** Hi ⚡ First name, your order is ready.

**Exported HTML:** `Hi {{ contact.firstname | default:"there" }}, your order is ready.` (HubL)
or `Hi {{firstname}}, your order is ready.` (Handlebars)

### Implementation

- TipTap `Mention`-based extension configured with `trigger: '{{'` and custom `suggestion` renderer (Ant Design-styled dropdown).
- Pill stored as `<span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>`.
- On export, serialize via regex/parse to the chosen template syntax.
- Variable catalog in `src/data/variableCatalog.ts` — platform-agnostic variable paths (`contact.firstname`, `contact.company`, `contact.products`, etc.) plus any keys found in the newsletter's `sampleData`. The same path renders to the right syntax per platform at export (`{{ contact.firstname }}` for HubL, `{{firstname}}` for Handlebars).

---

## Template Library

### Starter Templates

Built-in templates in `src/data/starterTemplates.ts` — plain `Newsletter` objects with pre-populated `blocks`.

V1 ships with:
1. **Product Update** — headline, body text, feature image, CTA
2. **Newsletter** — headline, multi-section body with dividers, sign-off text block
3. **Transactional** — headline, order info (text blocks + divider), CTA
4. **Announcement** — large image, headline, short body, CTA
5. **Blank** — empty canvas

### Template Picker

Shown when user clicks "New". Grid of cards (name + category tag + description). Click to load the template's blocks into the editor.

### V2: Save as Template

Saves current newsletter as a custom template to `axmed-newsletter-templates` key in localStorage. Visible in the template picker alongside starters.

---

## Implementation Phases

### V1 — Shippable MVP

| Phase | Scope | Depends on |
|-------|-------|-----------|
| 1.1 | Block types, factory, tree utilities, EditorContext rewrite, migration function | — |
| 1.2 | Canvas rendering, per-block editors (text, image, button, divider, spacer, header, footer), BlockRenderer | 1.1 |
| 1.3 | `@dnd-kit` install, DndContext, SortableContext, BlockPalette, drag from palette, reorder on canvas | 1.2 |
| 1.4 | ColumnsBlockEditor with nested SortableContext per column | 1.3 |
| 1.5 | PropertiesPanel + per-block-type forms | 1.2 |
| 1.6 | Variable catalog, TipTap VariableMention extension, picker popover | 1.2 |
| 1.7 | HTML generator rewrite (renderer registry), MSO column markup, HubSpot/SendGrid syntax toggle in ExportModal | 1.1 + 1.4 + 1.6 |
| 1.8 | Starter templates, TemplatePickerModal, "New" flow | 1.2 |

Phases 1.4, 1.5, 1.6 can run in parallel after 1.3.

### V2 — Post-MVP

| Phase | Scope |
|-------|-------|
| 2.1 | Smart Table block: type, editor (column definitions, data source picker), renderer (with `{% for %}` loop for rows) |
| 2.2 | Conditional block: type, editor (IF/ELSE IF/ELSE with nested drop zones, variable/operator/value dropdowns), renderer (HubL or Handlebars IF structure), preview evaluation |
| 2.3 | Save as Template flow, undo/redo keyboard shortcuts, sample data editor panel |

---

## Critical Files

| File | Action |
|------|--------|
| `src/types/blocks.ts` | Rewrite — Block union + Newsletter with `blocks: Block[]` |
| `src/context/EditorContext.tsx` | Rewrite — useReducer + block CRUD + selection + history |
| `src/hooks/useLocalStorage.ts` | Modify — add migration for old flat Newsletter shape |
| `src/hooks/useBlockTree.ts` | Create — recursive tree utilities |
| `src/utils/blockFactory.ts` | Create — default block factories |
| `src/utils/htmlGenerator.ts` | Rewrite — email shell + dispatch to renderers |
| `src/utils/blockRenderers/*.ts` | Create — one per block type |
| `src/data/variableCatalog.ts` | Create — HubSpot default variables |
| `src/data/starterTemplates.ts` | Create — 4-5 starter templates |
| `src/components/Editor/NewsletterEditor.tsx` | Delete |
| `src/components/Editor/BodyEditor.tsx` | Delete (logic ports to TextBlockEditor) |
| `src/components/Editor/CtaNode.tsx` | Delete (replaced by ButtonBlock) |
| `src/components/Palette/BlockPalette.tsx` | Create |
| `src/components/Canvas/EditorCanvas.tsx` | Create |
| `src/components/Canvas/CanvasBlock.tsx` | Create |
| `src/components/Blocks/*.tsx` | Create — one editor component per block type |
| `src/components/Properties/PropertiesPanel.tsx` | Create |
| `src/components/Templates/TemplatePickerModal.tsx` | Create |
| `src/App.tsx` | Modify — 3-column CSS grid layout |

---

## Dependencies to Install

```
@dnd-kit/core
@dnd-kit/sortable
@tiptap/extension-mention (for variable pills)
```

Existing dependencies (React 19, TypeScript, Vite, Ant Design 6, TipTap 3) are kept.

---

## Migration Strategy

Existing drafts in localStorage use the old flat `Newsletter` shape (`preheader`, `headline`, `body`, `signOffName`, `signOffTitle`). On load:

1. Detect old shape by absence of `blocks` array or `version` field
2. Convert:
   - `preheader` → stays as top-level field
   - `headline` → TextBlock with large/bold content
   - `body` (TipTap HTML) → TextBlock with same content (CTA nodes in body become ButtonBlocks after the text)
   - `signOffName` + `signOffTitle` → TextBlock (formatted text)
3. Add `blocks: Block[]`, `sampleData: {}`, `version: 1`
4. Save migrated shape on next save

---

## Verification

After each V1 phase:
- `npm run build` passes (no TypeScript errors)
- `npm run dev` — editor loads, existing draft migration works, no console errors
- After 1.7: export HTML for a basic newsletter, manually compare to current output for regression
- After all V1 phases: send test emails through HubSpot and SendGrid, verify rendering in Gmail, Outlook (web + desktop), Apple Mail

After V2:
- Conditional renders correctly in HubSpot (HubL) and SendGrid (Handlebars)
- Smart Table generates correct `{% for %}` loop syntax
- Preview mode evaluates conditions and loops against `sampleData`

---

## Key Risks

| Risk | Mitigation |
|------|-----------|
| Nested DnD in columns misbehaves | Use `closestCenter` within columns, `pointerWithin` on canvas; may need `MeasuringStrategy.Always` |
| Many TipTap instances become heavy | Lazy-mount TipTap only for focused/selected text blocks; static HTML for others |
| Outlook column rendering breaks | MSO conditional pattern is proven but test early in phase 1.7 |
| Old localStorage drafts break after migration | Migration function runs on every load; tested manually before shipping |
| Variable pills lose data on copy/paste | Serialize pills to a stable HTML representation; TipTap handles paste of its own HTML correctly |
