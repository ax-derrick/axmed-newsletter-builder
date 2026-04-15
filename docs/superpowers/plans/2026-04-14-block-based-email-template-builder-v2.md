# Block-Based Email Template Builder V2 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Add conditional rendering (if/else), dynamic tables (smart-table), save-as-template, undo/redo shortcuts, and a sample data editor to the block-based email template builder.

**Architecture:** Two new block types added to the discriminated union (`ConditionalBlock`, `SmartTableBlock`). Both emit platform-specific template syntax (HubL or Handlebars) at export time. Preview mode evaluates conditions and expands loops against the newsletter's `sampleData`. Templates stored in `axmed-newsletter-templates` localStorage key.

**Tech Stack:** Same as V1 (React 19, TypeScript, Vite, Ant Design, TipTap, @dnd-kit, Vitest). No new dependencies.

**Spec reference:** `/docs/superpowers/specs/2026-04-14-block-based-email-template-builder-design.md` (V2 section)

---

## Prerequisites

- V1 complete (all 27 tasks shipped, on main branch)
- Block tree utilities handle ColumnsBlock children. V2 extends them to also walk ConditionalBlock and SmartTableBlock children.

---

## Task 1: Extend types for ConditionalBlock + SmartTableBlock

**Files:**
- Modify: `src/types/blocks.ts`

- [ ] **Step 1.1: Add new block types**

Extend `BlockType` and add new interfaces:

```typescript
// Add to BlockType union
| 'conditional'
| 'smart-table';

// Add types
export type ConditionOperator = 'equals' | 'not_equals' | 'contains' | 'exists' | 'not_exists';

export interface Condition {
  variable: string;   // e.g. "contact.product_type"
  operator: ConditionOperator;
  value?: string;     // comparison value (omitted for exists / not_exists)
}

export interface ConditionalBranch {
  id: string;
  condition: Condition;
  blocks: Block[];
}

export interface ConditionalBlock extends BaseBlock {
  type: 'conditional';
  branches: ConditionalBranch[]; // IF + ELSE IF*
  elseBlocks: Block[];           // ELSE
}

export interface SmartTableColumn {
  id: string;
  header: string;
  variable: string;    // e.g. "item.name" — resolved against the loop item
  width?: number;      // percentage; optional
}

export interface SmartTableBlock extends BaseBlock {
  type: 'smart-table';
  dataSource: string;  // e.g. "contact.products" — array variable
  itemAlias: string;   // e.g. "item" — used inside column.variable
  columns: SmartTableColumn[];
  headerBg: string;
  headerText: string;
}
```

Update the `Block` union to include the new types.

- [ ] **Step 1.2: Bump NEWSLETTER_VERSION to 2** (optional — only needed if migrations diverge; V2 adds new block types but doesn't break V1 newsletters)

For V2: leave `NEWSLETTER_VERSION` at 1 — old newsletters are forward-compatible.

- [ ] **Step 1.3: Commit**

```bash
git add src/types/blocks.ts
git commit -m "feat(types): add ConditionalBlock and SmartTableBlock types"
```

---

## Task 2: Extend blockFactory + tree utilities for new block types

**Files:**
- Modify: `src/utils/blockFactory.ts`
- Modify: `src/hooks/useBlockTree.ts`
- Modify: `src/hooks/useBlockTree.test.ts` (add coverage)

- [ ] **Step 2.1: Extend blockFactory.ts**

Add `createBlock` cases for `'conditional'` and `'smart-table'`:

```typescript
case 'conditional':
  return {
    id: uuid(),
    type: 'conditional',
    branches: [
      {
        id: uuid(),
        condition: { variable: 'contact.product_type', operator: 'equals', value: '' },
        blocks: [],
      },
    ],
    elseBlocks: [],
  } satisfies ConditionalBlock;
case 'smart-table':
  return {
    id: uuid(),
    type: 'smart-table',
    dataSource: 'contact.products',
    itemAlias: 'item',
    columns: [
      { id: uuid(), header: 'Name', variable: 'item.name' },
      { id: uuid(), header: 'Quantity', variable: 'item.quantity' },
      { id: uuid(), header: 'Price', variable: 'item.price' },
    ],
    headerBg: '#4A25AA',
    headerText: '#ffffff',
  } satisfies SmartTableBlock;
```

- [ ] **Step 2.2: Extend useBlockTree.ts**

Update `findBlock`, `mapBlocks`, `deleteBlock`, `insertBlock` to traverse `ConditionalBlock` (branches + elseBlocks) children. `SmartTableBlock` has no child blocks so no recursion needed.

For ConditionalBlock:
- Each branch has a `blocks: Block[]` array addressable by parentId = branch.id
- `elseBlocks` addressable by parentId = `${conditionalId}-else`

Update each function:

```typescript
// In findBlock, after columns check:
if (block.type === 'conditional') {
  for (const branch of block.branches) {
    const found = findBlock(branch.blocks, id);
    if (found) return found;
  }
  const elseFound = findBlock(block.elseBlocks, id);
  if (elseFound) return elseFound;
}

// In mapBlocks:
if (block.type === 'conditional') {
  const mapped: ConditionalBlock = {
    ...block,
    branches: block.branches.map(br => ({ ...br, blocks: mapBlocks(br.blocks, visit) })),
    elseBlocks: mapBlocks(block.elseBlocks, visit),
  };
  return visit(mapped);
}

// In deleteBlock:
if (block.type === 'conditional') {
  out.push({
    ...block,
    branches: block.branches.map(br => ({ ...br, blocks: deleteBlock(br.blocks, id) })),
    elseBlocks: deleteBlock(block.elseBlocks, id),
  });
  continue;
}

// In insertBlock (within the blocks.map):
if (b.type === 'conditional') {
  return {
    ...b,
    branches: b.branches.map(br =>
      br.id === location.parentId
        ? { ...br, blocks: insertIntoList(br.blocks, block, location.index) }
        : { ...br, blocks: insertBlock(br.blocks, block, location) }
    ),
    elseBlocks:
      location.parentId === `${b.id}-else`
        ? insertIntoList(b.elseBlocks, block, location.index)
        : insertBlock(b.elseBlocks, block, location),
  };
}
```

- [ ] **Step 2.3: Add tests covering conditional tree traversal**

Add to `useBlockTree.test.ts`:

```typescript
import type { ConditionalBlock } from '../types/blocks';

function cond(id: string, branchBlocks: Block[] = [], elseBlocks: Block[] = []): ConditionalBlock {
  return {
    id,
    type: 'conditional',
    branches: [{ id: `${id}-br1`, condition: { variable: 'x', operator: 'equals', value: 'y' }, blocks: branchBlocks }],
    elseBlocks,
  };
}

describe('tree operations inside conditional', () => {
  it('finds blocks in a branch', () => {
    const tree = [cond('c', [text('nested')])];
    expect(findBlock(tree, 'nested')).toEqual(text('nested'));
  });

  it('finds blocks in else', () => {
    const tree = [cond('c', [], [text('elsey')])];
    expect(findBlock(tree, 'elsey')).toEqual(text('elsey'));
  });

  it('deletes from a branch', () => {
    const tree = [cond('c', [text('n1'), text('n2')])];
    const next = deleteBlock(tree, 'n1');
    const cb = next[0] as ConditionalBlock;
    expect(cb.branches[0].blocks.map(b => b.id)).toEqual(['n2']);
  });

  it('inserts into a branch by parentId', () => {
    const tree = [cond('c', [text('n1')])];
    const next = insertBlock(tree, text('x'), { parentId: 'c-br1', index: 0 });
    const cb = next[0] as ConditionalBlock;
    expect(cb.branches[0].blocks.map(b => b.id)).toEqual(['x', 'n1']);
  });

  it('inserts into else by parentId', () => {
    const tree = [cond('c')];
    const next = insertBlock(tree, text('x'), { parentId: 'c-else' });
    const cb = next[0] as ConditionalBlock;
    expect(cb.elseBlocks.map(b => b.id)).toEqual(['x']);
  });
});
```

- [ ] **Step 2.4: Run tests + commit**

```bash
npm run test:run
git add src/utils/blockFactory.ts src/hooks/useBlockTree.ts src/hooks/useBlockTree.test.ts
git commit -m "feat(blocks): factory + tree utilities handle Conditional and SmartTable"
```

---

## Task 3: Renderer for ConditionalBlock (HubL + Handlebars + preview eval)

**Files:**
- Create: `src/utils/blockRenderers/conditionalRenderer.ts`
- Create: `src/utils/blockRenderers/conditionalRenderer.test.ts`
- Create: `src/utils/blockRenderers/evalCondition.ts` (pure condition evaluator for preview)
- Modify: `src/utils/blockRenderers/index.ts` (register)

- [ ] **Step 3.1: Write condition evaluator (preview mode)**

Create `src/utils/blockRenderers/evalCondition.ts`:

```typescript
import type { Condition } from '../../types/blocks';

function resolveVariable(path: string, data: Record<string, unknown>): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, data);
}

export function evalCondition(cond: Condition, data: Record<string, unknown>): boolean {
  const value = resolveVariable(cond.variable, data);
  switch (cond.operator) {
    case 'equals': return String(value) === String(cond.value ?? '');
    case 'not_equals': return String(value) !== String(cond.value ?? '');
    case 'contains': return typeof value === 'string' && value.includes(cond.value ?? '');
    case 'exists': return value !== undefined && value !== null && value !== '';
    case 'not_exists': return value === undefined || value === null || value === '';
  }
}
```

- [ ] **Step 3.2: Test evalCondition**

Create `src/utils/blockRenderers/evalCondition.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { evalCondition } from './evalCondition';

describe('evalCondition', () => {
  const data = { contact: { product_type: 'pharma', company: '' } };
  it('equals matches', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'equals', value: 'pharma' }, data)).toBe(true));
  it('equals mismatch', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'equals', value: 'diag' }, data)).toBe(false));
  it('exists truthy', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'exists' }, data)).toBe(true));
  it('exists for empty string', () => expect(evalCondition({ variable: 'contact.company', operator: 'exists' }, data)).toBe(false));
  it('contains', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'contains', value: 'harm' }, data)).toBe(true));
});
```

- [ ] **Step 3.3: Implement conditionalRenderer**

Create `src/utils/blockRenderers/conditionalRenderer.ts`:

```typescript
import type { ConditionalBlock, Condition } from '../../types/blocks';
import { renderBlocks, type RenderContext } from './index';
import { evalCondition } from './evalCondition';

function hublCondition(c: Condition): string {
  const v = c.variable;
  const val = (c.value ?? '').replace(/"/g, '\\"');
  switch (c.operator) {
    case 'equals':     return `${v} == "${val}"`;
    case 'not_equals': return `${v} != "${val}"`;
    case 'contains':   return `"${val}" in ${v}`;
    case 'exists':     return v;
    case 'not_exists': return `not ${v}`;
  }
}

function handlebarsCondition(c: Condition): string {
  const last = c.variable.split('.').pop() ?? c.variable;
  const val = (c.value ?? '').replace(/"/g, '\\"');
  switch (c.operator) {
    case 'equals':     return `(eq ${last} "${val}")`;
    case 'not_equals': return `(not (eq ${last} "${val}"))`;
    case 'contains':   return `(includes ${last} "${val}")`;
    case 'exists':     return last;
    case 'not_exists': return `(not ${last})`;
  }
}

export function renderConditional(block: ConditionalBlock, ctx: RenderContext): string {
  if (ctx.mode === 'preview') {
    // Evaluate branches top-down; render the first match; else render elseBlocks
    for (const branch of block.branches) {
      if (evalCondition(branch.condition, ctx.sampleData)) {
        return renderBlocks(branch.blocks, ctx);
      }
    }
    return renderBlocks(block.elseBlocks, ctx);
  }

  const fmt = ctx.syntax === 'hubl' ? hublCondition : handlebarsCondition;
  const parts: string[] = [];

  block.branches.forEach((branch, i) => {
    if (ctx.syntax === 'hubl') {
      parts.push(i === 0 ? `{% if ${fmt(branch.condition)} %}` : `{% elif ${fmt(branch.condition)} %}`);
    } else {
      parts.push(i === 0
        ? `{{#if ${fmt(branch.condition)}}}`
        : `{{else if ${fmt(branch.condition)}}}`);
    }
    parts.push(renderBlocks(branch.blocks, ctx));
  });

  if (block.elseBlocks.length > 0) {
    parts.push(ctx.syntax === 'hubl' ? '{% else %}' : '{{else}}');
    parts.push(renderBlocks(block.elseBlocks, ctx));
  }

  parts.push(ctx.syntax === 'hubl' ? '{% endif %}' : '{{/if}}');
  return parts.join('\n');
}
```

- [ ] **Step 3.4: Test conditionalRenderer**

Create `src/utils/blockRenderers/conditionalRenderer.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { renderConditional } from './conditionalRenderer';
import type { ConditionalBlock } from '../../types/blocks';

const block: ConditionalBlock = {
  id: 'c', type: 'conditional',
  branches: [
    {
      id: 'br1',
      condition: { variable: 'contact.type', operator: 'equals', value: 'pharma' },
      blocks: [{ id: 's1', type: 'spacer', height: 8 }],
    },
  ],
  elseBlocks: [{ id: 's2', type: 'spacer', height: 16 }],
};

describe('renderConditional (hubl)', () => {
  it('emits HubL if/else', () => {
    const html = renderConditional(block, { mode: 'email', syntax: 'hubl', sampleData: {}, depth: 0 });
    expect(html).toContain('{% if contact.type == "pharma" %}');
    expect(html).toContain('{% else %}');
    expect(html).toContain('{% endif %}');
  });
});

describe('renderConditional (handlebars)', () => {
  it('emits Handlebars if/else', () => {
    const html = renderConditional(block, { mode: 'email', syntax: 'handlebars', sampleData: {}, depth: 0 });
    expect(html).toContain('{{#if (eq type "pharma")}}');
    expect(html).toContain('{{else}}');
    expect(html).toContain('{{/if}}');
  });
});

describe('renderConditional (preview)', () => {
  it('evaluates condition and renders matching branch', () => {
    const html = renderConditional(block, {
      mode: 'preview', syntax: 'hubl',
      sampleData: { contact: { type: 'pharma' } }, depth: 0,
    });
    expect(html).toContain('height: 8px'); // the matching branch content
    expect(html).not.toContain('height: 16px');
  });

  it('falls back to else when no branch matches', () => {
    const html = renderConditional(block, {
      mode: 'preview', syntax: 'hubl',
      sampleData: { contact: { type: 'diag' } }, depth: 0,
    });
    expect(html).toContain('height: 16px');
  });
});
```

- [ ] **Step 3.5: Register in index.ts**

Update `src/utils/blockRenderers/index.ts`:
- Import `renderConditional`
- Add `case 'conditional': return renderConditional(block, ctx);` to the switch

- [ ] **Step 3.6: Commit**

```bash
npm run test:run
git add src/utils/blockRenderers/
git commit -m "feat(render): conditional renderer (HubL/Handlebars/preview)"
```

---

## Task 4: Renderer for SmartTableBlock

**Files:**
- Create: `src/utils/blockRenderers/smartTableRenderer.ts`
- Create: `src/utils/blockRenderers/smartTableRenderer.test.ts`
- Modify: `src/utils/blockRenderers/index.ts`

- [ ] **Step 4.1: Implement**

```typescript
import type { SmartTableBlock } from '../../types/blocks';
import type { RenderContext } from './index';

function resolvePath(path: string, data: Record<string, unknown>): string {
  const parts = path.split('.');
  let cur: unknown = data;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && !Array.isArray(cur)) {
      cur = (cur as Record<string, unknown>)[p];
    } else { cur = undefined; break; }
  }
  return cur === undefined || cur === null ? '' : String(cur);
}

function renderCell(content: string, textColor?: string): string {
  return `<td style="padding: 10px 12px; border-bottom: 1px solid #eee; font-family: Arial, sans-serif; font-size: 14px; color: ${textColor ?? '#1a1a2e'};">${content}</td>`;
}

export function renderSmartTable(block: SmartTableBlock, ctx: RenderContext): string {
  const headerHtml = `<tr>${block.columns
    .map(c => `<th style="padding: 10px 12px; background: ${block.headerBg}; color: ${block.headerText}; text-align: left; font-family: Arial, sans-serif; font-size: 14px; font-weight: 600;">${c.header}</th>`)
    .join('')}</tr>`;

  if (ctx.mode === 'preview') {
    const source = block.dataSource.split('.').reduce<unknown>((acc, k) => {
      if (acc && typeof acc === 'object' && !Array.isArray(acc)) return (acc as Record<string, unknown>)[k];
      return undefined;
    }, ctx.sampleData as unknown);
    const items = Array.isArray(source) ? (source as Record<string, unknown>[]) : [];
    const rowsHtml = items
      .map(item => {
        const scoped: Record<string, unknown> = { ...ctx.sampleData, [block.itemAlias]: item };
        return `<tr>${block.columns.map(c => renderCell(resolvePath(c.variable, scoped))).join('')}</tr>`;
      })
      .join('');
    return `
<tr><td style="padding: 8px 40px;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border-collapse: collapse;">
    ${headerHtml}
    ${rowsHtml || `<tr><td colspan="${block.columns.length}" style="padding: 16px; text-align: center; color: #999;">(No rows in sample data)</td></tr>`}
  </table>
</td></tr>`;
  }

  // Email mode: emit template loop
  const rowPlaceholder = `<tr>${block.columns
    .map(c => {
      const tag = ctx.syntax === 'hubl'
        ? `{{ ${c.variable} }}`
        : `{{${c.variable.split('.').pop() ?? c.variable}}}`;
      return renderCell(tag);
    })
    .join('')}</tr>`;

  const loopOpen = ctx.syntax === 'hubl'
    ? `{% for ${block.itemAlias} in ${block.dataSource} %}`
    : `{{#each ${block.dataSource.split('.').pop() ?? block.dataSource}}}`;
  const loopClose = ctx.syntax === 'hubl' ? '{% endfor %}' : '{{/each}}';

  return `
<tr><td style="padding: 8px 40px;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border-collapse: collapse;">
    ${headerHtml}
    ${loopOpen}
    ${rowPlaceholder}
    ${loopClose}
  </table>
</td></tr>`;
}
```

- [ ] **Step 4.2: Test**

```typescript
import { describe, it, expect } from 'vitest';
import { renderSmartTable } from './smartTableRenderer';
import type { SmartTableBlock } from '../../types/blocks';

const block: SmartTableBlock = {
  id: 'st', type: 'smart-table',
  dataSource: 'contact.products',
  itemAlias: 'item',
  columns: [
    { id: 'c1', header: 'Name', variable: 'item.name' },
    { id: 'c2', header: 'Qty', variable: 'item.qty' },
  ],
  headerBg: '#4A25AA',
  headerText: '#ffffff',
};

describe('renderSmartTable', () => {
  it('emits HubL for loop', () => {
    const html = renderSmartTable(block, { mode: 'email', syntax: 'hubl', sampleData: {}, depth: 0 });
    expect(html).toContain('{% for item in contact.products %}');
    expect(html).toContain('{{ item.name }}');
    expect(html).toContain('{% endfor %}');
  });

  it('emits Handlebars each', () => {
    const html = renderSmartTable(block, { mode: 'email', syntax: 'handlebars', sampleData: {}, depth: 0 });
    expect(html).toContain('{{#each products}}');
    expect(html).toContain('{{/each}}');
  });

  it('preview expands rows', () => {
    const html = renderSmartTable(block, {
      mode: 'preview', syntax: 'hubl',
      sampleData: { contact: { products: [{ name: 'A', qty: 2 }, { name: 'B', qty: 5 }] } },
      depth: 0,
    });
    expect(html).toContain('A');
    expect(html).toContain('B');
    expect(html).toContain('2');
    expect(html).toContain('5');
  });

  it('preview empty', () => {
    const html = renderSmartTable(block, {
      mode: 'preview', syntax: 'hubl', sampleData: {}, depth: 0,
    });
    expect(html).toContain('No rows in sample data');
  });
});
```

- [ ] **Step 4.3: Register + commit**

Update `src/utils/blockRenderers/index.ts` to handle 'conditional' and 'smart-table' types. Commit.

```bash
git add src/utils/blockRenderers/
git commit -m "feat(render): smart-table renderer with loop syntax + preview expansion"
```

---

## Task 5: ConditionalBlockEditor UI (rule-builder)

**Files:**
- Create: `src/components/Blocks/ConditionalBlockEditor.tsx`
- Modify: `src/components/Blocks/BlockRenderer.tsx`
- Modify: `src/components/Blocks/index.ts`

- [ ] **Step 5.1: Create ConditionalBlockEditor**

```typescript
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import type { ConditionalBlock, Block } from '../../types/blocks';
import { CanvasBlock } from '../Canvas/CanvasBlock';
import { useEditor } from '../../context/EditorContext';
import { v4 as uuid } from 'uuid';

function Dropzone({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id, data: { type: 'cond-slot', slotId: id } });
  return (
    <div ref={setNodeRef} className={`cond-dropzone ${isOver ? 'cond-dropzone--over' : ''}`}>
      {children}
    </div>
  );
}

function BranchBlocks({ id, blocks }: { id: string; blocks: Block[] }) {
  return (
    <Dropzone id={id}>
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        {blocks.length === 0 ? (
          <div className="cond-empty">Drop blocks here</div>
        ) : (
          blocks.map((child) => <CanvasBlock key={child.id} block={child} />)
        )}
      </SortableContext>
    </Dropzone>
  );
}

export function ConditionalBlockEditor({ block }: { block: ConditionalBlock }) {
  const { updateBlock } = useEditor();

  function addElseIf() {
    updateBlock(block.id, {
      branches: [
        ...block.branches,
        {
          id: uuid(),
          condition: { variable: 'contact.product_type', operator: 'equals', value: '' },
          blocks: [],
        },
      ],
    } as Partial<ConditionalBlock>);
  }

  return (
    <div className="block-conditional">
      {block.branches.map((br, i) => (
        <div key={br.id}>
          <div className="block-conditional__label">
            {i === 0 ? 'IF' : 'ELSE IF'} <code>{br.condition.variable}</code>{' '}
            <strong>{br.condition.operator}</strong>{' '}
            {br.condition.value != null && <code>"{br.condition.value}"</code>}
            <span className="block-conditional__hint"> — configure in Properties</span>
          </div>
          <BranchBlocks id={br.id} blocks={br.blocks} />
        </div>
      ))}
      <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addElseIf}>Add ELSE IF</Button>
      <div className="block-conditional__label" style={{ marginTop: 12 }}>ELSE</div>
      <BranchBlocks id={`${block.id}-else`} blocks={block.elseBlocks} />
    </div>
  );
}
```

- [ ] **Step 5.2: Register in BlockRenderer**

```typescript
import { ConditionalBlockEditor } from './ConditionalBlockEditor';
// ...
case 'conditional': return <ConditionalBlockEditor block={block} />;
```

- [ ] **Step 5.3: Add to index.ts**

`export { ConditionalBlockEditor } from './ConditionalBlockEditor';`

- [ ] **Step 5.4: CSS**

Append to `src/index.css`:

```css
.block-conditional {
  border-left: 3px solid #7c3aed;
  background: #faf5ff;
  padding: 8px 8px 8px 12px;
  border-radius: 6px;
}
.block-conditional__label {
  font-size: 11px;
  color: #7c3aed;
  font-weight: 600;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.block-conditional__hint {
  text-transform: none;
  color: #9ca3af;
  font-weight: 400;
}
.cond-dropzone {
  border: 1px dashed #c4b5fd;
  border-radius: 4px;
  padding: 6px;
  margin-bottom: 8px;
  background: rgba(255,255,255,0.7);
  min-height: 32px;
}
.cond-dropzone--over {
  background: rgba(124,58,237,0.08);
  border-color: #7c3aed;
}
.cond-empty {
  color: #9ca3af;
  text-align: center;
  padding: 8px;
  font-size: 12px;
}
```

- [ ] **Step 5.5: Commit**

```bash
git add .
git commit -m "feat(blocks): ConditionalBlockEditor with branch/else dropzones"
```

---

## Task 6: SmartTableBlockEditor UI

**Files:**
- Create: `src/components/Blocks/SmartTableBlockEditor.tsx`
- Modify: `src/components/Blocks/BlockRenderer.tsx`
- Modify: `src/components/Blocks/index.ts`

- [ ] **Step 6.1: Create SmartTableBlockEditor**

```typescript
import type { SmartTableBlock } from '../../types/blocks';

export function SmartTableBlockEditor({ block }: { block: SmartTableBlock }) {
  return (
    <div className="block-smart-table">
      <div className="block-smart-table__meta">
        📊 Dynamic table · data: <code>{block.dataSource}</code> · alias: <code>{block.itemAlias}</code>
      </div>
      <table className="block-smart-table__preview">
        <thead>
          <tr>
            {block.columns.map((c) => (
              <th key={c.id} style={{ background: block.headerBg, color: block.headerText }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {block.columns.map((c) => (
              <td key={c.id} className="block-smart-table__cell">
                <code>{c.variable}</code>
              </td>
            ))}
          </tr>
          <tr>
            <td colSpan={block.columns.length} className="block-smart-table__repeat">
              ↻ repeats once per item
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 6.2: Register + index + CSS**

Wire into BlockRenderer and index.ts.

CSS in `src/index.css`:

```css
.block-smart-table {
  border: 1px solid #0891b2;
  border-radius: 6px;
  overflow: hidden;
}
.block-smart-table__meta {
  background: #ecfeff;
  color: #0891b2;
  padding: 6px 10px;
  font-size: 12px;
}
.block-smart-table__preview {
  width: 100%;
  border-collapse: collapse;
}
.block-smart-table__preview th,
.block-smart-table__preview td {
  padding: 6px 10px;
  text-align: left;
  font-size: 12px;
  border-bottom: 1px solid #e5e7eb;
}
.block-smart-table__cell code {
  color: #6b7280;
}
.block-smart-table__repeat {
  background: #ecfeff;
  color: #0891b2;
  text-align: center;
  font-size: 11px;
}
```

- [ ] **Step 6.3: Commit**

```bash
git add .
git commit -m "feat(blocks): SmartTableBlockEditor preview"
```

---

## Task 7: Add Conditional + Smart Table to BlockPalette and Properties

**Files:**
- Modify: `src/components/Palette/BlockPalette.tsx`
- Create: `src/components/Properties/ConditionalProps.tsx`
- Create: `src/components/Properties/SmartTableProps.tsx`
- Modify: `src/components/Properties/PropertiesPanel.tsx`

- [ ] **Step 7.1: Add "Dynamic" category to palette**

In `src/components/Palette/BlockPalette.tsx`, add a third Collapse panel:

```typescript
import { BranchesOutlined, TableOutlined } from '@ant-design/icons';
// ...
{
  key: 'dynamic',
  label: 'Dynamic',
  children: (
    <div className="palette__grid">
      <PaletteItem blockType="conditional" icon={<BranchesOutlined />} label="If/Else" />
      <PaletteItem blockType="smart-table" icon={<TableOutlined />} label="Smart Table" />
    </div>
  ),
},
```

- [ ] **Step 7.2: Create ConditionalProps**

```typescript
import { Form, Select, AutoComplete, Input, Button, Card } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import type { ConditionalBlock, ConditionOperator } from '../../types/blocks';
import { DEFAULT_VARIABLES } from '../../data/variableCatalog';
import { useEditor } from '../../context/EditorContext';

const OPERATORS: { value: ConditionOperator; label: string }[] = [
  { value: 'equals', label: 'equals' },
  { value: 'not_equals', label: 'does not equal' },
  { value: 'contains', label: 'contains' },
  { value: 'exists', label: 'has a value' },
  { value: 'not_exists', label: 'is empty' },
];

export function ConditionalProps({ block }: { block: ConditionalBlock }) {
  const { updateBlock } = useEditor();
  const varOptions = DEFAULT_VARIABLES.map((v) => ({ value: v.key, label: `${v.label} (${v.key})` }));

  function updateBranch(index: number, patch: Partial<ConditionalBlock['branches'][number]['condition']>) {
    const branches = block.branches.map((b, i) =>
      i === index ? { ...b, condition: { ...b.condition, ...patch } } : b
    );
    updateBlock(block.id, { branches } as Partial<ConditionalBlock>);
  }

  function deleteBranch(index: number) {
    if (block.branches.length <= 1) return;
    updateBlock(block.id, {
      branches: block.branches.filter((_, i) => i !== index),
    } as Partial<ConditionalBlock>);
  }

  return (
    <Form layout="vertical" size="small">
      {block.branches.map((br, i) => (
        <Card key={br.id} size="small" style={{ marginBottom: 12 }} title={i === 0 ? 'IF' : `ELSE IF #${i}`}
          extra={i > 0 && (
            <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => deleteBranch(i)} />
          )}>
          <Form.Item label="Variable">
            <AutoComplete
              value={br.condition.variable}
              options={varOptions}
              onChange={(v) => updateBranch(i, { variable: v })}
              filterOption={(input, option) =>
                (option?.value ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item label="Operator">
            <Select
              value={br.condition.operator}
              options={OPERATORS}
              onChange={(v) => updateBranch(i, { operator: v })}
            />
          </Form.Item>
          {br.condition.operator !== 'exists' && br.condition.operator !== 'not_exists' && (
            <Form.Item label="Value">
              <Input value={br.condition.value ?? ''} onChange={(e) => updateBranch(i, { value: e.target.value })} />
            </Form.Item>
          )}
        </Card>
      ))}
    </Form>
  );
}
```

- [ ] **Step 7.3: Create SmartTableProps**

```typescript
import { Form, Input, ColorPicker, Button, Card, AutoComplete } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import type { SmartTableBlock, SmartTableColumn } from '../../types/blocks';
import { DEFAULT_VARIABLES } from '../../data/variableCatalog';
import { useEditor } from '../../context/EditorContext';
import { v4 as uuid } from 'uuid';

export function SmartTableProps({ block }: { block: SmartTableBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<SmartTableBlock>) => updateBlock(block.id, u);
  const arrayVars = DEFAULT_VARIABLES
    .filter((v) => v.type === 'array')
    .map((v) => ({ value: v.key, label: v.label }));

  function updateCol(i: number, patch: Partial<SmartTableColumn>) {
    set({ columns: block.columns.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) });
  }

  function addCol() {
    set({
      columns: [...block.columns, { id: uuid(), header: 'New column', variable: `${block.itemAlias}.field` }],
    });
  }

  function delCol(i: number) {
    if (block.columns.length <= 1) return;
    set({ columns: block.columns.filter((_, idx) => idx !== i) });
  }

  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Data source (array variable)">
        <AutoComplete
          value={block.dataSource}
          options={arrayVars}
          onChange={(v) => set({ dataSource: v })}
        />
      </Form.Item>
      <Form.Item label="Item alias">
        <Input value={block.itemAlias} onChange={(e) => set({ itemAlias: e.target.value })} />
      </Form.Item>
      <Form.Item label="Header background">
        <ColorPicker value={block.headerBg} onChange={(_, hex) => set({ headerBg: hex })} />
      </Form.Item>
      <Form.Item label="Header text">
        <ColorPicker value={block.headerText} onChange={(_, hex) => set({ headerText: hex })} />
      </Form.Item>

      <div style={{ fontWeight: 600, marginBottom: 8 }}>Columns</div>
      {block.columns.map((c, i) => (
        <Card key={c.id} size="small" style={{ marginBottom: 8 }}
          extra={
            <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => delCol(i)} />
          }>
          <Form.Item label="Header label">
            <Input value={c.header} onChange={(e) => updateCol(i, { header: e.target.value })} />
          </Form.Item>
          <Form.Item label={`Variable (e.g. ${block.itemAlias}.name)`}>
            <Input value={c.variable} onChange={(e) => updateCol(i, { variable: e.target.value })} />
          </Form.Item>
        </Card>
      ))}
      <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addCol}>Add column</Button>
    </Form>
  );
}
```

- [ ] **Step 7.4: Update PropertiesPanel dispatcher**

Add cases:

```typescript
{selectedBlock?.type === 'conditional' && <ConditionalProps block={selectedBlock} />}
{selectedBlock?.type === 'smart-table' && <SmartTableProps block={selectedBlock} />}
```

Import them at the top.

- [ ] **Step 7.5: Update variableCatalog**

Also add `contact.products` as an array variable in `src/data/variableCatalog.ts`:

```typescript
{ key: 'contact.products', label: 'Products', category: 'Customer', type: 'array' },
```

(Insert after `contact.region`.)

- [ ] **Step 7.6: Commit**

```bash
git add .
git commit -m "feat(ui): Conditional + SmartTable palette items, property forms, and array variable"
```

---

## Task 8: Extend DnDShell onDragEnd to support conditional drop slots

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 8.1: Update destination resolution**

In `DnDShell.onDragEnd` in `src/App.tsx`, extend the destination resolution to:
1. Recognize `over.data.current?.type === 'cond-slot'` and use `over.data.current.slotId` as parentId
2. When dropping onto a block that lives inside a conditional branch (not just a column), resolve destination

Full replacement of the destination IIFE:

```typescript
const destination = (() => {
  const overData = over.data.current as
    | { type: 'column'; columnId: string }
    | { type: 'cond-slot'; slotId: string }
    | undefined;
  if (overData?.type === 'column') return { parentId: overData.columnId };
  if (overData?.type === 'cond-slot') return { parentId: overData.slotId };

  const overId = String(over.id);
  const rootIndex = newsletter.blocks.findIndex((b) => b.id === overId);
  if (rootIndex !== -1) return { parentId: null, index: rootIndex + 1 };

  // Walk tree to find parent of the over block (column or conditional branch)
  function search(blocks: typeof newsletter.blocks, parentId: string | null):
    | { parentId: string | null; index: number }
    | null {
    for (const b of blocks) {
      if (b.type === 'columns') {
        for (const col of b.columns) {
          const idx = col.children.findIndex((c) => c.id === overId);
          if (idx !== -1) return { parentId: col.id, index: idx + 1 };
          const deeper = search(col.children, col.id);
          if (deeper) return deeper;
        }
      }
      if (b.type === 'conditional') {
        for (const br of b.branches) {
          const idx = br.blocks.findIndex((c) => c.id === overId);
          if (idx !== -1) return { parentId: br.id, index: idx + 1 };
          const deeper = search(br.blocks, br.id);
          if (deeper) return deeper;
        }
        const elseIdx = b.elseBlocks.findIndex((c) => c.id === overId);
        if (elseIdx !== -1) return { parentId: `${b.id}-else`, index: elseIdx + 1 };
        const deeper = search(b.elseBlocks, `${b.id}-else`);
        if (deeper) return deeper;
      }
    }
    return null;
  }
  return search(newsletter.blocks, null);
})();
```

The `parentId` for dispatch/Redux operations then maps to the real column.id, branch.id, or `${conditionalId}-else` sentinel — which `insertBlock` in `useBlockTree.ts` must handle. The tree utilities already handle these from Task 2.

- [ ] **Step 8.2: Commit**

```bash
git add src/App.tsx
git commit -m "feat(dnd): support conditional branches + else slot as drop targets"
```

---

## Task 9: Sample Data editor panel

**Files:**
- Create: `src/components/Properties/SampleDataPanel.tsx`
- Modify: `src/components/Layout/Header.tsx` (add "Data" button opening a Drawer)

- [ ] **Step 9.1: Create SampleDataPanel**

```typescript
import { useState, useEffect } from 'react';
import { Alert, Input } from 'antd';
import { useEditor } from '../../context/EditorContext';

export function SampleDataPanel() {
  const { newsletter, setSampleData } = useEditor();
  const [text, setText] = useState(JSON.stringify(newsletter.sampleData, null, 2));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText(JSON.stringify(newsletter.sampleData, null, 2));
  }, [newsletter.id]);

  function save(value: string) {
    setText(value);
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        setError('Sample data must be a JSON object');
        return;
      }
      setError(null);
      setSampleData(parsed as Record<string, unknown>);
    } catch (e) {
      setError('Invalid JSON: ' + (e as Error).message);
    }
  }

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
        Sample data is used to evaluate conditionals and expand smart tables in the Preview.
        Example: <code>{'{"contact": {"firstname": "Sarah", "products": [{"name": "A"}]}}'}</code>
      </p>
      {error && <Alert type="error" message={error} style={{ marginBottom: 8 }} />}
      <Input.TextArea
        value={text}
        onChange={(e) => save(e.target.value)}
        rows={20}
        style={{ fontFamily: 'monospace', fontSize: 12 }}
      />
    </div>
  );
}
```

- [ ] **Step 9.2: Wire into Header**

In `src/components/Layout/Header.tsx`, add a "Data" button that opens a `Drawer` hosting `<SampleDataPanel />`:

```typescript
import { Drawer } from 'antd';
import { SampleDataPanel } from '../Properties/SampleDataPanel';
// state
const [dataOpen, setDataOpen] = useState(false);
// button in toolbar
<Button onClick={() => setDataOpen(true)}>Data</Button>
// drawer
<Drawer title="Sample Data (Preview)" open={dataOpen} onClose={() => setDataOpen(false)} width={480}>
  <SampleDataPanel />
</Drawer>
```

- [ ] **Step 9.3: Commit**

```bash
git add .
git commit -m "feat(data): sample data editor drawer"
```

---

## Task 10: Save as Template

**Files:**
- Create: `src/hooks/useTemplateStorage.ts`
- Create: `src/components/Templates/SaveTemplateModal.tsx`
- Modify: `src/components/Templates/TemplatePickerModal.tsx` (show custom templates)
- Modify: `src/components/Layout/Header.tsx` (Save as Template button)
- Modify: `src/data/starterTemplates.ts` (add type import)

- [ ] **Step 10.1: Create useTemplateStorage**

```typescript
import { useState, useEffect } from 'react';
import type { Newsletter } from '../types/blocks';

const KEY = 'axmed-newsletter-templates';

export interface CustomTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  newsletter: Newsletter;
  createdAt: string;
}

function load(): CustomTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function save(templates: CustomTemplate[]) {
  localStorage.setItem(KEY, JSON.stringify(templates));
}

export function useTemplateStorage() {
  const [templates, setTemplates] = useState<CustomTemplate[]>(() => load());

  useEffect(() => { save(templates); }, [templates]);

  return {
    templates,
    addTemplate: (t: CustomTemplate) => setTemplates((ts) => [...ts, t]),
    deleteTemplate: (id: string) => setTemplates((ts) => ts.filter((t) => t.id !== id)),
  };
}
```

- [ ] **Step 10.2: Create SaveTemplateModal**

```typescript
import { Modal, Form, Input, Select, Button, message } from 'antd';
import { useState } from 'react';
import { v4 as uuid } from 'uuid';
import { useEditor } from '../../context/EditorContext';
import { useTemplateStorage } from '../../hooks/useTemplateStorage';

interface Props { open: boolean; onClose: () => void; }

export function SaveTemplateModal({ open, onClose }: Props) {
  const { newsletter } = useEditor();
  const { addTemplate } = useTemplateStorage();
  const [name, setName] = useState(newsletter.name);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Custom');

  function submit() {
    addTemplate({
      id: uuid(),
      name,
      description,
      category,
      newsletter: { ...newsletter, id: uuid(), name },
      createdAt: new Date().toISOString(),
    });
    message.success('Template saved');
    onClose();
  }

  return (
    <Modal open={open} onCancel={onClose} title="Save as Template" footer={null} width={480}>
      <Form layout="vertical" onFinish={submit}>
        <Form.Item label="Name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Form.Item>
        <Form.Item label="Description">
          <Input.TextArea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
        </Form.Item>
        <Form.Item label="Category">
          <Select value={category} onChange={setCategory} options={[
            { value: 'Custom', label: 'Custom' },
            { value: 'Product Update', label: 'Product Update' },
            { value: 'Newsletter', label: 'Newsletter' },
            { value: 'Transactional', label: 'Transactional' },
            { value: 'Announcement', label: 'Announcement' },
          ]} />
        </Form.Item>
        <Button type="primary" htmlType="submit" disabled={!name.trim()}>Save</Button>
      </Form>
    </Modal>
  );
}
```

- [ ] **Step 10.3: Extend TemplatePickerModal to show custom templates**

Add a tab/section "Your templates" pulling from `useTemplateStorage()`. Render their cards alongside starters; `pick` uses `t.newsletter` instead of `tpl.build()`.

```typescript
import { Tabs } from 'antd';
import { useTemplateStorage } from '../../hooks/useTemplateStorage';
// ... inside modal body:
const { templates: customTemplates, deleteTemplate } = useTemplateStorage();

<Tabs items={[
  { key: 'starters', label: 'Starters', children: <Row gutter={[12,12]}>{STARTER_TEMPLATES.map(tpl => (
    <Col span={12} key={tpl.id}>
      <Card hoverable onClick={() => { loadNewsletter(tpl.build()); onClose(); }}>
        <Card.Meta title={<><span>{tpl.name}</span> <Tag>{tpl.category}</Tag></>} description={tpl.description} />
      </Card>
    </Col>
  ))}</Row> },
  { key: 'custom', label: `Your templates (${customTemplates.length})`, children: customTemplates.length === 0 ? (
    <p style={{textAlign:'center', color:'#999'}}>No custom templates yet. Use "Save as Template" in the header.</p>
  ) : <Row gutter={[12,12]}>{customTemplates.map(t => (
    <Col span={12} key={t.id}>
      <Card hoverable onClick={() => { loadNewsletter(t.newsletter); onClose(); }}
        actions={[
          <DeleteOutlined key="del" onClick={(e) => { e.stopPropagation(); deleteTemplate(t.id); }} />
        ]}>
        <Card.Meta title={<><span>{t.name}</span> <Tag>{t.category}</Tag></>} description={t.description || 'Custom template'} />
      </Card>
    </Col>
  ))}</Row> },
]} />
```

(Remember to import `DeleteOutlined` from `@ant-design/icons`.)

- [ ] **Step 10.4: Wire Save as Template button in Header**

Add state + button + modal:

```typescript
import { SaveTemplateModal } from '../Templates/SaveTemplateModal';
const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
<Button onClick={() => setSaveTemplateOpen(true)}>Save as Template</Button>
<SaveTemplateModal open={saveTemplateOpen} onClose={() => setSaveTemplateOpen(false)} />
```

Place near Save or in an overflow menu.

- [ ] **Step 10.5: Commit**

```bash
git add .
git commit -m "feat(templates): save-as-template flow with custom template storage"
```

---

## Task 11: Undo/redo keyboard shortcuts

**Files:**
- Create: `src/hooks/useKeyboardShortcuts.ts`
- Modify: `src/App.tsx` (mount hook)

- [ ] **Step 11.1: Create hook**

```typescript
import { useEffect } from 'react';
import { useEditor } from '../context/EditorContext';

export function useKeyboardShortcuts() {
  const { undo, redo } = useEditor();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      // Skip when typing in an input/textarea/contenteditable other than rich text meta-combos
      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
        e.preventDefault();
        redo();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);
}
```

- [ ] **Step 11.2: Mount in App**

In `src/App.tsx`, inside `DnDShell` (after destructuring context), call `useKeyboardShortcuts()`:

```typescript
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
// inside DnDShell:
useKeyboardShortcuts();
```

- [ ] **Step 11.3: Commit**

```bash
git add .
git commit -m "feat(editor): Cmd/Ctrl+Z undo, Cmd/Ctrl+Shift+Z redo"
```

---

## Task 12: Final verification

- [ ] **Step 12.1: Run test suite**

`npm run test:run` — all tests pass.

- [ ] **Step 12.2: Build + lint**

`npm run build && npm run lint`

- [ ] **Step 12.3: Dev server + manual test**

`npm run dev` — boot confirmed.

Sanity smoke test (manual):
1. Drag Conditional from palette. Drag two text blocks into IF and ELSE dropzones. Configure condition in properties.
2. Drag Smart Table from palette. Configure dataSource, columns.
3. Open Preview — verify conditional hides/shows + smart table renders with sample data.
4. Open Export — verify HubL shows `{% if %}` and `{% for %}`, Handlebars shows `{{#if}}` and `{{#each}}`.
5. Save as Template → Load → pick custom template.
6. Cmd+Z undo, Cmd+Shift+Z redo.

- [ ] **Step 12.4: Final commit**

```bash
git commit --allow-empty -m "chore: v2 complete — conditionals, smart tables, templates, shortcuts, sample data"
```
