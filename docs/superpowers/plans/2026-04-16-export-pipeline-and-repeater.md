# Export Pipeline & Repeater Block — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix HubSpot/SendGrid export compatibility (doc wrappers, CSS inlining, token syntax, width), add a Repeater block for looping sections, and redesign the export modal with three tabs (Standalone / HubSpot / SendGrid) plus pre-export warnings.

**Architecture:** One core generator produces standalone HTML. Two lightweight post-processors (`toHubSpot`, `toSendGrid`) strip wrappers, inline CSS via `juice`, and rewrite template tokens. A new `repeater` block type wraps child blocks in loop syntax at export time.

**Tech Stack:** React 19, TypeScript, antd 6, TipTap 3, Vite, vitest, juice (new dep)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `src/types/blocks.ts` | Modify | Add `'repeater'` to BlockType, add RepeaterBlock interface |
| `src/utils/blockFactory.ts` | Modify | Add `repeater` case to createBlock() |
| `src/utils/htmlGenerator.ts` | Modify | Container 700→600px, table-layout:fixed, word-break |
| `src/utils/blockRenderers/textRenderer.ts` | Modify | Add word-break on `<td>` |
| `src/utils/blockRenderers/smartTableRenderer.ts` | Modify | table-layout:fixed, column widths |
| `src/utils/blockRenderers/variablePills.ts` | Modify | Add personalization_token() rewriter |
| `src/utils/blockRenderers/repeaterRenderer.ts` | Create | Render loop wrapper + children |
| `src/utils/blockRenderers/index.ts` | Modify | Register repeater renderer |
| `src/utils/exportTransformers.ts` | Create | toHubSpot(html) and toSendGrid(html) |
| `src/utils/exportWarnings.ts` | Create | Scan blocks for missing defaults |
| `src/components/Blocks/RepeaterBlockEditor.tsx` | Create | Canvas editor for repeater |
| `src/components/Blocks/BlockRenderer.tsx` | Modify | Register repeater editor |
| `src/components/Properties/RepeaterProps.tsx` | Create | dataSource + itemAlias fields |
| `src/components/Properties/PropertiesPanel.tsx` | Modify | Register RepeaterProps |
| `src/components/Palette/BlockPalette.tsx` | Modify | Add repeater to Dynamic section |
| `src/components/Export/ExportModal.tsx` | Modify | Three-tab Segmented, warnings, per-tab output |

---

### Task 1: Install juice dependency

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install juice**

```bash
npm install juice
```

- [ ] **Step 2: Verify installation**

```bash
node -e "const juice = require('juice'); console.log(typeof juice)"
```

Expected: `function`

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add juice CSS inliner for email export"
```

---

### Task 2: Layout fixes — container width, table-layout, word-break

**Files:**
- Modify: `src/utils/htmlGenerator.ts`
- Modify: `src/utils/blockRenderers/textRenderer.ts`
- Modify: `src/utils/blockRenderers/smartTableRenderer.ts`

- [ ] **Step 1: Fix container width in htmlGenerator.ts**

In `src/utils/htmlGenerator.ts`, find the `emailShell` function. Change the inner container table (around line 52):

```typescript
// Before:
<table role="presentation" class="email-container email-stack" cellspacing="0" cellpadding="0" border="0" width="700" style="max-width: 700px; background: #ffffff; border-radius: 8px;">

// After:
<table role="presentation" class="email-container email-stack" cellspacing="0" cellpadding="0" border="0" width="600" style="width: 100%; max-width: 600px; background: #ffffff; border-radius: 8px; table-layout: fixed;">
```

Also update the media query breakpoint from 720px to 620px:

```typescript
// Before:
@media only screen and (max-width: 720px) {

// After:
@media only screen and (max-width: 620px) {
```

- [ ] **Step 2: Add word-break to textRenderer.ts**

In `src/utils/blockRenderers/textRenderer.ts`, update the `<td>` style to include word-break and overflow-wrap. Find the style string in the return template and change:

```typescript
// Before:
<td align="${block.align}" style="padding: 8px 40px; color: #040b22; font-family: Inter, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 400; line-height: 1.3;">

// After:
<td align="${block.align}" style="padding: 8px 40px; color: #040b22; font-family: Inter, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 400; line-height: 1.3; word-break: break-word; overflow-wrap: anywhere;">
```

- [ ] **Step 3: Fix smart-table layout in smartTableRenderer.ts**

In `src/utils/blockRenderers/smartTableRenderer.ts`, find the outer `<table>` tag in both preview and email render paths and add `table-layout: fixed`. Also add explicit `width` attributes to `<th>` and `<td>` elements using the column's optional `width` field.

Find the table opening tag (appears in both preview and email paths) and change:

```typescript
// Before (preview path, around line 25):
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border: 1px solid #d9d9d9; border-radius: 4px;">

// After:
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border: 1px solid #d9d9d9; border-radius: 4px; table-layout: fixed;">
```

For column widths, add a helper at the top of the file:

```typescript
function colWidthStyle(col: SmartTableColumn, totalCols: number): string {
  const w = col.width ?? Math.floor(100 / totalCols);
  return `width: ${w}%;`;
}
```

Then in each `<th>` and `<td>`, add the width:

```typescript
// Header cells:
`<th style="${colWidthStyle(col, block.columns.length)} padding: 10px 12px; ...">`

// Data cells:
`<td style="${colWidthStyle(col, block.columns.length)} padding: 10px 12px; ... word-break: break-word;">`
```

- [ ] **Step 4: Run typecheck and tests**

```bash
npx tsc --noEmit && npx vitest run
```

Expected: All pass. Existing tests may need snapshot updates if they check HTML output.

- [ ] **Step 5: Commit**

```bash
git add src/utils/htmlGenerator.ts src/utils/blockRenderers/textRenderer.ts src/utils/blockRenderers/smartTableRenderer.ts
git commit -m "fix: email container 600px, table-layout fixed, word-break on text cells"
```

---

### Task 3: Add personalization_token() rewriter to variablePills.ts

**Files:**
- Modify: `src/utils/blockRenderers/variablePills.ts`
- Test: `src/utils/blockRenderers/variablePills.test.ts`

- [ ] **Step 1: Write failing tests**

Add these test cases to `src/utils/blockRenderers/variablePills.test.ts`:

```typescript
import { serializeVariablesInHtml, toHubSpotTokens } from './variablePills';

describe('toHubSpotTokens', () => {
  it('rewrites contact token with default', () => {
    const input = '{{ contact.firstname | default:"there" }}';
    expect(toHubSpotTokens(input)).toBe('{{ personalization_token("contact.firstname", "there") }}');
  });

  it('rewrites contact token without default to empty fallback', () => {
    const input = '{{ contact.lastname }}';
    expect(toHubSpotTokens(input)).toBe('{{ personalization_token("contact.lastname", "") }}');
  });

  it('passes through site_settings tokens', () => {
    const input = '{{ site_settings.company_name }}';
    expect(toHubSpotTokens(input)).toBe('{{ site_settings.company_name }}');
  });

  it('passes through for/endfor loop tags', () => {
    const input = '{% for org in digest.organisations %}{% endfor %}';
    expect(toHubSpotTokens(input)).toBe('{% for org in digest.organisations %}{% endfor %}');
  });

  it('rewrites multiple tokens in one string', () => {
    const input = 'Hi {{ contact.firstname | default:"there" }}, your org is {{ contact.company }}';
    expect(toHubSpotTokens(input)).toBe(
      'Hi {{ personalization_token("contact.firstname", "there") }}, your org is {{ personalization_token("contact.company", "") }}'
    );
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/utils/blockRenderers/variablePills.test.ts
```

Expected: FAIL — `toHubSpotTokens` is not exported.

- [ ] **Step 3: Implement toHubSpotTokens**

Add this function to `src/utils/blockRenderers/variablePills.ts`:

```typescript
/**
 * Rewrite HubL variable tokens to personalization_token() syntax.
 * - contact.* tokens → personalization_token("contact.X", "default")
 * - site_settings.* tokens → pass through unchanged
 * - {% %} block tags → pass through unchanged
 */
export function toHubSpotTokens(html: string): string {
  return html.replace(
    /\{\{\s*([^}|\s]+)(?:\s*\|\s*default\s*:\s*"([^"]*)")?\s*\}\}/g,
    (_match, key: string, def?: string) => {
      if (key.startsWith('site_settings.')) {
        return def ? `{{ ${key} | default:"${def}" }}` : `{{ ${key} }}`;
      }
      const fallback = def ?? '';
      return `{{ personalization_token("${key}", "${fallback}") }}`;
    }
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/utils/blockRenderers/variablePills.test.ts
```

Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/blockRenderers/variablePills.ts src/utils/blockRenderers/variablePills.test.ts
git commit -m "feat: add personalization_token() rewriter for HubSpot export"
```

---

### Task 4: Create export transformers (toHubSpot, toSendGrid)

**Files:**
- Create: `src/utils/exportTransformers.ts`
- Create: `src/utils/exportTransformers.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/utils/exportTransformers.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { toHubSpot, toSendGrid, stripDocWrappers } from './exportTransformers';

const FULL_HTML = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet" type="text/css" />
  <style>body { margin: 0; } h1 { color: red; }</style>
</head>
<body style="margin: 0; padding: 0;">
  <table role="presentation" width="100%"><tr><td>Hello {{ contact.firstname | default:"there" }}</td></tr></table>
</body>
</html>`;

describe('stripDocWrappers', () => {
  it('extracts body content without html/head/body tags', () => {
    const result = stripDocWrappers(FULL_HTML);
    expect(result).not.toContain('<!DOCTYPE');
    expect(result).not.toContain('<html');
    expect(result).not.toContain('<head');
    expect(result).not.toContain('<body');
    expect(result).not.toContain('</html>');
    expect(result).not.toContain('</body>');
    expect(result).toContain('<table role="presentation"');
    expect(result).toContain('Hello');
  });

  it('removes <style> blocks', () => {
    const result = stripDocWrappers(FULL_HTML);
    expect(result).not.toContain('<style');
    expect(result).not.toContain('</style>');
  });

  it('removes <link> tags', () => {
    const result = stripDocWrappers(FULL_HTML);
    expect(result).not.toContain('<link');
  });
});

describe('toHubSpot', () => {
  it('strips wrappers and rewrites tokens', () => {
    const result = toHubSpot(FULL_HTML);
    expect(result).not.toContain('<html');
    expect(result).toContain('personalization_token("contact.firstname", "there")');
  });
});

describe('toSendGrid', () => {
  it('strips wrappers and keeps handlebars tokens', () => {
    const input = FULL_HTML.replace(
      '{{ contact.firstname | default:"there" }}',
      '{{firstname}}'
    );
    const result = toSendGrid(input);
    expect(result).not.toContain('<html');
    expect(result).toContain('{{firstname}}');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/utils/exportTransformers.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement exportTransformers.ts**

Create `src/utils/exportTransformers.ts`:

```typescript
import juice from 'juice';
import { toHubSpotTokens } from './blockRenderers/variablePills';

/**
 * Inline all <style> rules into style="" attributes, then
 * strip document wrappers, <style> blocks, and <link> tags.
 */
function inlineAndStrip(html: string): string {
  const inlined = juice(html);
  return stripDocWrappers(inlined);
}

/**
 * Extract the inner content from a full HTML email document.
 * Removes <!DOCTYPE>, <html>, <head>, <body>, <style>, <link>, and conditional comments.
 */
export function stripDocWrappers(html: string): string {
  let out = html;

  // Remove <!DOCTYPE ...>
  out = out.replace(/<!DOCTYPE[^>]*>/i, '');

  // Remove <html ...> and </html>
  out = out.replace(/<html[^>]*>/i, '');
  out = out.replace(/<\/html>/i, '');

  // Remove entire <head>...</head>
  out = out.replace(/<head[\s\S]*?<\/head>/i, '');

  // Remove <body ...> and </body>
  out = out.replace(/<body[^>]*>/i, '');
  out = out.replace(/<\/body>/i, '');

  // Remove any remaining <style>...</style> blocks
  out = out.replace(/<style[\s\S]*?<\/style>/gi, '');

  // Remove <link ...> tags
  out = out.replace(/<link[^>]*>/gi, '');

  // Remove conditional comments <!--[if ...]>...<![endif]-->
  out = out.replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, '');

  // Trim leading/trailing whitespace
  return out.trim();
}

/**
 * Transform standalone HTML for HubSpot module paste.
 * Inlines CSS, strips doc wrappers, rewrites tokens to personalization_token().
 */
export function toHubSpot(html: string): string {
  const fragment = inlineAndStrip(html);
  return toHubSpotTokens(fragment);
}

/**
 * Transform standalone HTML for SendGrid paste.
 * Inlines CSS, strips doc wrappers. Handlebars tokens are already correct.
 */
export function toSendGrid(html: string): string {
  return inlineAndStrip(html);
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/utils/exportTransformers.test.ts
```

Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/exportTransformers.ts src/utils/exportTransformers.test.ts
git commit -m "feat: add toHubSpot/toSendGrid export transformers with CSS inlining"
```

---

### Task 5: Add RepeaterBlock type and factory

**Files:**
- Modify: `src/types/blocks.ts`
- Modify: `src/utils/blockFactory.ts`

- [ ] **Step 1: Add RepeaterBlock to types**

In `src/types/blocks.ts`, add `'repeater'` to the `BlockType` union:

```typescript
export type BlockType =
  | 'text'
  | 'image'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'header'
  | 'footer'
  | 'columns'
  | 'conditional'
  | 'smart-table'
  | 'repeater';
```

Add the interface after `SmartTableBlock`:

```typescript
export interface RepeaterBlock extends BaseBlock {
  type: 'repeater';
  dataSource: string;  // e.g. "digest.organisations"
  itemAlias: string;   // e.g. "org"
  children: Block[];
}
```

Add `RepeaterBlock` to the `Block` union:

```typescript
export type Block =
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | HeaderBlock
  | FooterBlock
  | ColumnsBlock
  | ConditionalBlock
  | SmartTableBlock
  | RepeaterBlock;
```

- [ ] **Step 2: Add repeater case to blockFactory.ts**

In `src/utils/blockFactory.ts`, import `RepeaterBlock` and add the case to `createBlock()` before the closing of the switch:

```typescript
    case 'repeater':
      return {
        id: uuid(),
        type: 'repeater',
        dataSource: 'items',
        itemAlias: 'item',
        children: [],
      } satisfies RepeaterBlock;
```

- [ ] **Step 3: Run typecheck**

```bash
npx tsc --noEmit
```

Expected: PASS (or minor errors in renderers/BlockRenderer that we'll fix in subsequent tasks).

- [ ] **Step 4: Commit**

```bash
git add src/types/blocks.ts src/utils/blockFactory.ts
git commit -m "feat: add RepeaterBlock type and factory"
```

---

### Task 6: Create repeater renderer

**Files:**
- Create: `src/utils/blockRenderers/repeaterRenderer.ts`
- Modify: `src/utils/blockRenderers/index.ts`

- [ ] **Step 1: Create repeaterRenderer.ts**

Create `src/utils/blockRenderers/repeaterRenderer.ts`:

```typescript
import type { RepeaterBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { renderBlocks } from './index';

function resolvePath(path: string, data: Record<string, unknown>): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, data);
}

export function renderRepeater(block: RepeaterBlock, ctx: RenderContext): string {
  if (ctx.mode === 'preview') {
    const items = resolvePath(block.dataSource, ctx.sampleData);
    const arr = Array.isArray(items) ? items : [{}];
    return arr
      .map((item) => {
        const childCtx: RenderContext = {
          ...ctx,
          sampleData: { ...ctx.sampleData, [block.itemAlias]: item },
        };
        return renderBlocks(block.children, childCtx);
      })
      .join('\n');
  }

  // Email mode — wrap children in loop syntax
  const inner = renderBlocks(block.children, ctx);

  if (ctx.syntax === 'hubl') {
    return `{% for ${block.itemAlias} in ${block.dataSource} %}\n${inner}\n{% endfor %}`;
  }

  // Handlebars
  const source = block.dataSource.split('.').pop() ?? block.dataSource;
  return `{{#each ${source}}}\n${inner}\n{{/each}}`;
}
```

- [ ] **Step 2: Register in index.ts**

In `src/utils/blockRenderers/index.ts`, add the import and case:

```typescript
import { renderRepeater } from './repeaterRenderer';
```

In the `renderBlock` switch, add:

```typescript
    case 'repeater': return renderRepeater(block, ctx);
```

- [ ] **Step 3: Run typecheck and tests**

```bash
npx tsc --noEmit && npx vitest run
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/utils/blockRenderers/repeaterRenderer.ts src/utils/blockRenderers/index.ts
git commit -m "feat: add repeater block renderer with loop syntax for HubL/Handlebars"
```

---

### Task 7: Create RepeaterBlockEditor and RepeaterProps

**Files:**
- Create: `src/components/Blocks/RepeaterBlockEditor.tsx`
- Create: `src/components/Properties/RepeaterProps.tsx`
- Modify: `src/components/Blocks/BlockRenderer.tsx`
- Modify: `src/components/Properties/PropertiesPanel.tsx`

- [ ] **Step 1: Create RepeaterBlockEditor.tsx**

Create `src/components/Blocks/RepeaterBlockEditor.tsx`:

```tsx
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { RepeaterBlock } from '../../types/blocks';
import { CanvasBlock } from '../Canvas/CanvasBlock';
import { AppendZone } from '../Canvas/AppendZone';

export function RepeaterBlockEditor({ block }: { block: RepeaterBlock }) {
  return (
    <div className="block-repeater">
      <div className="block-repeater__label">
        Repeat for each <code>{block.itemAlias}</code> in <code>{block.dataSource}</code>
      </div>
      <div className="block-repeater__body">
        <SortableContext
          items={block.children.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {block.children.map((child) => (
            <CanvasBlock key={child.id} block={child} />
          ))}
        </SortableContext>
        <AppendZone parentId={block.id} />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create RepeaterProps.tsx**

Create `src/components/Properties/RepeaterProps.tsx`:

```tsx
import { Form, Input } from 'antd';
import type { RepeaterBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function RepeaterProps({ block }: { block: RepeaterBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Data source" help="Array variable path, e.g. digest.organisations">
        <Input
          value={block.dataSource}
          onChange={(e) => updateBlock(block.id, { dataSource: e.target.value })}
        />
      </Form.Item>
      <Form.Item label="Item alias" help="Variable name for each item, e.g. org">
        <Input
          value={block.itemAlias}
          onChange={(e) => updateBlock(block.id, { itemAlias: e.target.value })}
        />
      </Form.Item>
    </Form>
  );
}
```

- [ ] **Step 3: Register in BlockRenderer.tsx**

In `src/components/Blocks/BlockRenderer.tsx`, add import and case:

```typescript
import { RepeaterBlockEditor } from './RepeaterBlockEditor';
```

Add case in the switch:

```typescript
    case 'repeater':
      return <RepeaterBlockEditor block={block} />;
```

- [ ] **Step 4: Register in PropertiesPanel.tsx**

In `src/components/Properties/PropertiesPanel.tsx`, add import:

```typescript
import { RepeaterProps } from './RepeaterProps';
```

Add case in the properties switch:

```typescript
    case 'repeater':
      return <RepeaterProps block={block} />;
```

- [ ] **Step 5: Add CSS for repeater block**

Append to `src/index.css`:

```css
/* ========================================
   Repeater Block
   ======================================== */
.block-repeater__label {
  font-size: 12px;
  color: var(--color-text-tertiary);
  background: #fdf4ff;
  border: 1px dashed #d8b4fe;
  border-radius: 6px 6px 0 0;
  padding: 6px 12px;
}

.block-repeater__label code {
  background: #f3e8ff;
  color: #7c3aed;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 12px;
}

.block-repeater__body {
  border: 1px dashed #d8b4fe;
  border-top: none;
  border-radius: 0 0 6px 6px;
  padding: 8px;
  min-height: 48px;
}
```

- [ ] **Step 6: Run typecheck**

```bash
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/Blocks/RepeaterBlockEditor.tsx src/components/Properties/RepeaterProps.tsx src/components/Blocks/BlockRenderer.tsx src/components/Properties/PropertiesPanel.tsx src/index.css
git commit -m "feat: add RepeaterBlockEditor and RepeaterProps components"
```

---

### Task 8: Add repeater to palette

**Files:**
- Modify: `src/components/Palette/BlockPalette.tsx`

- [ ] **Step 1: Add repeater item to Dynamic section**

In `src/components/Palette/BlockPalette.tsx`, find the "Dynamic" Collapse panel (the one containing `conditional` and `smart-table`). Add a new PaletteItem:

```tsx
<PaletteItem type="repeater" label="Repeater" icon={<RetweetOutlined />} />
```

Import `RetweetOutlined` from `@ant-design/icons` at the top of the file:

```typescript
import { RetweetOutlined } from '@ant-design/icons';
```

- [ ] **Step 2: Run typecheck**

```bash
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/Palette/BlockPalette.tsx
git commit -m "feat: add repeater block to palette Dynamic section"
```

---

### Task 9: Create export warnings scanner

**Files:**
- Create: `src/utils/exportWarnings.ts`
- Create: `src/utils/exportWarnings.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/utils/exportWarnings.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { scanExportWarnings } from './exportWarnings';
import type { Block, TextBlock, RepeaterBlock } from '../types/blocks';

function makeText(content: string): TextBlock {
  return { id: '1', type: 'text', content, align: 'left' };
}

describe('scanExportWarnings', () => {
  it('warns on variable pill without data-default', () => {
    const blocks: Block[] = [
      makeText('<p>Hi <span class="variable-pill" data-variable="contact.firstname">First name</span></p>'),
    ];
    const warnings = scanExportWarnings(blocks);
    expect(warnings).toHaveLength(1);
    expect(warnings[0].message).toContain('contact.firstname');
    expect(warnings[0].message).toContain('fallback');
  });

  it('no warning when data-default is present', () => {
    const blocks: Block[] = [
      makeText('<p>Hi <span class="variable-pill" data-variable="contact.firstname" data-default="there">First name</span></p>'),
    ];
    const warnings = scanExportWarnings(blocks);
    expect(warnings).toHaveLength(0);
  });

  it('warns on repeater with empty dataSource', () => {
    const repeater: RepeaterBlock = {
      id: '2', type: 'repeater', dataSource: '', itemAlias: 'item', children: [],
    };
    const warnings = scanExportWarnings([repeater]);
    expect(warnings.some((w) => w.message.includes('dataSource'))).toBe(true);
  });

  it('warns on repeater with empty itemAlias', () => {
    const repeater: RepeaterBlock = {
      id: '3', type: 'repeater', dataSource: 'items', itemAlias: '', children: [],
    };
    const warnings = scanExportWarnings([repeater]);
    expect(warnings.some((w) => w.message.includes('itemAlias'))).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run src/utils/exportWarnings.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement exportWarnings.ts**

Create `src/utils/exportWarnings.ts`:

```typescript
import type { Block } from '../types/blocks';

export interface ExportWarning {
  blockId: string;
  severity: 'warning' | 'info';
  message: string;
}

const PILL_REGEX = /<span\b([^>]*?\bclass="[^"]*\bvariable-pill\b[^"]*"[^>]*?)>[^<]*<\/span>/g;

function extractAttr(attrs: string, name: string): string | null {
  const m = new RegExp(`${name}="([^"]*)"`).exec(attrs);
  return m ? m[1] : null;
}

function scanBlock(block: Block, warnings: ExportWarning[]): void {
  // Check text blocks for pills without defaults
  if (block.type === 'text') {
    let match: RegExpExecArray | null;
    PILL_REGEX.lastIndex = 0;
    while ((match = PILL_REGEX.exec(block.content)) !== null) {
      const attrs = match[1];
      const key = extractAttr(attrs, 'data-variable');
      const def = extractAttr(attrs, 'data-default');
      if (key && !def) {
        warnings.push({
          blockId: block.id,
          severity: 'warning',
          message: `\`${key}\` has no fallback — HubSpot will show blank if unset`,
        });
      }
    }
  }

  // Check repeater blocks
  if (block.type === 'repeater') {
    if (!block.dataSource.trim()) {
      warnings.push({
        blockId: block.id,
        severity: 'warning',
        message: 'Repeater has empty dataSource — loop will not render',
      });
    }
    if (!block.itemAlias.trim()) {
      warnings.push({
        blockId: block.id,
        severity: 'warning',
        message: 'Repeater has empty itemAlias — variables inside won\'t resolve',
      });
    }
    block.children.forEach((child) => scanBlock(child, warnings));
  }

  // Recurse into container blocks
  if (block.type === 'columns') {
    block.columns.forEach((col) => col.children.forEach((child) => scanBlock(child, warnings)));
  }
  if (block.type === 'conditional') {
    block.branches.forEach((br) => br.blocks.forEach((child) => scanBlock(child, warnings)));
    block.elseBlocks.forEach((child) => scanBlock(child, warnings));
  }
}

export function scanExportWarnings(blocks: Block[]): ExportWarning[] {
  const warnings: ExportWarning[] = [];
  blocks.forEach((block) => scanBlock(block, warnings));
  return warnings;
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/utils/exportWarnings.test.ts
```

Expected: All PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/exportWarnings.ts src/utils/exportWarnings.test.ts
git commit -m "feat: add export warnings scanner for missing defaults and empty repeaters"
```

---

### Task 10: Redesign ExportModal with three tabs and warnings

**Files:**
- Modify: `src/components/Export/ExportModal.tsx`

- [ ] **Step 1: Rewrite ExportModal.tsx**

Replace the contents of `src/components/Export/ExportModal.tsx` with:

```tsx
import { Modal, Button, Segmented, message, Alert } from 'antd';
import { useState, useMemo } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';
import { toHubSpot, toSendGrid } from '../../utils/exportTransformers';
import { scanExportWarnings } from '../../utils/exportWarnings';

type ExportTab = 'standalone' | 'hubspot' | 'sendgrid';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightHtml(html: string): string {
  let out = escapeHtml(html);

  out = out.replace(
    /(\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\})/g,
    '<span class="tok-var">$1</span>',
  );

  out = out.replace(
    /(&lt;!--[\s\S]*?--&gt;)/g,
    '<span class="tok-comment">$1</span>',
  );

  out = out.replace(
    /(&lt;\/?)([a-zA-Z][\w:-]*)([\s\S]*?)(\/?&gt;)/g,
    (_m, open, tag, attrs, close) => {
      const attrHighlighted = attrs.replace(
        /([a-zA-Z_:][\w:-]*)(=)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g,
        '<span class="tok-attr">$1</span><span class="tok-punct">$2</span><span class="tok-str">$3</span>',
      );
      return `<span class="tok-punct">${open}</span><span class="tok-tag">${tag}</span>${attrHighlighted}<span class="tok-punct">${close}</span>`;
    },
  );

  return out;
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const { newsletter } = useEditor();
  const [tab, setTab] = useState<ExportTab>('standalone');

  const standaloneHubl = useMemo(
    () => generateEmailHtml(newsletter, 'hubl'),
    [newsletter],
  );
  const standaloneHb = useMemo(
    () => generateEmailHtml(newsletter, 'handlebars'),
    [newsletter],
  );

  const outputs = useMemo(() => ({
    standalone: standaloneHubl,
    hubspot: toHubSpot(standaloneHubl),
    sendgrid: toSendGrid(standaloneHb),
  }), [standaloneHubl, standaloneHb]);

  const html = outputs[tab];
  const highlighted = useMemo(() => highlightHtml(html), [html]);
  const lines = useMemo(() => html.split('\n').length, [html]);
  const sizeKB = useMemo(() => new Blob([html]).size / 1024, [html]);

  const warnings = useMemo(
    () => (tab !== 'standalone' ? scanExportWarnings(newsletter.blocks) : []),
    [newsletter.blocks, tab],
  );

  async function copy() {
    await navigator.clipboard.writeText(html);
    message.success('HTML copied to clipboard');
  }

  function download() {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${newsletter.name || 'email'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Export HTML"
      width={820}
      footer={[
        <Button key="copy" onClick={copy}>Copy</Button>,
        <Button key="download" type="primary" onClick={download}>Download .html</Button>,
      ]}
    >
      <div style={{ marginBottom: 12 }}>
        <Segmented
          value={tab}
          onChange={(v) => setTab(v as ExportTab)}
          options={[
            { label: 'Standalone', value: 'standalone' },
            { label: 'HubSpot', value: 'hubspot' },
            { label: 'SendGrid', value: 'sendgrid' },
          ]}
        />
      </div>

      {warnings.length > 0 && (
        <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {warnings.map((w, i) => (
            <Alert key={i} type="warning" showIcon message={w.message} style={{ fontSize: 13 }} />
          ))}
        </div>
      )}

      <div className="export-terminal">
        <div className="export-terminal__titlebar">
          <span className="export-terminal__dot export-terminal__dot--red" />
          <span className="export-terminal__dot export-terminal__dot--yellow" />
          <span className="export-terminal__dot export-terminal__dot--green" />
          <span className="export-terminal__title">
            {newsletter.name || 'email'}.html — {lines} lines
          </span>
        </div>
        <pre className="export-terminal__body">
          <code
            className="export-terminal__code"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12 }}>
          <span style={{ color: sizeKB > 80 ? '#ef4444' : '#999' }}>
            {sizeKB.toFixed(1)} KB {sizeKB > 80 ? '⚠️ Gmail may clip emails over 102KB' : ''}
          </span>
          <span style={{ color: '#999' }}>Target: under 80 KB</span>
        </div>
      </div>
    </Modal>
  );
}

export default ExportModal;
```

- [ ] **Step 2: Run typecheck**

```bash
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 3: Run all tests**

```bash
npx vitest run
```

Expected: All PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/Export/ExportModal.tsx
git commit -m "feat: export modal with Standalone/HubSpot/SendGrid tabs and pre-export warnings"
```

---

### Task 11: Final integration test — manual verification

- [ ] **Step 1: Start dev server**

```bash
npm run dev
```

- [ ] **Step 2: Verify layout fixes**

Open the app, create a new email from any template. Open Preview — confirm the email renders at 600px width max, text wraps, no horizontal overflow.

- [ ] **Step 3: Verify Repeater block**

From the palette (Dynamic section), drag a Repeater block onto the canvas. Set dataSource to `digest.organisations` and itemAlias to `org`. Nest a text block inside with a variable pill `org.name`. Confirm it renders in the canvas.

- [ ] **Step 4: Verify Export modal tabs**

Click Export. Confirm three tabs: Standalone / HubSpot / SendGrid.
- **Standalone:** Full HTML document with `<!DOCTYPE>`, `<style>`, Google Fonts link
- **HubSpot:** Fragment only, no doc wrappers, no `<style>`, tokens rewritten to `personalization_token()`
- **SendGrid:** Fragment only, no doc wrappers, Handlebars `{{var}}` syntax

- [ ] **Step 5: Verify warnings**

Add a variable pill without a fallback (e.g. `contact.lastname` with no `data-default`). Open Export, switch to HubSpot tab — confirm yellow warning chip appears.

- [ ] **Step 6: Commit any fixes**

```bash
git add -A
git commit -m "fix: integration test adjustments"
```
