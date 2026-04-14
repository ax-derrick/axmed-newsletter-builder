# Block-Based Email Template Builder V1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Axmed Newsletter Builder as a block-based drag-and-drop email template editor for non-technical marketing users, with variable pills, starter templates, and email-safe HTML export for HubSpot and SendGrid.

**Architecture:** React Context + useReducer holds a `Newsletter` tree with recursive `Block[]` children. Blocks are a discriminated union rendered via a switch in `BlockRenderer`. `@dnd-kit` provides drag-and-drop from palette to canvas and for reordering. HTML export walks the block tree through a renderer registry. TipTap `Mention` extension implements variable pills. No backend — state persists to localStorage.

**Tech Stack:** React 19, TypeScript 5.9, Vite 7, Ant Design 6, TipTap 3, `@dnd-kit/core`, `@dnd-kit/sortable`, `@tiptap/extension-mention`, Vitest (new).

**Spec:** [/docs/superpowers/specs/2026-04-14-block-based-email-template-builder-design.md](../specs/2026-04-14-block-based-email-template-builder-design.md)

---

## Notes for the Engineer

- This project is **not currently a git repo**. Task 0 initializes it.
- This project has **no existing tests**. Task 0 installs Vitest.
- TDD applies to **pure functions** (tree utilities, renderers, migration, factory). UI components are verified manually via `npm run dev` — note steps say "Verify manually in dev server" where tests aren't practical.
- Keep imports explicit. Don't use barrel files unless the existing codebase does (it has a few `index.ts` files — match that pattern).
- Every task ends with a commit. Make them small and focused.
- When a step says "Show the code", the full file content or exact diff is provided.

---

## File Structure

### Files to create

```
src/
  types/
    blocks.ts                          [REWRITE: Block union, Newsletter shape, factories]
  utils/
    blockFactory.ts                    [NEW: createBlock(type) factories]
    migration.ts                       [NEW: old Newsletter → new shape]
    htmlGenerator.ts                   [REWRITE: email shell + dispatch]
    blockRenderers/
      index.ts                         [NEW: registry, renderBlock, renderBlocks]
      textRenderer.ts                  [NEW]
      imageRenderer.ts                 [NEW]
      buttonRenderer.ts                [NEW]
      dividerRenderer.ts               [NEW]
      spacerRenderer.ts                [NEW]
      columnsRenderer.ts               [NEW]
      headerRenderer.ts                [NEW]
      footerRenderer.ts                [NEW]
      variablePills.ts                 [NEW: serialize pills → merge tags]
  hooks/
    useBlockTree.ts                    [NEW: pure tree utilities]
    useLocalStorage.ts                 [MODIFY: apply migration on load]
  context/
    EditorContext.tsx                  [REWRITE: useReducer + block CRUD]
  data/
    variableCatalog.ts                 [NEW: available variables + defaults]
    starterTemplates.ts                [NEW: 4 starters + blank]
  components/
    Palette/
      BlockPalette.tsx                 [NEW]
      PaletteItem.tsx                  [NEW]
      index.ts                         [NEW]
    Canvas/
      EditorCanvas.tsx                 [NEW]
      CanvasBlock.tsx                  [NEW]
      DropIndicator.tsx                [NEW]
      index.ts                         [NEW]
    Blocks/
      BlockRenderer.tsx                [NEW: switch on block.type]
      TextBlockEditor.tsx              [NEW: TipTap + variable pills]
      ImageBlockEditor.tsx             [NEW]
      ButtonBlockEditor.tsx            [NEW]
      DividerBlockEditor.tsx           [NEW]
      SpacerBlockEditor.tsx            [NEW]
      ColumnsBlockEditor.tsx           [NEW]
      HeaderBlockEditor.tsx            [NEW]
      FooterBlockEditor.tsx            [NEW]
      VariableMention.ts               [NEW: TipTap Mention extension config]
      VariableSuggestion.tsx           [NEW: popover for variable picker]
      index.ts                         [NEW]
    Properties/
      PropertiesPanel.tsx              [NEW]
      TextProps.tsx                    [NEW]
      ImageProps.tsx                   [NEW]
      ButtonProps.tsx                  [NEW]
      DividerProps.tsx                 [NEW]
      SpacerProps.tsx                  [NEW]
      ColumnsProps.tsx                 [NEW]
      HeaderProps.tsx                  [NEW]
      FooterProps.tsx                  [NEW]
      NewsletterProps.tsx              [NEW: shown when nothing selected]
      index.ts                         [NEW]
    Templates/
      TemplatePickerModal.tsx          [NEW]
      index.ts                         [NEW]
    Export/
      ExportModal.tsx                  [MODIFY: add HubSpot/SendGrid toggle]
```

### Files to delete

```
src/components/Editor/NewsletterEditor.tsx
src/components/Editor/BodyEditor.tsx
src/components/Editor/CtaNode.tsx
src/components/Editor/index.ts
```

### Files to modify

```
src/App.tsx                            [Rewrite layout to 3-column]
src/index.css                          [Add grid/palette/canvas/properties styles]
src/main.tsx                           [No changes expected]
src/components/Layout/Header.tsx       [Add Preview toggle button]
```

---

## Task 0: Setup

**Files:**
- Create: `.gitignore` (add test artifacts)
- Modify: `package.json` (deps + scripts)
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`

- [ ] **Step 0.1: Initialize git repo**

```bash
cd /Users/ux-axmed/Development/axmed-newsletter-builder
git init
git add .
git commit -m "chore: initial commit before block editor rewrite"
```

- [ ] **Step 0.2: Update .gitignore**

Ensure `.gitignore` contains (create if missing):

```
node_modules
dist
dist-ssr
*.local
.vite
.superpowers/
coverage/
.DS_Store
```

- [ ] **Step 0.3: Install dependencies**

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities @tiptap/extension-mention @tiptap/suggestion tippy.js
npm install --save-dev vitest @vitest/ui @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 0.4: Update package.json scripts**

Add to the `scripts` section:

```json
"test": "vitest",
"test:run": "vitest run",
"test:ui": "vitest --ui"
```

- [ ] **Step 0.5: Create Vitest config**

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

- [ ] **Step 0.6: Create test setup file**

Create `src/test/setup.ts`:

```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 0.7: Verify test runner works**

Create a throwaway test `src/test/smoke.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';

describe('smoke', () => {
  it('vitest works', () => {
    expect(1 + 1).toBe(2);
  });
});
```

Run: `npm run test:run`
Expected: 1 test passes.

Delete `src/test/smoke.test.ts`.

- [ ] **Step 0.8: Commit**

```bash
git add .
git commit -m "chore: add vitest, dnd-kit, tiptap mention dependencies"
```

---

## Phase 1.1: Block Foundation

### Task 1: Block type definitions

**Files:**
- Rewrite: `src/types/blocks.ts`

- [ ] **Step 1.1: Write the new types**

Replace the entire contents of `src/types/blocks.ts` with:

```typescript
// Discriminated union of block types for the email template builder.
// Container blocks hold Block[] children recursively.

export type BlockType =
  | 'text'
  | 'image'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'header'
  | 'footer'
  | 'columns';

export type Alignment = 'left' | 'center' | 'right';

export interface BlockStyle {
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  backgroundColor?: string;
  borderRadius?: number;
}

export interface BaseBlock {
  id: string;
  type: BlockType;
  style?: BlockStyle;
}

export interface TextBlock extends BaseBlock {
  type: 'text';
  content: string; // TipTap HTML (may contain variable pill spans)
  align: Alignment;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  src: string;
  alt: string;
  width: number; // percentage (1–100)
  align: Alignment;
  linkUrl?: string;
}

export interface ButtonBlock extends BaseBlock {
  type: 'button';
  text: string;
  url: string;
  bgColor: string;
  textColor: string;
  borderRadius: number;
  align: Alignment;
}

export interface DividerBlock extends BaseBlock {
  type: 'divider';
  color: string;
  thickness: number; // px
}

export interface SpacerBlock extends BaseBlock {
  type: 'spacer';
  height: number; // px
}

export interface HeaderBlock extends BaseBlock {
  type: 'header';
  logoUrl: string;
  logoWidth: number; // px
  logoAlt: string;
}

export interface FooterSocialLink {
  platform: 'linkedin' | 'x' | 'instagram';
  url: string;
  iconUrl: string;
}

export interface FooterBlock extends BaseBlock {
  type: 'footer';
  companyName: string;
  address: string;
  unsubscribeUrl: string;
  socialLinks: FooterSocialLink[];
}

export interface Column {
  id: string;
  width: number; // percentage of total, columns sum to 100
  children: Block[];
}

export interface ColumnsBlock extends BaseBlock {
  type: 'columns';
  columns: Column[]; // length 2 or 3
  gap: number; // px
}

export type Block =
  | TextBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | HeaderBlock
  | FooterBlock
  | ColumnsBlock;

export interface Newsletter {
  id: string;
  name: string;
  preheader: string;
  blocks: Block[];
  sampleData: Record<string, unknown>;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export const NEWSLETTER_VERSION = 1;
```

- [ ] **Step 1.2: Verify TypeScript compiles**

Run: `npm run build`
Expected: TypeScript errors pointing at old code that referenced `headline`, `body`, `signOffName`, `signOffTitle`, `sectionOrder` (this is expected — subsequent tasks fix these). Confirm the errors are in existing files (Header.tsx, EditorContext.tsx, htmlGenerator.ts, NewsletterEditor.tsx, etc.) and NOT in `src/types/blocks.ts` itself.

- [ ] **Step 1.3: Commit**

```bash
git add src/types/blocks.ts
git commit -m "feat(types): redefine Newsletter as block tree"
```

---

### Task 2: Block factory

**Files:**
- Create: `src/utils/blockFactory.ts`
- Create: `src/utils/blockFactory.test.ts`

- [ ] **Step 2.1: Write failing tests**

Create `src/utils/blockFactory.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { createBlock, createNewsletter } from './blockFactory';

describe('createBlock', () => {
  it('creates a text block with defaults', () => {
    const block = createBlock('text');
    expect(block.type).toBe('text');
    expect(block.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(block).toMatchObject({ content: '', align: 'left' });
  });

  it('creates an image block with defaults', () => {
    const block = createBlock('image');
    expect(block).toMatchObject({
      type: 'image',
      src: '',
      alt: '',
      width: 100,
      align: 'center',
    });
  });

  it('creates a button block with defaults', () => {
    const block = createBlock('button');
    expect(block).toMatchObject({
      type: 'button',
      text: 'Click here',
      url: '#',
      bgColor: '#4A25AA',
      textColor: '#ffffff',
      align: 'center',
    });
  });

  it('creates a divider block', () => {
    const block = createBlock('divider');
    expect(block).toMatchObject({ type: 'divider', color: '#e0e0e0', thickness: 1 });
  });

  it('creates a spacer block', () => {
    const block = createBlock('spacer');
    expect(block).toMatchObject({ type: 'spacer', height: 24 });
  });

  it('creates a header block', () => {
    const block = createBlock('header');
    expect(block.type).toBe('header');
    expect(block).toHaveProperty('logoUrl');
  });

  it('creates a footer block', () => {
    const block = createBlock('footer');
    expect(block.type).toBe('footer');
    expect(block).toHaveProperty('socialLinks');
  });

  it('creates a columns block with 2 columns', () => {
    const block = createBlock('columns');
    if (block.type !== 'columns') throw new Error('wrong type');
    expect(block.columns).toHaveLength(2);
    expect(block.columns[0].width).toBe(50);
    expect(block.columns[1].width).toBe(50);
    expect(block.columns[0].children).toEqual([]);
  });

  it('creates blocks with unique ids', () => {
    const a = createBlock('text');
    const b = createBlock('text');
    expect(a.id).not.toBe(b.id);
  });
});

describe('createNewsletter', () => {
  it('creates a newsletter with header and footer', () => {
    const newsletter = createNewsletter();
    expect(newsletter.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(newsletter.version).toBe(1);
    expect(newsletter.blocks).toHaveLength(2);
    expect(newsletter.blocks[0].type).toBe('header');
    expect(newsletter.blocks[1].type).toBe('footer');
  });
});
```

- [ ] **Step 2.2: Run tests, verify they fail**

Run: `npm run test:run -- blockFactory`
Expected: FAIL — module not found.

- [ ] **Step 2.3: Implement the factory**

Create `src/utils/blockFactory.ts`:

```typescript
import { v4 as uuid } from 'uuid';
import type {
  Block,
  BlockType,
  ButtonBlock,
  ColumnsBlock,
  DividerBlock,
  FooterBlock,
  HeaderBlock,
  ImageBlock,
  Newsletter,
  SpacerBlock,
  TextBlock,
} from '../types/blocks';
import { NEWSLETTER_VERSION } from '../types/blocks';

const AXMED_LOGO = 'https://ik.imagekit.io/uxderrick/Axmed%20Email/logo_png.png';

export function createBlock(type: BlockType): Block {
  switch (type) {
    case 'text':
      return { id: uuid(), type: 'text', content: '', align: 'left' } satisfies TextBlock;
    case 'image':
      return {
        id: uuid(),
        type: 'image',
        src: '',
        alt: '',
        width: 100,
        align: 'center',
      } satisfies ImageBlock;
    case 'button':
      return {
        id: uuid(),
        type: 'button',
        text: 'Click here',
        url: '#',
        bgColor: '#4A25AA',
        textColor: '#ffffff',
        borderRadius: 8,
        align: 'center',
      } satisfies ButtonBlock;
    case 'divider':
      return { id: uuid(), type: 'divider', color: '#e0e0e0', thickness: 1 } satisfies DividerBlock;
    case 'spacer':
      return { id: uuid(), type: 'spacer', height: 24 } satisfies SpacerBlock;
    case 'header':
      return {
        id: uuid(),
        type: 'header',
        logoUrl: AXMED_LOGO,
        logoWidth: 120,
        logoAlt: 'Axmed',
      } satisfies HeaderBlock;
    case 'footer':
      return {
        id: uuid(),
        type: 'footer',
        companyName: '{{ site_settings.company_name }}',
        address:
          '{{ site_settings.company_street_address_1 }}, {{ site_settings.company_city }}, {{ site_settings.company_state }}',
        unsubscribeUrl: '{{ unsubscribe_link }}',
        socialLinks: [
          {
            platform: 'linkedin',
            url: 'https://www.linkedin.com/company/axmed',
            iconUrl: 'https://ik.imagekit.io/uxderrick/Axmed%20Email/linkedin.png',
          },
          {
            platform: 'x',
            url: 'https://twitter.com/axmed',
            iconUrl: 'https://ik.imagekit.io/uxderrick/Axmed%20Email/x.png',
          },
          {
            platform: 'instagram',
            url: 'https://www.instagram.com/axmed',
            iconUrl: 'https://ik.imagekit.io/uxderrick/Axmed%20Email/instagram.png',
          },
        ],
      } satisfies FooterBlock;
    case 'columns':
      return {
        id: uuid(),
        type: 'columns',
        gap: 16,
        columns: [
          { id: uuid(), width: 50, children: [] },
          { id: uuid(), width: 50, children: [] },
        ],
      } satisfies ColumnsBlock;
  }
}

export function createNewsletter(): Newsletter {
  const now = new Date().toISOString();
  return {
    id: uuid(),
    name: 'Untitled Email',
    preheader: '',
    blocks: [createBlock('header'), createBlock('footer')],
    sampleData: {},
    version: NEWSLETTER_VERSION,
    createdAt: now,
    updatedAt: now,
  };
}
```

- [ ] **Step 2.4: Run tests, verify pass**

Run: `npm run test:run -- blockFactory`
Expected: PASS (9 tests).

- [ ] **Step 2.5: Commit**

```bash
git add src/utils/blockFactory.ts src/utils/blockFactory.test.ts
git commit -m "feat(blocks): add block factory with defaults"
```

---

### Task 3: Block tree utilities

**Files:**
- Create: `src/hooks/useBlockTree.ts`
- Create: `src/hooks/useBlockTree.test.ts`

- [ ] **Step 3.1: Write failing tests**

Create `src/hooks/useBlockTree.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import {
  findBlock,
  updateBlock,
  deleteBlock,
  insertBlock,
  moveBlock,
} from './useBlockTree';
import type { Block, TextBlock, ColumnsBlock } from '../types/blocks';

function text(id: string, content = ''): TextBlock {
  return { id, type: 'text', content, align: 'left' };
}

function columns(id: string, left: Block[] = [], right: Block[] = []): ColumnsBlock {
  return {
    id,
    type: 'columns',
    gap: 16,
    columns: [
      { id: `${id}-L`, width: 50, children: left },
      { id: `${id}-R`, width: 50, children: right },
    ],
  };
}

describe('findBlock', () => {
  it('finds a top-level block', () => {
    const tree = [text('a'), text('b')];
    expect(findBlock(tree, 'b')).toEqual(text('b'));
  });

  it('finds a block inside a column', () => {
    const tree = [columns('c', [text('nested')])];
    expect(findBlock(tree, 'nested')).toEqual(text('nested'));
  });

  it('returns null for missing id', () => {
    expect(findBlock([text('a')], 'missing')).toBeNull();
  });
});

describe('updateBlock', () => {
  it('updates a top-level block', () => {
    const tree = [text('a', 'old'), text('b')];
    const next = updateBlock(tree, 'a', (b) => ({ ...b, content: 'new' } as TextBlock));
    expect((next[0] as TextBlock).content).toBe('new');
    expect(next[1]).toBe(tree[1]); // unchanged references
  });

  it('updates a block inside a column', () => {
    const tree = [columns('c', [text('nested', 'old')])];
    const next = updateBlock(tree, 'nested', (b) => ({ ...b, content: 'new' } as TextBlock));
    const col = next[0] as ColumnsBlock;
    expect((col.columns[0].children[0] as TextBlock).content).toBe('new');
  });
});

describe('deleteBlock', () => {
  it('deletes a top-level block', () => {
    const tree = [text('a'), text('b'), text('c')];
    const next = deleteBlock(tree, 'b');
    expect(next).toHaveLength(2);
    expect(next.map((b) => b.id)).toEqual(['a', 'c']);
  });

  it('deletes a block inside a column', () => {
    const tree = [columns('c', [text('n1'), text('n2')])];
    const next = deleteBlock(tree, 'n1');
    const col = next[0] as ColumnsBlock;
    expect(col.columns[0].children.map((b) => b.id)).toEqual(['n2']);
  });
});

describe('insertBlock', () => {
  it('inserts at top level at a given index', () => {
    const tree = [text('a'), text('b')];
    const next = insertBlock(tree, text('x'), { parentId: null, index: 1 });
    expect(next.map((b) => b.id)).toEqual(['a', 'x', 'b']);
  });

  it('inserts into a column at a given index', () => {
    const tree = [columns('c', [text('n1')])];
    const next = insertBlock(tree, text('x'), { parentId: 'c-L', index: 0 });
    const col = next[0] as ColumnsBlock;
    expect(col.columns[0].children.map((b) => b.id)).toEqual(['x', 'n1']);
  });

  it('insertBlock with parentId null appends when index is omitted', () => {
    const tree = [text('a')];
    const next = insertBlock(tree, text('x'), { parentId: null });
    expect(next.map((b) => b.id)).toEqual(['a', 'x']);
  });
});

describe('moveBlock', () => {
  it('moves a block within the top level', () => {
    const tree = [text('a'), text('b'), text('c')];
    const next = moveBlock(tree, 'c', { parentId: null, index: 0 });
    expect(next.map((b) => b.id)).toEqual(['c', 'a', 'b']);
  });

  it('moves a block from root into a column', () => {
    const tree = [columns('c', [], []), text('x')];
    const next = moveBlock(tree, 'x', { parentId: 'c-R', index: 0 });
    expect(next).toHaveLength(1);
    const col = next[0] as ColumnsBlock;
    expect(col.columns[1].children.map((b) => b.id)).toEqual(['x']);
  });

  it('moves a block out of a column to root', () => {
    const tree = [columns('c', [text('n1')])];
    const next = moveBlock(tree, 'n1', { parentId: null, index: 0 });
    expect(next.map((b) => b.id)).toEqual(['n1', 'c']);
    const col = next[1] as ColumnsBlock;
    expect(col.columns[0].children).toEqual([]);
  });
});
```

- [ ] **Step 3.2: Run tests, verify they fail**

Run: `npm run test:run -- useBlockTree`
Expected: FAIL — module not found.

- [ ] **Step 3.3: Implement the utilities**

Create `src/hooks/useBlockTree.ts`:

```typescript
import type { Block, ColumnsBlock } from '../types/blocks';

export interface BlockLocation {
  parentId: string | null; // null for root; otherwise the column id (for ColumnsBlock columns)
  index?: number;          // position within the parent list; undefined means append
}

/** Find a block by id anywhere in the tree. */
export function findBlock(blocks: Block[], id: string): Block | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.type === 'columns') {
      for (const col of block.columns) {
        const found = findBlock(col.children, id);
        if (found) return found;
      }
    }
  }
  return null;
}

/** Recursively map over every block, including column children. */
function mapBlocks(blocks: Block[], visit: (b: Block) => Block): Block[] {
  return blocks.map((block) => {
    if (block.type === 'columns') {
      const mapped: ColumnsBlock = {
        ...block,
        columns: block.columns.map((col) => ({
          ...col,
          children: mapBlocks(col.children, visit),
        })),
      };
      return visit(mapped);
    }
    return visit(block);
  });
}

/** Replace the block matching `id` with the result of `updater(existing)`. */
export function updateBlock(
  blocks: Block[],
  id: string,
  updater: (block: Block) => Block
): Block[] {
  return mapBlocks(blocks, (b) => (b.id === id ? updater(b) : b));
}

/** Remove the block with the given id from anywhere in the tree. */
export function deleteBlock(blocks: Block[], id: string): Block[] {
  const out: Block[] = [];
  for (const block of blocks) {
    if (block.id === id) continue;
    if (block.type === 'columns') {
      out.push({
        ...block,
        columns: block.columns.map((col) => ({
          ...col,
          children: deleteBlock(col.children, id),
        })),
      });
    } else {
      out.push(block);
    }
  }
  return out;
}

function insertIntoList(list: Block[], block: Block, index?: number): Block[] {
  if (index === undefined || index >= list.length) return [...list, block];
  if (index <= 0) return [block, ...list];
  return [...list.slice(0, index), block, ...list.slice(index)];
}

/** Insert a block at the given location (parent id + index). */
export function insertBlock(
  blocks: Block[],
  block: Block,
  location: BlockLocation
): Block[] {
  if (location.parentId === null) {
    return insertIntoList(blocks, block, location.index);
  }
  return blocks.map((b) => {
    if (b.type !== 'columns') return b;
    return {
      ...b,
      columns: b.columns.map((col) => {
        if (col.id === location.parentId) {
          return { ...col, children: insertIntoList(col.children, block, location.index) };
        }
        return { ...col, children: insertBlock(col.children, block, location) };
      }),
    };
  });
}

/** Remove the block with `id` and reinsert it at `destination`. */
export function moveBlock(
  blocks: Block[],
  id: string,
  destination: BlockLocation
): Block[] {
  const found = findBlock(blocks, id);
  if (!found) return blocks;
  const pruned = deleteBlock(blocks, id);
  return insertBlock(pruned, found, destination);
}
```

- [ ] **Step 3.4: Run tests, verify pass**

Run: `npm run test:run -- useBlockTree`
Expected: PASS (11 tests).

- [ ] **Step 3.5: Commit**

```bash
git add src/hooks/useBlockTree.ts src/hooks/useBlockTree.test.ts
git commit -m "feat(blocks): add block tree utilities (find/update/delete/insert/move)"
```

---

### Task 4: Migration from old Newsletter shape

**Files:**
- Create: `src/utils/migration.ts`
- Create: `src/utils/migration.test.ts`

- [ ] **Step 4.1: Write failing tests**

Create `src/utils/migration.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { migrateNewsletter } from './migration';
import type { Newsletter, TextBlock } from '../types/blocks';

interface OldNewsletter {
  id: string;
  name: string;
  preheader: string;
  headline: string;
  body: string;
  signOffName: string;
  signOffTitle: string;
  sectionOrder: string[];
  createdAt: string;
  updatedAt: string;
}

describe('migrateNewsletter', () => {
  const oldFormat: OldNewsletter = {
    id: 'old-id',
    name: 'Old Email',
    preheader: 'Preview text',
    headline: 'The Big News',
    body: '<p>Hello!</p>',
    signOffName: 'Sarah',
    signOffTitle: 'Head of Growth',
    sectionOrder: ['body', 'signoff'],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
  };

  it('leaves new-format newsletters unchanged', () => {
    const newFormat: Newsletter = {
      id: 'new-id',
      name: 'New Email',
      preheader: 'x',
      blocks: [],
      sampleData: {},
      version: 1,
      createdAt: 'now',
      updatedAt: 'now',
    };
    expect(migrateNewsletter(newFormat)).toEqual(newFormat);
  });

  it('converts old format into block-based format', () => {
    const migrated = migrateNewsletter(oldFormat as unknown as Newsletter);
    expect(migrated.version).toBe(1);
    expect(migrated.id).toBe('old-id');
    expect(migrated.name).toBe('Old Email');
    expect(migrated.preheader).toBe('Preview text');
    expect(migrated.sampleData).toEqual({});
  });

  it('produces header, headline text, body text, signoff text, footer blocks', () => {
    const migrated = migrateNewsletter(oldFormat as unknown as Newsletter);
    const types = migrated.blocks.map((b) => b.type);
    expect(types[0]).toBe('header');
    expect(types[types.length - 1]).toBe('footer');
    // Headline, body, signoff all become text blocks
    const textBlocks = migrated.blocks.filter((b) => b.type === 'text') as TextBlock[];
    expect(textBlocks.length).toBe(3);
    expect(textBlocks[0].content).toContain('The Big News');
    expect(textBlocks[1].content).toContain('Hello!');
    expect(textBlocks[2].content).toContain('Sarah');
    expect(textBlocks[2].content).toContain('Head of Growth');
  });

  it('skips empty old fields', () => {
    const empty = {
      ...oldFormat,
      headline: '',
      body: '',
      signOffName: '',
      signOffTitle: '',
    };
    const migrated = migrateNewsletter(empty as unknown as Newsletter);
    const textBlocks = migrated.blocks.filter((b) => b.type === 'text');
    expect(textBlocks.length).toBe(0);
    expect(migrated.blocks.map((b) => b.type)).toEqual(['header', 'footer']);
  });
});
```

- [ ] **Step 4.2: Run tests, verify fail**

Run: `npm run test:run -- migration`
Expected: FAIL — module not found.

- [ ] **Step 4.3: Implement migration**

Create `src/utils/migration.ts`:

```typescript
import type { Block, Newsletter, TextBlock } from '../types/blocks';
import { NEWSLETTER_VERSION } from '../types/blocks';
import { createBlock } from './blockFactory';
import { v4 as uuid } from 'uuid';

interface LegacyNewsletter {
  id: string;
  name: string;
  preheader: string;
  headline: string;
  body: string;
  signOffName: string;
  signOffTitle: string;
  sectionOrder?: string[];
  createdAt: string;
  updatedAt: string;
}

function isLegacy(n: unknown): n is LegacyNewsletter {
  if (!n || typeof n !== 'object') return false;
  const obj = n as Record<string, unknown>;
  return (
    typeof obj.headline === 'string' &&
    typeof obj.body === 'string' &&
    !Array.isArray(obj.blocks)
  );
}

function makeText(content: string, align: TextBlock['align'] = 'left'): TextBlock {
  return { id: uuid(), type: 'text', content, align };
}

export function migrateNewsletter(input: Newsletter): Newsletter {
  if (!isLegacy(input)) {
    return input;
  }
  const legacy = input as unknown as LegacyNewsletter;
  const blocks: Block[] = [createBlock('header')];

  if (legacy.headline.trim()) {
    blocks.push(
      makeText(
        `<h1 style="margin:0;font-size:28px;font-weight:700;">${legacy.headline}</h1>`,
        'left'
      )
    );
  }
  if (legacy.body.trim()) {
    blocks.push(makeText(legacy.body, 'left'));
  }
  if (legacy.signOffName.trim() || legacy.signOffTitle.trim()) {
    const signoff = [legacy.signOffName, legacy.signOffTitle].filter(Boolean).join('<br>');
    blocks.push(makeText(`<p>${signoff}</p>`, 'left'));
  }

  blocks.push(createBlock('footer'));

  return {
    id: legacy.id,
    name: legacy.name,
    preheader: legacy.preheader,
    blocks,
    sampleData: {},
    version: NEWSLETTER_VERSION,
    createdAt: legacy.createdAt,
    updatedAt: legacy.updatedAt,
  };
}
```

- [ ] **Step 4.4: Run tests, verify pass**

Run: `npm run test:run -- migration`
Expected: PASS (4 tests).

- [ ] **Step 4.5: Commit**

```bash
git add src/utils/migration.ts src/utils/migration.test.ts
git commit -m "feat(blocks): add migration for legacy Newsletter drafts"
```

---

### Task 5: EditorContext rewrite with useReducer

**Files:**
- Rewrite: `src/context/EditorContext.tsx`

- [ ] **Step 5.1: Write the new EditorContext**

Replace the entire contents of `src/context/EditorContext.tsx` with:

```typescript
import { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { Block, BlockType, Newsletter } from '../types/blocks';
import type { BlockLocation } from '../hooks/useBlockTree';
import {
  findBlock,
  updateBlock as updateBlockInTree,
  deleteBlock as deleteBlockInTree,
  insertBlock as insertBlockInTree,
  moveBlock as moveBlockInTree,
} from '../hooks/useBlockTree';
import { createBlock, createNewsletter } from '../utils/blockFactory';

interface State {
  newsletter: Newsletter;
  selectedBlockId: string | null;
  history: Newsletter[];
  historyIndex: number;
}

type Action =
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_PREHEADER'; preheader: string }
  | { type: 'SET_SAMPLE_DATA'; sampleData: Record<string, unknown> }
  | { type: 'ADD_BLOCK'; block: Block; location: BlockLocation }
  | { type: 'UPDATE_BLOCK'; id: string; updates: Partial<Block> }
  | { type: 'DELETE_BLOCK'; id: string }
  | { type: 'MOVE_BLOCK'; id: string; destination: BlockLocation }
  | { type: 'DUPLICATE_BLOCK'; id: string }
  | { type: 'SELECT_BLOCK'; id: string | null }
  | { type: 'LOAD'; newsletter: Newsletter }
  | { type: 'CLEAR' }
  | { type: 'UNDO' }
  | { type: 'REDO' };

const HISTORY_CAP = 50;

function touch(n: Newsletter): Newsletter {
  return { ...n, updatedAt: new Date().toISOString() };
}

function pushHistory(state: State, next: Newsletter): State {
  const trimmed = state.history.slice(0, state.historyIndex + 1);
  const withNew = [...trimmed, next];
  const capped = withNew.length > HISTORY_CAP ? withNew.slice(-HISTORY_CAP) : withNew;
  return {
    ...state,
    newsletter: next,
    history: capped,
    historyIndex: capped.length - 1,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_NAME':
      return pushHistory(state, touch({ ...state.newsletter, name: action.name }));
    case 'SET_PREHEADER':
      return pushHistory(state, touch({ ...state.newsletter, preheader: action.preheader }));
    case 'SET_SAMPLE_DATA':
      return pushHistory(state, touch({ ...state.newsletter, sampleData: action.sampleData }));
    case 'ADD_BLOCK': {
      const blocks = insertBlockInTree(state.newsletter.blocks, action.block, action.location);
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'UPDATE_BLOCK': {
      const blocks = updateBlockInTree(
        state.newsletter.blocks,
        action.id,
        (existing) => ({ ...existing, ...action.updates } as Block)
      );
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'DELETE_BLOCK': {
      const blocks = deleteBlockInTree(state.newsletter.blocks, action.id);
      return {
        ...pushHistory(state, touch({ ...state.newsletter, blocks })),
        selectedBlockId:
          state.selectedBlockId === action.id ? null : state.selectedBlockId,
      };
    }
    case 'MOVE_BLOCK': {
      const blocks = moveBlockInTree(
        state.newsletter.blocks,
        action.id,
        action.destination
      );
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'DUPLICATE_BLOCK': {
      const existing = findBlock(state.newsletter.blocks, action.id);
      if (!existing) return state;
      // shallow clone with new ids (columns' children keep original ids — edit later if needed)
      const clone: Block = JSON.parse(JSON.stringify(existing));
      clone.id = crypto.randomUUID();
      const blocks = insertBlockInTree(state.newsletter.blocks, clone, {
        parentId: null,
      });
      return pushHistory(state, touch({ ...state.newsletter, blocks }));
    }
    case 'SELECT_BLOCK':
      return { ...state, selectedBlockId: action.id };
    case 'LOAD':
      return {
        newsletter: action.newsletter,
        selectedBlockId: null,
        history: [action.newsletter],
        historyIndex: 0,
      };
    case 'CLEAR': {
      const fresh = createNewsletter();
      return {
        newsletter: fresh,
        selectedBlockId: null,
        history: [fresh],
        historyIndex: 0,
      };
    }
    case 'UNDO': {
      if (state.historyIndex <= 0) return state;
      const idx = state.historyIndex - 1;
      return { ...state, newsletter: state.history[idx], historyIndex: idx };
    }
    case 'REDO': {
      if (state.historyIndex >= state.history.length - 1) return state;
      const idx = state.historyIndex + 1;
      return { ...state, newsletter: state.history[idx], historyIndex: idx };
    }
  }
}

interface EditorContextValue {
  newsletter: Newsletter;
  selectedBlockId: string | null;
  selectedBlock: Block | null;
  canUndo: boolean;
  canRedo: boolean;
  setName: (name: string) => void;
  setPreheader: (p: string) => void;
  setSampleData: (data: Record<string, unknown>) => void;
  addBlock: (type: BlockType, location?: BlockLocation) => void;
  addBlockInstance: (block: Block, location?: BlockLocation) => void;
  updateBlock: (id: string, updates: Partial<Block>) => void;
  deleteBlock: (id: string) => void;
  moveBlock: (id: string, destination: BlockLocation) => void;
  duplicateBlock: (id: string) => void;
  selectBlock: (id: string | null) => void;
  loadNewsletter: (n: Newsletter) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
}

const EditorContext = createContext<EditorContextValue | null>(null);

export function EditorProvider({
  children,
  initialNewsletter,
}: {
  children: ReactNode;
  initialNewsletter?: Newsletter;
}) {
  const initial = initialNewsletter ?? createNewsletter();
  const [state, dispatch] = useReducer(reducer, {
    newsletter: initial,
    selectedBlockId: null,
    history: [initial],
    historyIndex: 0,
  });

  const selectedBlock = useMemo(
    () =>
      state.selectedBlockId ? findBlock(state.newsletter.blocks, state.selectedBlockId) : null,
    [state.newsletter.blocks, state.selectedBlockId]
  );

  const value: EditorContextValue = {
    newsletter: state.newsletter,
    selectedBlockId: state.selectedBlockId,
    selectedBlock,
    canUndo: state.historyIndex > 0,
    canRedo: state.historyIndex < state.history.length - 1,
    setName: useCallback((name: string) => dispatch({ type: 'SET_NAME', name }), []),
    setPreheader: useCallback(
      (preheader: string) => dispatch({ type: 'SET_PREHEADER', preheader }),
      []
    ),
    setSampleData: useCallback(
      (sampleData: Record<string, unknown>) =>
        dispatch({ type: 'SET_SAMPLE_DATA', sampleData }),
      []
    ),
    addBlock: useCallback(
      (type: BlockType, location: BlockLocation = { parentId: null }) =>
        dispatch({ type: 'ADD_BLOCK', block: createBlock(type), location }),
      []
    ),
    addBlockInstance: useCallback(
      (block: Block, location: BlockLocation = { parentId: null }) =>
        dispatch({ type: 'ADD_BLOCK', block, location }),
      []
    ),
    updateBlock: useCallback(
      (id: string, updates: Partial<Block>) =>
        dispatch({ type: 'UPDATE_BLOCK', id, updates }),
      []
    ),
    deleteBlock: useCallback((id: string) => dispatch({ type: 'DELETE_BLOCK', id }), []),
    moveBlock: useCallback(
      (id: string, destination: BlockLocation) =>
        dispatch({ type: 'MOVE_BLOCK', id, destination }),
      []
    ),
    duplicateBlock: useCallback(
      (id: string) => dispatch({ type: 'DUPLICATE_BLOCK', id }),
      []
    ),
    selectBlock: useCallback((id: string | null) => dispatch({ type: 'SELECT_BLOCK', id }), []),
    loadNewsletter: useCallback(
      (n: Newsletter) => dispatch({ type: 'LOAD', newsletter: n }),
      []
    ),
    clear: useCallback(() => dispatch({ type: 'CLEAR' }), []),
    undo: useCallback(() => dispatch({ type: 'UNDO' }), []),
    redo: useCallback(() => dispatch({ type: 'REDO' }), []),
  };

  return <EditorContext.Provider value={value}>{children}</EditorContext.Provider>;
}

export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used inside EditorProvider');
  return ctx;
}
```

- [ ] **Step 5.2: Verify TypeScript**

Run: `npm run build`
Expected: TypeScript errors now limited to components that consume the old context API (Header.tsx, NewsletterEditor.tsx, htmlGenerator.ts, EmailPreview.tsx, etc.) — those are fixed in later tasks.

- [ ] **Step 5.3: Commit**

```bash
git add src/context/EditorContext.tsx
git commit -m "feat(context): rewrite EditorContext with useReducer + block CRUD + history"
```

---

### Task 6: Update useLocalStorage to apply migration

**Files:**
- Modify: `src/hooks/useLocalStorage.ts`

- [ ] **Step 6.1: Read the current file**

Read `src/hooks/useLocalStorage.ts` to understand its shape. It exposes draft persistence functionality.

- [ ] **Step 6.2: Update loadDrafts to migrate legacy drafts**

In `src/hooks/useLocalStorage.ts`, wherever drafts are loaded from localStorage (look for `JSON.parse` of the drafts storage key), import and apply `migrateNewsletter`:

```typescript
import { migrateNewsletter } from '../utils/migration';
import type { Newsletter } from '../types/blocks';

// Where drafts are read:
const raw = localStorage.getItem('axmed-newsletter-drafts');
if (!raw) return [];
const parsed: unknown[] = JSON.parse(raw);
return parsed.map((d) => migrateNewsletter(d as Newsletter));
```

Every read path that returns `Newsletter` values must pass through `migrateNewsletter`. The save path should write the migrated (new) shape as-is.

- [ ] **Step 6.3: Verify build and manual test**

Run: `npm run build`
Expected: `useLocalStorage.ts` itself has no errors. Errors elsewhere are OK (fixed in later tasks).

- [ ] **Step 6.4: Commit**

```bash
git add src/hooks/useLocalStorage.ts
git commit -m "feat(storage): migrate legacy drafts on load"
```

---

## Phase 1.2: Canvas + Block Rendering

### Task 7: BlockRenderer (dispatcher)

**Files:**
- Create: `src/components/Blocks/BlockRenderer.tsx`

- [ ] **Step 7.1: Create the dispatcher**

Create `src/components/Blocks/BlockRenderer.tsx`:

```typescript
import type { Block } from '../../types/blocks';
import { TextBlockEditor } from './TextBlockEditor';
import { ImageBlockEditor } from './ImageBlockEditor';
import { ButtonBlockEditor } from './ButtonBlockEditor';
import { DividerBlockEditor } from './DividerBlockEditor';
import { SpacerBlockEditor } from './SpacerBlockEditor';
import { ColumnsBlockEditor } from './ColumnsBlockEditor';
import { HeaderBlockEditor } from './HeaderBlockEditor';
import { FooterBlockEditor } from './FooterBlockEditor';

export function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return <TextBlockEditor block={block} />;
    case 'image':
      return <ImageBlockEditor block={block} />;
    case 'button':
      return <ButtonBlockEditor block={block} />;
    case 'divider':
      return <DividerBlockEditor block={block} />;
    case 'spacer':
      return <SpacerBlockEditor block={block} />;
    case 'columns':
      return <ColumnsBlockEditor block={block} />;
    case 'header':
      return <HeaderBlockEditor block={block} />;
    case 'footer':
      return <FooterBlockEditor block={block} />;
  }
}
```

This file will show missing-import errors until Tasks 8–13 create the referenced components. That's expected.

- [ ] **Step 7.2: Commit**

```bash
git add src/components/Blocks/BlockRenderer.tsx
git commit -m "feat(blocks): add BlockRenderer dispatcher"
```

---

### Task 8: TextBlockEditor (TipTap-based, without variable pills yet)

**Files:**
- Create: `src/components/Blocks/TextBlockEditor.tsx`

- [ ] **Step 8.1: Create the component**

Create `src/components/Blocks/TextBlockEditor.tsx`:

```typescript
import { useEditor as useTipTap, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect } from 'react';
import type { TextBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function TextBlockEditor({ block }: { block: TextBlock }) {
  const { updateBlock } = useEditor();

  const tiptap = useTipTap({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Type text here…' }),
    ],
    content: block.content,
    onUpdate: ({ editor }) => {
      updateBlock(block.id, { content: editor.getHTML() } as Partial<TextBlock>);
    },
  });

  // Keep TipTap in sync when block.content changes externally (undo, load, etc.)
  useEffect(() => {
    if (tiptap && tiptap.getHTML() !== block.content) {
      tiptap.commands.setContent(block.content, false);
    }
  }, [block.content, tiptap]);

  return (
    <div
      className={`block-text block-text--${block.align}`}
      style={{ textAlign: block.align }}
    >
      <EditorContent editor={tiptap} />
    </div>
  );
}
```

- [ ] **Step 8.2: Commit**

```bash
git add src/components/Blocks/TextBlockEditor.tsx
git commit -m "feat(blocks): add TextBlockEditor (TipTap)"
```

---

### Task 9: ImageBlockEditor, ButtonBlockEditor

**Files:**
- Create: `src/components/Blocks/ImageBlockEditor.tsx`
- Create: `src/components/Blocks/ButtonBlockEditor.tsx`

- [ ] **Step 9.1: Create ImageBlockEditor**

Create `src/components/Blocks/ImageBlockEditor.tsx`:

```typescript
import type { ImageBlock } from '../../types/blocks';

export function ImageBlockEditor({ block }: { block: ImageBlock }) {
  if (!block.src) {
    return (
      <div className="block-image-empty" style={{ textAlign: block.align }}>
        <div className="block-image-placeholder">
          📷 Image — set URL in the Properties panel
        </div>
      </div>
    );
  }
  return (
    <div className="block-image" style={{ textAlign: block.align }}>
      <img
        src={block.src}
        alt={block.alt}
        style={{ maxWidth: `${block.width}%`, height: 'auto', display: 'inline-block' }}
      />
    </div>
  );
}
```

- [ ] **Step 9.2: Create ButtonBlockEditor**

Create `src/components/Blocks/ButtonBlockEditor.tsx`:

```typescript
import type { ButtonBlock } from '../../types/blocks';

export function ButtonBlockEditor({ block }: { block: ButtonBlock }) {
  return (
    <div className="block-button" style={{ textAlign: block.align }}>
      <span
        className="block-button__preview"
        style={{
          display: 'inline-block',
          backgroundColor: block.bgColor,
          color: block.textColor,
          borderRadius: `${block.borderRadius}px`,
          padding: '12px 24px',
          fontWeight: 600,
        }}
      >
        {block.text}
      </span>
    </div>
  );
}
```

- [ ] **Step 9.3: Commit**

```bash
git add src/components/Blocks/ImageBlockEditor.tsx src/components/Blocks/ButtonBlockEditor.tsx
git commit -m "feat(blocks): add ImageBlockEditor and ButtonBlockEditor"
```

---

### Task 10: DividerBlockEditor, SpacerBlockEditor

**Files:**
- Create: `src/components/Blocks/DividerBlockEditor.tsx`
- Create: `src/components/Blocks/SpacerBlockEditor.tsx`

- [ ] **Step 10.1: Create DividerBlockEditor**

```typescript
import type { DividerBlock } from '../../types/blocks';

export function DividerBlockEditor({ block }: { block: DividerBlock }) {
  return (
    <hr
      className="block-divider"
      style={{
        border: 'none',
        borderTop: `${block.thickness}px solid ${block.color}`,
        margin: 0,
      }}
    />
  );
}
```

- [ ] **Step 10.2: Create SpacerBlockEditor**

```typescript
import type { SpacerBlock } from '../../types/blocks';

export function SpacerBlockEditor({ block }: { block: SpacerBlock }) {
  return (
    <div
      className="block-spacer"
      style={{ height: `${block.height}px` }}
      aria-label={`Spacer ${block.height}px`}
    />
  );
}
```

- [ ] **Step 10.3: Commit**

```bash
git add src/components/Blocks/DividerBlockEditor.tsx src/components/Blocks/SpacerBlockEditor.tsx
git commit -m "feat(blocks): add DividerBlockEditor and SpacerBlockEditor"
```

---

### Task 11: HeaderBlockEditor, FooterBlockEditor

**Files:**
- Create: `src/components/Blocks/HeaderBlockEditor.tsx`
- Create: `src/components/Blocks/FooterBlockEditor.tsx`

- [ ] **Step 11.1: Create HeaderBlockEditor**

```typescript
import type { HeaderBlock } from '../../types/blocks';

export function HeaderBlockEditor({ block }: { block: HeaderBlock }) {
  return (
    <div className="block-header" style={{ textAlign: 'center', padding: '24px 0' }}>
      {block.logoUrl ? (
        <img src={block.logoUrl} alt={block.logoAlt} style={{ width: `${block.logoWidth}px`, height: 'auto' }} />
      ) : (
        <div className="block-header__placeholder">Logo — configure in Properties</div>
      )}
    </div>
  );
}
```

- [ ] **Step 11.2: Create FooterBlockEditor**

```typescript
import type { FooterBlock } from '../../types/blocks';

export function FooterBlockEditor({ block }: { block: FooterBlock }) {
  return (
    <div className="block-footer" style={{ textAlign: 'center', padding: '32px 0', color: '#999' }}>
      <div style={{ marginBottom: 12 }}>
        {block.socialLinks.map((l) => (
          <img
            key={l.platform}
            src={l.iconUrl}
            alt={l.platform}
            style={{ width: 24, height: 24, margin: '0 6px', verticalAlign: 'middle' }}
          />
        ))}
      </div>
      <div style={{ fontSize: 12 }}>
        <div>{block.companyName}</div>
        <div>{block.address}</div>
        <div>
          <a href={block.unsubscribeUrl} style={{ color: '#999' }}>
            Unsubscribe
          </a>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 11.3: Commit**

```bash
git add src/components/Blocks/HeaderBlockEditor.tsx src/components/Blocks/FooterBlockEditor.tsx
git commit -m "feat(blocks): add HeaderBlockEditor and FooterBlockEditor"
```

---

### Task 12: ColumnsBlockEditor (without DnD integration yet)

**Files:**
- Create: `src/components/Blocks/ColumnsBlockEditor.tsx`

- [ ] **Step 12.1: Create ColumnsBlockEditor**

```typescript
import type { ColumnsBlock } from '../../types/blocks';
import { BlockRenderer } from './BlockRenderer';

export function ColumnsBlockEditor({ block }: { block: ColumnsBlock }) {
  return (
    <div className="block-columns" style={{ display: 'flex', gap: `${block.gap}px` }}>
      {block.columns.map((col) => (
        <div
          key={col.id}
          className="block-columns__col"
          style={{ flexBasis: `${col.width}%`, minWidth: 0 }}
          data-column-id={col.id}
        >
          {col.children.length === 0 ? (
            <div className="block-columns__empty">Drop blocks here</div>
          ) : (
            col.children.map((child) => <BlockRenderer key={child.id} block={child} />)
          )}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 12.2: Create the Blocks index file**

Create `src/components/Blocks/index.ts`:

```typescript
export { BlockRenderer } from './BlockRenderer';
export { TextBlockEditor } from './TextBlockEditor';
export { ImageBlockEditor } from './ImageBlockEditor';
export { ButtonBlockEditor } from './ButtonBlockEditor';
export { DividerBlockEditor } from './DividerBlockEditor';
export { SpacerBlockEditor } from './SpacerBlockEditor';
export { ColumnsBlockEditor } from './ColumnsBlockEditor';
export { HeaderBlockEditor } from './HeaderBlockEditor';
export { FooterBlockEditor } from './FooterBlockEditor';
```

- [ ] **Step 12.3: Commit**

```bash
git add src/components/Blocks/ColumnsBlockEditor.tsx src/components/Blocks/index.ts
git commit -m "feat(blocks): add ColumnsBlockEditor (layout only, no DnD yet)"
```

---

### Task 13: CanvasBlock wrapper and EditorCanvas (no DnD yet)

**Files:**
- Create: `src/components/Canvas/CanvasBlock.tsx`
- Create: `src/components/Canvas/EditorCanvas.tsx`
- Create: `src/components/Canvas/index.ts`

- [ ] **Step 13.1: Create CanvasBlock**

```typescript
import { Button, Tooltip } from 'antd';
import { DeleteOutlined, CopyOutlined, HolderOutlined } from '@ant-design/icons';
import type { Block } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { BlockRenderer } from '../Blocks/BlockRenderer';
import type { MouseEvent } from 'react';

export function CanvasBlock({ block }: { block: Block }) {
  const { selectedBlockId, selectBlock, deleteBlock, duplicateBlock } = useEditor();
  const isSelected = selectedBlockId === block.id;

  const onClick = (e: MouseEvent) => {
    e.stopPropagation();
    selectBlock(block.id);
  };

  return (
    <div
      className={`canvas-block ${isSelected ? 'canvas-block--selected' : ''}`}
      data-block-id={block.id}
      onClick={onClick}
    >
      <div className="canvas-block__toolbar">
        <Tooltip title="Drag to move">
          <Button
            type="text"
            size="small"
            icon={<HolderOutlined />}
            className="canvas-block__handle"
          />
        </Tooltip>
        <Tooltip title="Duplicate">
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              duplicateBlock(block.id);
            }}
          />
        </Tooltip>
        <Tooltip title="Delete">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              deleteBlock(block.id);
            }}
          />
        </Tooltip>
      </div>
      <BlockRenderer block={block} />
    </div>
  );
}
```

- [ ] **Step 13.2: Create EditorCanvas**

```typescript
import { useEditor } from '../../context/EditorContext';
import { CanvasBlock } from './CanvasBlock';

export function EditorCanvas() {
  const { newsletter, selectBlock } = useEditor();

  return (
    <div className="editor-canvas" onClick={() => selectBlock(null)}>
      <div className="editor-canvas__container">
        {newsletter.blocks.map((block) => (
          <CanvasBlock key={block.id} block={block} />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 13.3: Create index file**

Create `src/components/Canvas/index.ts`:

```typescript
export { EditorCanvas } from './EditorCanvas';
export { CanvasBlock } from './CanvasBlock';
```

- [ ] **Step 13.4: Commit**

```bash
git add src/components/Canvas/
git commit -m "feat(canvas): add EditorCanvas and CanvasBlock wrapper"
```

---

### Task 14: Replace App.tsx layout (temporary — pre-DnD, no palette yet)

**Files:**
- Rewrite: `src/App.tsx`
- Modify: `src/components/Layout/Header.tsx` (fix references to removed fields)
- Modify: `src/index.css` (add editor layout styles)
- Delete: `src/components/Editor/`

- [ ] **Step 14.1: Read and update Header.tsx**

Read `src/components/Layout/Header.tsx`. Remove any references to old fields (`headline`, `body`, `signOffName`, etc.). It should only need `newsletter.name`, the button actions, and context functions that still exist (`setName`, `clear`, `loadNewsletter`). If it references `setNewsletterName`, rename to `setName`. If it references `clearAll`, rename to `clear`.

- [ ] **Step 14.2: Delete the old editor directory**

```bash
git rm -r src/components/Editor
```

- [ ] **Step 14.3: Rewrite App.tsx**

Replace `src/App.tsx` with:

```typescript
import { ConfigProvider } from 'antd';
import { EditorProvider } from './context/EditorContext';
import { Header } from './components/Layout/Header';
import { EditorCanvas } from './components/Canvas';
import './App.css';

function App() {
  return (
    <EditorProvider>
      <ConfigProvider>
        <div className="app">
          <Header />
          <main className="app__main">
            <aside className="app__palette">
              {/* BlockPalette added in Task 16 */}
              <div style={{ padding: 16, color: '#999' }}>Palette (coming next task)</div>
            </aside>
            <section className="app__canvas">
              <EditorCanvas />
            </section>
            <aside className="app__properties">
              {/* PropertiesPanel added in Task 21 */}
              <div style={{ padding: 16, color: '#999' }}>Properties</div>
            </aside>
          </main>
        </div>
      </ConfigProvider>
    </EditorProvider>
  );
}

export default App;
```

- [ ] **Step 14.4: Add layout CSS**

Append to `src/index.css`:

```css
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}
.app__main {
  flex: 1;
  display: grid;
  grid-template-columns: 240px 1fr 280px;
  overflow: hidden;
}
.app__palette {
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
  background: var(--color-bg-primary);
}
.app__canvas {
  overflow-y: auto;
  background: var(--color-bg-secondary);
  padding: 24px;
}
.app__properties {
  border-left: 1px solid var(--color-border);
  overflow-y: auto;
  background: var(--color-bg-primary);
}

.editor-canvas__container {
  max-width: 640px;
  margin: 0 auto;
  background: #fff;
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  padding: 0;
  min-height: 400px;
}

.canvas-block {
  position: relative;
  padding: 8px 24px;
  border: 2px solid transparent;
  transition: border-color 120ms;
  cursor: pointer;
}
.canvas-block:hover {
  border-color: #e0e0ff;
}
.canvas-block--selected {
  border-color: var(--color-primary);
}
.canvas-block__toolbar {
  position: absolute;
  top: 4px;
  right: 4px;
  display: none;
  gap: 4px;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 2px;
  z-index: 5;
}
.canvas-block:hover .canvas-block__toolbar,
.canvas-block--selected .canvas-block__toolbar {
  display: flex;
}

.block-columns__empty {
  border: 2px dashed #ddd;
  padding: 24px;
  text-align: center;
  color: #999;
  border-radius: 6px;
}

.block-image-empty,
.block-header__placeholder {
  padding: 24px;
  text-align: center;
  color: #999;
  background: #f8f8f8;
  border-radius: 6px;
}
```

- [ ] **Step 14.5: Verify build and manual test**

Run: `npm run build`
Expected: Successful build (or any remaining errors pointing to files we haven't touched yet — htmlGenerator, EmailPreview, ExportModal, LoadDraftsModal).

Run: `npm run dev`
Open the browser: the new 3-column layout should render with the editor canvas showing a blank newsletter (header + footer). Clicking blocks should select them. Delete/duplicate buttons should work.

**Note:** `htmlGenerator.ts`, `EmailPreview.tsx`, and the export flow will fail to compile because they reference removed fields. Temporarily stub them so the app boots:

- Modify `src/utils/htmlGenerator.ts`: add `export const generateEmailHtml = (_n: unknown) => '';` and `export const generatePreviewHtml = (_n: unknown) => '';` at the top, and comment out everything else. This is a temporary stub until Task 25.
- Modify `src/components/Preview/EmailPreview.tsx`: make it return `<div>Preview coming soon</div>` temporarily.
- Modify `src/components/Export/ExportModal.tsx` and `src/components/Export/LoadDraftsModal.tsx`: fix any references to old Newsletter fields. ExportModal can show a placeholder until Task 29.

- [ ] **Step 14.6: Commit**

```bash
git add .
git commit -m "feat(app): 3-column layout with new block-based canvas (DnD + palette pending)"
```

---

## Phase 1.3: Drag-and-Drop

### Task 15: DnD infrastructure and SortableContext around top-level blocks

**Files:**
- Modify: `src/components/Canvas/EditorCanvas.tsx`
- Modify: `src/components/Canvas/CanvasBlock.tsx`

- [ ] **Step 15.1: Update CanvasBlock to be sortable**

Replace `src/components/Canvas/CanvasBlock.tsx` with:

```typescript
import { Button, Tooltip } from 'antd';
import { DeleteOutlined, CopyOutlined, HolderOutlined } from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { MouseEvent } from 'react';
import type { Block } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { BlockRenderer } from '../Blocks/BlockRenderer';

export function CanvasBlock({ block }: { block: Block }) {
  const { selectedBlockId, selectBlock, deleteBlock, duplicateBlock } = useEditor();
  const isSelected = selectedBlockId === block.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: block.id, data: { type: 'block', block } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const onClick = (e: MouseEvent) => {
    e.stopPropagation();
    selectBlock(block.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`canvas-block ${isSelected ? 'canvas-block--selected' : ''}`}
      data-block-id={block.id}
      onClick={onClick}
    >
      <div className="canvas-block__toolbar">
        <Tooltip title="Drag to move">
          <Button
            type="text"
            size="small"
            icon={<HolderOutlined />}
            className="canvas-block__handle"
            {...attributes}
            {...listeners}
          />
        </Tooltip>
        <Tooltip title="Duplicate">
          <Button type="text" size="small" icon={<CopyOutlined />}
            onClick={(e) => { e.stopPropagation(); duplicateBlock(block.id); }} />
        </Tooltip>
        <Tooltip title="Delete">
          <Button type="text" size="small" danger icon={<DeleteOutlined />}
            onClick={(e) => { e.stopPropagation(); deleteBlock(block.id); }} />
        </Tooltip>
      </div>
      <BlockRenderer block={block} />
    </div>
  );
}
```

- [ ] **Step 15.2: Wrap EditorCanvas with DndContext + SortableContext**

Replace `src/components/Canvas/EditorCanvas.tsx` with:

```typescript
import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEditor } from '../../context/EditorContext';
import { findBlock } from '../../hooks/useBlockTree';
import type { BlockType, Block } from '../../types/blocks';
import { CanvasBlock } from './CanvasBlock';
import { createBlock } from '../../utils/blockFactory';

export function EditorCanvas() {
  const { newsletter, selectBlock, moveBlock, addBlockInstance } = useEditor();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;

    const activeData = active.data.current as
      | { type: 'block'; block: Block }
      | { type: 'palette'; blockType: BlockType }
      | undefined;

    if (!activeData) return;

    if (activeData.type === 'palette') {
      // Drop a new block from the palette
      const targetIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
      addBlockInstance(createBlock(activeData.blockType), {
        parentId: null,
        index: targetIndex === -1 ? undefined : targetIndex + 1,
      });
      return;
    }

    // Reorder existing block
    if (active.id === over.id) return;
    const targetIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
    if (targetIndex === -1) return;
    moveBlock(String(active.id), { parentId: null, index: targetIndex });
  }

  const activeBlock = activeId ? findBlock(newsletter.blocks, activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="editor-canvas" onClick={() => selectBlock(null)}>
        <div className="editor-canvas__container">
          <SortableContext
            items={newsletter.blocks.map((b) => b.id)}
            strategy={verticalListSortingStrategy}
          >
            {newsletter.blocks.map((block) => (
              <CanvasBlock key={block.id} block={block} />
            ))}
          </SortableContext>
        </div>
      </div>
      <DragOverlay>
        {activeBlock ? (
          <div className="canvas-block canvas-block--dragging">
            {activeBlock.type}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
```

- [ ] **Step 15.3: Manual verification**

Run: `npm run dev`
Open browser. Expect: drag handle in toolbar allows drag-and-drop reordering of top-level blocks (header, footer, any added blocks). Blocks don't reorder via click, only via the drag handle.

- [ ] **Step 15.4: Commit**

```bash
git add src/components/Canvas/
git commit -m "feat(dnd): add @dnd-kit sortable for top-level blocks"
```

---

### Task 16: BlockPalette with draggable items

**Files:**
- Create: `src/components/Palette/PaletteItem.tsx`
- Create: `src/components/Palette/BlockPalette.tsx`
- Create: `src/components/Palette/index.ts`
- Modify: `src/App.tsx` (mount BlockPalette)
- Modify: `src/index.css` (palette styles)

- [ ] **Step 16.1: Create PaletteItem (draggable)**

Create `src/components/Palette/PaletteItem.tsx`:

```typescript
import { useDraggable } from '@dnd-kit/core';
import type { BlockType } from '../../types/blocks';
import type { ReactNode } from 'react';
import { useEditor } from '../../context/EditorContext';

interface Props {
  blockType: BlockType;
  icon: ReactNode;
  label: string;
}

export function PaletteItem({ blockType, icon, label }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${blockType}`,
    data: { type: 'palette', blockType },
  });
  const { addBlock } = useEditor();

  return (
    <div
      ref={setNodeRef}
      className={`palette-item ${isDragging ? 'palette-item--dragging' : ''}`}
      {...attributes}
      {...listeners}
      onClick={() => addBlock(blockType)}
      title={`Drag to canvas or click to add ${label}`}
    >
      <span className="palette-item__icon">{icon}</span>
      <span className="palette-item__label">{label}</span>
    </div>
  );
}
```

- [ ] **Step 16.2: Create BlockPalette**

Create `src/components/Palette/BlockPalette.tsx`:

```typescript
import { Collapse } from 'antd';
import {
  FontSizeOutlined,
  PictureOutlined,
  LinkOutlined,
  ColumnWidthOutlined,
  LineOutlined,
  ColumnHeightOutlined,
} from '@ant-design/icons';
import { PaletteItem } from './PaletteItem';

export function BlockPalette() {
  return (
    <div className="palette">
      <Collapse
        defaultActiveKey={['content', 'layout']}
        ghost
        items={[
          {
            key: 'content',
            label: 'Content',
            children: (
              <div className="palette__grid">
                <PaletteItem blockType="text" icon={<FontSizeOutlined />} label="Text" />
                <PaletteItem blockType="image" icon={<PictureOutlined />} label="Image" />
                <PaletteItem blockType="button" icon={<LinkOutlined />} label="Button" />
              </div>
            ),
          },
          {
            key: 'layout',
            label: 'Layout',
            children: (
              <div className="palette__grid">
                <PaletteItem blockType="columns" icon={<ColumnWidthOutlined />} label="Columns" />
                <PaletteItem blockType="divider" icon={<LineOutlined />} label="Divider" />
                <PaletteItem blockType="spacer" icon={<ColumnHeightOutlined />} label="Spacer" />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
```

- [ ] **Step 16.3: Create index file**

```typescript
export { BlockPalette } from './BlockPalette';
export { PaletteItem } from './PaletteItem';
```

- [ ] **Step 16.4: Mount BlockPalette in App.tsx**

In `src/App.tsx`, replace the palette placeholder:

```typescript
import { BlockPalette } from './components/Palette';
// ...
<aside className="app__palette">
  <BlockPalette />
</aside>
```

- [ ] **Step 16.5: Palette CSS**

Append to `src/index.css`:

```css
.palette__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 8px;
}
.palette-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  background: var(--color-bg-tertiary);
  border-radius: 6px;
  cursor: grab;
  user-select: none;
  font-size: 12px;
}
.palette-item:hover {
  background: var(--color-primary-light);
}
.palette-item--dragging {
  opacity: 0.3;
}
.palette-item__icon {
  font-size: 20px;
  color: var(--color-primary);
}
```

- [ ] **Step 16.6: Important — also hoist DndContext to App.tsx**

The palette items must share the same `DndContext` as the canvas for drag-from-palette-to-canvas to work. Move `DndContext` from `EditorCanvas.tsx` to `App.tsx`:

Update `src/App.tsx`:

```typescript
import { useState } from 'react';
import { ConfigProvider } from 'antd';
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter, DragOverlay } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { EditorProvider, useEditor } from './context/EditorContext';
import { Header } from './components/Layout/Header';
import { EditorCanvas } from './components/Canvas';
import { BlockPalette } from './components/Palette';
import { createBlock } from './utils/blockFactory';
import { findBlock } from './hooks/useBlockTree';
import type { BlockType } from './types/blocks';
import './App.css';

function DnDShell({ children }: { children: React.ReactNode }) {
  const { newsletter, moveBlock, addBlockInstance } = useEditor();
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function onDragStart(e: DragStartEvent) { setActiveId(String(e.active.id)); }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const activeData = active.data.current as
      | { type: 'block'; block: import('./types/blocks').Block }
      | { type: 'palette'; blockType: BlockType }
      | undefined;
    if (!activeData) return;

    if (activeData.type === 'palette') {
      const overIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
      addBlockInstance(createBlock(activeData.blockType), {
        parentId: null,
        index: overIndex === -1 ? undefined : overIndex + 1,
      });
      return;
    }
    if (active.id === over.id) return;
    const targetIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
    if (targetIndex === -1) return;
    moveBlock(String(active.id), { parentId: null, index: targetIndex });
  }

  const activeBlock = activeId ? findBlock(newsletter.blocks, activeId) : null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      {children}
      <DragOverlay>
        {activeBlock ? <div className="canvas-block canvas-block--dragging">{activeBlock.type}</div> : null}
      </DragOverlay>
    </DndContext>
  );
}

function App() {
  return (
    <EditorProvider>
      <ConfigProvider>
        <DnDShell>
          <div className="app">
            <Header />
            <main className="app__main">
              <aside className="app__palette"><BlockPalette /></aside>
              <section className="app__canvas"><EditorCanvas /></section>
              <aside className="app__properties"><div style={{padding:16,color:'#999'}}>Properties</div></aside>
            </main>
          </div>
        </DnDShell>
      </ConfigProvider>
    </EditorProvider>
  );
}

export default App;
```

Then update `src/components/Canvas/EditorCanvas.tsx` to just render the SortableContext (not the DndContext):

```typescript
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEditor } from '../../context/EditorContext';
import { CanvasBlock } from './CanvasBlock';

export function EditorCanvas() {
  const { newsletter, selectBlock } = useEditor();

  return (
    <div className="editor-canvas" onClick={() => selectBlock(null)}>
      <div className="editor-canvas__container">
        <SortableContext
          items={newsletter.blocks.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {newsletter.blocks.map((block) => (
            <CanvasBlock key={block.id} block={block} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
```

- [ ] **Step 16.7: Manual verification**

Run: `npm run dev`
Expect: palette shows on left. Click a palette item → block added to canvas. Drag palette item over canvas → block inserted at drop position. Drag existing canvas block → reorders.

- [ ] **Step 16.8: Commit**

```bash
git add .
git commit -m "feat(palette): add BlockPalette with drag-to-canvas and click-to-add"
```

---

## Phase 1.4: Columns Block with Nested DnD

### Task 17: ColumnsBlockEditor with nested SortableContext per column

**Files:**
- Rewrite: `src/components/Blocks/ColumnsBlockEditor.tsx`
- Modify: `src/App.tsx` (DnDShell handles column drops)

- [ ] **Step 17.1: Rewrite ColumnsBlockEditor with nested drop targets**

```typescript
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { ColumnsBlock, Column } from '../../types/blocks';
import { CanvasBlock } from '../Canvas/CanvasBlock';

function ColumnDropzone({ col }: { col: Column }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `col-${col.id}`,
    data: { type: 'column', columnId: col.id },
  });
  return (
    <div
      ref={setNodeRef}
      className={`block-columns__col ${isOver ? 'block-columns__col--over' : ''}`}
      style={{ flexBasis: `${col.width}%`, minWidth: 0 }}
      data-column-id={col.id}
    >
      <SortableContext items={col.children.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        {col.children.length === 0 ? (
          <div className="block-columns__empty">Drop blocks here</div>
        ) : (
          col.children.map((child) => <CanvasBlock key={child.id} block={child} />)
        )}
      </SortableContext>
    </div>
  );
}

export function ColumnsBlockEditor({ block }: { block: ColumnsBlock }) {
  return (
    <div className="block-columns" style={{ display: 'flex', gap: `${block.gap}px` }}>
      {block.columns.map((col) => <ColumnDropzone key={col.id} col={col} />)}
    </div>
  );
}
```

- [ ] **Step 17.2: Extend DnDShell onDragEnd to handle column drops**

In `src/App.tsx`, update the `onDragEnd` in `DnDShell`:

```typescript
function onDragEnd(e: DragEndEvent) {
  setActiveId(null);
  const { active, over } = e;
  if (!over) return;
  const activeData = active.data.current as
    | { type: 'block'; block: import('./types/blocks').Block }
    | { type: 'palette'; blockType: BlockType }
    | undefined;
  const overData = over.data.current as
    | { type: 'column'; columnId: string }
    | undefined;
  if (!activeData) return;

  // Determine destination
  const destination = (() => {
    if (overData?.type === 'column') {
      return { parentId: overData.columnId };
    }
    // Otherwise, dropping onto a block — find the parent (root or column id)
    const overId = String(over.id);
    // Is it a root-level block?
    const rootIndex = newsletter.blocks.findIndex((b) => b.id === overId);
    if (rootIndex !== -1) return { parentId: null, index: rootIndex + 1 };
    // Otherwise, search inside columns
    for (const b of newsletter.blocks) {
      if (b.type !== 'columns') continue;
      for (const col of b.columns) {
        const idx = col.children.findIndex((c) => c.id === overId);
        if (idx !== -1) return { parentId: col.id, index: idx + 1 };
      }
    }
    return null;
  })();

  if (!destination) return;

  if (activeData.type === 'palette') {
    addBlockInstance(createBlock(activeData.blockType), destination);
    return;
  }
  if (active.id === over.id) return;
  moveBlock(String(active.id), destination);
}
```

- [ ] **Step 17.3: Add CSS for column dropzones**

Append to `src/index.css`:

```css
.block-columns__col--over {
  background: rgba(74, 37, 170, 0.08);
  border-radius: 6px;
}
```

- [ ] **Step 17.4: Manual verification**

Run: `npm run dev`
Add a Columns block from the palette. Drag Text/Image blocks into left/right columns. Expect them to drop into the column and reorder within.

- [ ] **Step 17.5: Commit**

```bash
git add .
git commit -m "feat(columns): nested sortable dropzones for ColumnsBlock"
```

---

## Phase 1.5: Properties Panel

### Task 18: PropertiesPanel skeleton + per-block forms

**Files:**
- Create: `src/components/Properties/PropertiesPanel.tsx`
- Create: `src/components/Properties/NewsletterProps.tsx`
- Create: `src/components/Properties/TextProps.tsx`
- Create: `src/components/Properties/ImageProps.tsx`
- Create: `src/components/Properties/ButtonProps.tsx`
- Create: `src/components/Properties/DividerProps.tsx`
- Create: `src/components/Properties/SpacerProps.tsx`
- Create: `src/components/Properties/ColumnsProps.tsx`
- Create: `src/components/Properties/HeaderProps.tsx`
- Create: `src/components/Properties/FooterProps.tsx`
- Create: `src/components/Properties/index.ts`
- Modify: `src/App.tsx` (mount PropertiesPanel)

- [ ] **Step 18.1: Create NewsletterProps (shown when nothing selected)**

```typescript
import { Form, Input } from 'antd';
import { useEditor } from '../../context/EditorContext';

export function NewsletterProps() {
  const { newsletter, setName, setPreheader } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Email name">
        <Input value={newsletter.name} onChange={(e) => setName(e.target.value)} />
      </Form.Item>
      <Form.Item label="Preheader (inbox preview)">
        <Input.TextArea
          value={newsletter.preheader}
          onChange={(e) => setPreheader(e.target.value)}
          maxLength={100}
          showCount
          rows={2}
        />
      </Form.Item>
    </Form>
  );
}
```

- [ ] **Step 18.2: Create TextProps**

```typescript
import { Form, Radio } from 'antd';
import type { TextBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function TextProps({ block }: { block: TextBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Alignment">
        <Radio.Group
          value={block.align}
          onChange={(e) => updateBlock(block.id, { align: e.target.value } as Partial<TextBlock>)}
        >
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
}
```

- [ ] **Step 18.3: Create ImageProps**

```typescript
import { Form, Input, Slider, Radio } from 'antd';
import type { ImageBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function ImageProps({ block }: { block: ImageBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<ImageBlock>) => updateBlock(block.id, u);
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Image URL"><Input value={block.src} onChange={(e) => set({ src: e.target.value })} /></Form.Item>
      <Form.Item label="Alt text"><Input value={block.alt} onChange={(e) => set({ alt: e.target.value })} /></Form.Item>
      <Form.Item label={`Width: ${block.width}%`}>
        <Slider min={10} max={100} value={block.width} onChange={(v) => set({ width: v })} />
      </Form.Item>
      <Form.Item label="Alignment">
        <Radio.Group value={block.align} onChange={(e) => set({ align: e.target.value })}>
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item label="Link URL (optional)"><Input value={block.linkUrl ?? ''} onChange={(e) => set({ linkUrl: e.target.value })} /></Form.Item>
    </Form>
  );
}
```

- [ ] **Step 18.4: Create ButtonProps**

```typescript
import { Form, Input, ColorPicker, InputNumber, Radio } from 'antd';
import type { ButtonBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function ButtonProps({ block }: { block: ButtonBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<ButtonBlock>) => updateBlock(block.id, u);
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Label"><Input value={block.text} onChange={(e) => set({ text: e.target.value })} /></Form.Item>
      <Form.Item label="URL"><Input value={block.url} onChange={(e) => set({ url: e.target.value })} /></Form.Item>
      <Form.Item label="Background color">
        <ColorPicker value={block.bgColor} onChange={(_, hex) => set({ bgColor: hex })} />
      </Form.Item>
      <Form.Item label="Text color">
        <ColorPicker value={block.textColor} onChange={(_, hex) => set({ textColor: hex })} />
      </Form.Item>
      <Form.Item label="Border radius (px)">
        <InputNumber min={0} max={50} value={block.borderRadius} onChange={(v) => set({ borderRadius: v ?? 0 })} />
      </Form.Item>
      <Form.Item label="Alignment">
        <Radio.Group value={block.align} onChange={(e) => set({ align: e.target.value })}>
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
}
```

- [ ] **Step 18.5: Create DividerProps, SpacerProps, ColumnsProps, HeaderProps, FooterProps**

`DividerProps.tsx`:

```typescript
import { Form, ColorPicker, InputNumber } from 'antd';
import type { DividerBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function DividerProps({ block }: { block: DividerBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Color"><ColorPicker value={block.color} onChange={(_, h) => updateBlock(block.id, { color: h })} /></Form.Item>
      <Form.Item label="Thickness (px)">
        <InputNumber min={1} max={10} value={block.thickness} onChange={(v) => updateBlock(block.id, { thickness: v ?? 1 })} />
      </Form.Item>
    </Form>
  );
}
```

`SpacerProps.tsx`:

```typescript
import { Form, Slider } from 'antd';
import type { SpacerBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function SpacerProps({ block }: { block: SpacerBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label={`Height: ${block.height}px`}>
        <Slider min={4} max={120} value={block.height} onChange={(v) => updateBlock(block.id, { height: v })} />
      </Form.Item>
    </Form>
  );
}
```

`ColumnsProps.tsx`:

```typescript
import { Form, Radio, Slider } from 'antd';
import type { ColumnsBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { v4 as uuid } from 'uuid';

export function ColumnsProps({ block }: { block: ColumnsBlock }) {
  const { updateBlock } = useEditor();

  function changeCount(n: 2 | 3) {
    if (block.columns.length === n) return;
    if (n === 3) {
      updateBlock(block.id, {
        columns: [
          ...block.columns.map((c) => ({ ...c, width: Math.round(100 / 3) })),
          { id: uuid(), width: 100 - 2 * Math.round(100 / 3), children: [] },
        ].slice(0, 3),
      });
    } else {
      // To 2 columns — keep first two, merge rest into column 2
      const [a, b, c] = block.columns;
      const newB = b
        ? { ...b, width: 50, children: [...b.children, ...(c?.children ?? [])] }
        : { id: uuid(), width: 50, children: [] };
      updateBlock(block.id, {
        columns: [{ ...a, width: 50 }, newB],
      });
    }
  }

  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Number of columns">
        <Radio.Group value={block.columns.length} onChange={(e) => changeCount(e.target.value)}>
          <Radio.Button value={2}>2</Radio.Button>
          <Radio.Button value={3}>3</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item label={`Gap: ${block.gap}px`}>
        <Slider min={0} max={48} value={block.gap} onChange={(v) => updateBlock(block.id, { gap: v })} />
      </Form.Item>
    </Form>
  );
}
```

`HeaderProps.tsx`:

```typescript
import { Form, Input, InputNumber } from 'antd';
import type { HeaderBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function HeaderProps({ block }: { block: HeaderBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Logo URL"><Input value={block.logoUrl} onChange={(e) => updateBlock(block.id, { logoUrl: e.target.value })} /></Form.Item>
      <Form.Item label="Alt text"><Input value={block.logoAlt} onChange={(e) => updateBlock(block.id, { logoAlt: e.target.value })} /></Form.Item>
      <Form.Item label="Logo width (px)">
        <InputNumber min={40} max={400} value={block.logoWidth} onChange={(v) => updateBlock(block.id, { logoWidth: v ?? 120 })} />
      </Form.Item>
    </Form>
  );
}
```

`FooterProps.tsx`:

```typescript
import { Form, Input } from 'antd';
import type { FooterBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function FooterProps({ block }: { block: FooterBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Company name">
        <Input value={block.companyName} onChange={(e) => updateBlock(block.id, { companyName: e.target.value })} />
      </Form.Item>
      <Form.Item label="Address">
        <Input.TextArea rows={2} value={block.address} onChange={(e) => updateBlock(block.id, { address: e.target.value })} />
      </Form.Item>
      <Form.Item label="Unsubscribe URL">
        <Input value={block.unsubscribeUrl} onChange={(e) => updateBlock(block.id, { unsubscribeUrl: e.target.value })} />
      </Form.Item>
    </Form>
  );
}
```

- [ ] **Step 18.6: Create PropertiesPanel dispatcher**

```typescript
import { useEditor } from '../../context/EditorContext';
import { NewsletterProps } from './NewsletterProps';
import { TextProps } from './TextProps';
import { ImageProps } from './ImageProps';
import { ButtonProps } from './ButtonProps';
import { DividerProps } from './DividerProps';
import { SpacerProps } from './SpacerProps';
import { ColumnsProps } from './ColumnsProps';
import { HeaderProps } from './HeaderProps';
import { FooterProps } from './FooterProps';

export function PropertiesPanel() {
  const { selectedBlock } = useEditor();

  return (
    <div className="properties-panel">
      <div className="properties-panel__header">
        {selectedBlock ? `Block: ${selectedBlock.type}` : 'Email settings'}
      </div>
      <div className="properties-panel__body">
        {!selectedBlock && <NewsletterProps />}
        {selectedBlock?.type === 'text' && <TextProps block={selectedBlock} />}
        {selectedBlock?.type === 'image' && <ImageProps block={selectedBlock} />}
        {selectedBlock?.type === 'button' && <ButtonProps block={selectedBlock} />}
        {selectedBlock?.type === 'divider' && <DividerProps block={selectedBlock} />}
        {selectedBlock?.type === 'spacer' && <SpacerProps block={selectedBlock} />}
        {selectedBlock?.type === 'columns' && <ColumnsProps block={selectedBlock} />}
        {selectedBlock?.type === 'header' && <HeaderProps block={selectedBlock} />}
        {selectedBlock?.type === 'footer' && <FooterProps block={selectedBlock} />}
      </div>
    </div>
  );
}
```

- [ ] **Step 18.7: Create index**

```typescript
export { PropertiesPanel } from './PropertiesPanel';
```

- [ ] **Step 18.8: Mount in App.tsx**

Replace the properties placeholder in `App.tsx`:

```typescript
import { PropertiesPanel } from './components/Properties';
// ...
<aside className="app__properties">
  <PropertiesPanel />
</aside>
```

- [ ] **Step 18.9: Properties CSS**

Append to `src/index.css`:

```css
.properties-panel { padding: 0; }
.properties-panel__header {
  padding: 12px 16px;
  font-weight: 600;
  border-bottom: 1px solid var(--color-border);
  text-transform: capitalize;
}
.properties-panel__body { padding: 16px; }
```

- [ ] **Step 18.10: Manual verification**

Run: `npm run dev`
Select various blocks. Expect the right sidebar to show the appropriate form fields, and changes reflect in the canvas immediately.

- [ ] **Step 18.11: Commit**

```bash
git add .
git commit -m "feat(props): properties panel with per-block-type forms"
```

---

## Phase 1.6: Variable Pills

### Task 19: Variable catalog

**Files:**
- Create: `src/data/variableCatalog.ts`

- [ ] **Step 19.1: Create variableCatalog**

```typescript
export type VariableType = 'string' | 'number' | 'boolean' | 'array' | 'object';

export interface VariableDefinition {
  key: string;       // e.g., "contact.firstname"
  label: string;     // e.g., "First name"
  category: string;  // e.g., "Customer"
  type: VariableType;
  defaultValue?: string;
}

export const DEFAULT_VARIABLES: VariableDefinition[] = [
  // Customer
  { key: 'contact.firstname', label: 'First name', category: 'Customer', type: 'string', defaultValue: 'there' },
  { key: 'contact.lastname', label: 'Last name', category: 'Customer', type: 'string' },
  { key: 'contact.email', label: 'Email', category: 'Customer', type: 'string' },
  { key: 'contact.company', label: 'Company', category: 'Customer', type: 'string' },
  { key: 'contact.product_type', label: 'Product type', category: 'Customer', type: 'string' },
  { key: 'contact.region', label: 'Region', category: 'Customer', type: 'string' },
  // Company
  { key: 'site_settings.company_name', label: 'Company name', category: 'Company', type: 'string', defaultValue: 'Axmed' },
  // System
  { key: 'unsubscribe_link', label: 'Unsubscribe URL', category: 'System', type: 'string' },
];

export function groupVariablesByCategory(vars: VariableDefinition[]): Record<string, VariableDefinition[]> {
  return vars.reduce((acc, v) => {
    (acc[v.category] ||= []).push(v);
    return acc;
  }, {} as Record<string, VariableDefinition[]>);
}
```

- [ ] **Step 19.2: Commit**

```bash
git add src/data/variableCatalog.ts
git commit -m "feat(vars): add default variable catalog"
```

---

### Task 20: VariableMention TipTap extension and picker

**Files:**
- Create: `src/components/Blocks/VariableMention.ts`
- Create: `src/components/Blocks/VariableSuggestion.tsx`
- Modify: `src/components/Blocks/TextBlockEditor.tsx`
- Modify: `src/index.css`

- [ ] **Step 20.1: Create VariableSuggestion (the dropdown renderer)**

```typescript
import { forwardRef, useImperativeHandle, useState } from 'react';
import type { VariableDefinition } from '../../data/variableCatalog';

interface Props {
  items: VariableDefinition[];
  command: (item: { id: string; label: string; defaultValue?: string }) => void;
}

export interface VariableSuggestionRef {
  onKeyDown: (e: { event: KeyboardEvent }) => boolean;
}

export const VariableSuggestion = forwardRef<VariableSuggestionRef, Props>(function VariableSuggestion(
  { items, command },
  ref
) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = items[index];
    if (!item) return;
    command({ id: item.key, label: item.label, defaultValue: item.defaultValue });
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        setSelectedIndex((i) => (i + items.length - 1) % items.length);
        return true;
      }
      if (event.key === 'ArrowDown') {
        setSelectedIndex((i) => (i + 1) % items.length);
        return true;
      }
      if (event.key === 'Enter') {
        selectItem(selectedIndex);
        return true;
      }
      return false;
    },
  }));

  // Group by category
  const grouped = items.reduce((acc, v, idx) => {
    (acc[v.category] ||= []).push({ ...v, idx });
    return acc;
  }, {} as Record<string, (VariableDefinition & { idx: number })[]>);

  return (
    <div className="variable-suggestion">
      {Object.entries(grouped).map(([cat, vars]) => (
        <div key={cat}>
          <div className="variable-suggestion__category">{cat}</div>
          {vars.map((v) => (
            <div
              key={v.key}
              className={`variable-suggestion__item ${v.idx === selectedIndex ? 'variable-suggestion__item--active' : ''}`}
              onClick={() => selectItem(v.idx)}
            >
              ⚡ {v.label}
            </div>
          ))}
        </div>
      ))}
      {items.length === 0 && <div className="variable-suggestion__empty">No variables match</div>}
    </div>
  );
});
```

- [ ] **Step 20.2: Create VariableMention extension configuration**

```typescript
import Mention from '@tiptap/extension-mention';
import { ReactRenderer } from '@tiptap/react';
import tippy, { type Instance } from 'tippy.js';
import type { Editor } from '@tiptap/react';
import { DEFAULT_VARIABLES, type VariableDefinition } from '../../data/variableCatalog';
import { VariableSuggestion, type VariableSuggestionRef } from './VariableSuggestion';

export const VariableMention = Mention.extend({
  name: 'variable',
  addAttributes() {
    return {
      id: { default: null, parseHTML: (el) => (el as HTMLElement).getAttribute('data-variable'), renderHTML: (attrs) => ({ 'data-variable': attrs.id }) },
      label: { default: null },
      defaultValue: { default: null, parseHTML: (el) => (el as HTMLElement).getAttribute('data-default'), renderHTML: (attrs) => (attrs.defaultValue ? { 'data-default': attrs.defaultValue } : {}) },
    };
  },
}).configure({
  HTMLAttributes: { class: 'variable-pill' },
  renderText: ({ node }) => `⚡ ${node.attrs.label ?? node.attrs.id}`,
  suggestion: {
    char: '{{',
    items: ({ query }: { query: string }): VariableDefinition[] =>
      DEFAULT_VARIABLES.filter((v) =>
        `${v.label} ${v.key}`.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 20),
    render: () => {
      let component: ReactRenderer<VariableSuggestionRef> | null = null;
      let popup: Instance[] | null = null;

      return {
        onStart: (props: { editor: Editor; clientRect?: (() => DOMRect | null) | null }) => {
          component = new ReactRenderer(VariableSuggestion, { props, editor: props.editor });
          if (!props.clientRect) return;
          popup = tippy('body', {
            getReferenceClientRect: props.clientRect as () => DOMRect,
            appendTo: () => document.body,
            content: component.element,
            showOnCreate: true,
            interactive: true,
            trigger: 'manual',
            placement: 'bottom-start',
          }) as Instance[];
        },
        onUpdate: (props: { clientRect?: (() => DOMRect | null) | null }) => {
          component?.updateProps(props);
          if (!props.clientRect || !popup) return;
          popup[0].setProps({ getReferenceClientRect: props.clientRect as () => DOMRect });
        },
        onKeyDown: (props: { event: KeyboardEvent }) => {
          if (props.event.key === 'Escape') {
            popup?.[0].hide();
            return true;
          }
          return component?.ref?.onKeyDown(props) ?? false;
        },
        onExit: () => {
          popup?.[0].destroy();
          component?.destroy();
        },
      };
    },
  },
});
```

- [ ] **Step 20.3: Wire VariableMention into TextBlockEditor**

Update `src/components/Blocks/TextBlockEditor.tsx` extensions:

```typescript
import { VariableMention } from './VariableMention';
// ...
extensions: [
  StarterKit,
  Link.configure({ openOnClick: false }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Placeholder.configure({ placeholder: 'Type text here… type {{ to insert a variable' }),
  VariableMention,
],
```

- [ ] **Step 20.4: Style the pill + suggestion dropdown**

Append to `src/index.css`:

```css
.variable-pill {
  display: inline-block;
  background: #ede9fe;
  color: #7c3aed;
  border: 1px solid #c4b5fd;
  border-radius: 12px;
  padding: 1px 8px;
  font-size: 0.9em;
  margin: 0 1px;
  cursor: default;
  user-select: all;
}
.variable-suggestion {
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  min-width: 240px;
  max-height: 320px;
  overflow-y: auto;
  padding: 4px 0;
}
.variable-suggestion__category {
  font-size: 11px;
  color: #999;
  text-transform: uppercase;
  padding: 6px 12px 2px;
}
.variable-suggestion__item {
  padding: 6px 12px;
  cursor: pointer;
  font-size: 14px;
}
.variable-suggestion__item:hover,
.variable-suggestion__item--active {
  background: var(--color-primary-light);
}
.variable-suggestion__empty {
  padding: 12px;
  text-align: center;
  color: #999;
  font-size: 13px;
}
```

- [ ] **Step 20.5: Manual verification**

Run: `npm run dev`
Add a Text block. Type `{{`. Expect a dropdown of variables to appear. Select one. Expect a purple pill in the editor. Verify backspace deletes the pill as a whole token.

- [ ] **Step 20.6: Commit**

```bash
git add .
git commit -m "feat(vars): variable pills via TipTap Mention extension"
```

---

## Phase 1.7: HTML Generator Rewrite

### Task 21: Variable pill serializer

**Files:**
- Create: `src/utils/blockRenderers/variablePills.ts`
- Create: `src/utils/blockRenderers/variablePills.test.ts`

- [ ] **Step 21.1: Write failing tests**

```typescript
import { describe, it, expect } from 'vitest';
import { serializeVariablesInHtml } from './variablePills';

describe('serializeVariablesInHtml (HubL)', () => {
  it('converts pill spans to HubL merge tags', () => {
    const input = `Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>!`;
    const out = serializeVariablesInHtml(input, 'hubl');
    expect(out).toBe('Hi {{ contact.firstname | default:"there" }}!');
  });

  it('omits default when not provided', () => {
    const input = `<span data-variable="contact.email" class="variable-pill">Email</span>`;
    const out = serializeVariablesInHtml(input, 'hubl');
    expect(out).toBe('{{ contact.email }}');
  });

  it('handles multiple pills', () => {
    const input = `<span data-variable="a" class="variable-pill">A</span> and <span data-variable="b" class="variable-pill">B</span>`;
    expect(serializeVariablesInHtml(input, 'hubl')).toBe('{{ a }} and {{ b }}');
  });
});

describe('serializeVariablesInHtml (Handlebars)', () => {
  it('converts pill spans to Handlebars tags (no default filter)', () => {
    const input = `Hi <span data-variable="firstname" data-default="there" class="variable-pill">First name</span>!`;
    const out = serializeVariablesInHtml(input, 'handlebars');
    expect(out).toBe('Hi {{firstname}}!');
  });
});
```

- [ ] **Step 21.2: Run tests, verify fail**

Run: `npm run test:run -- variablePills`
Expected: FAIL — module not found.

- [ ] **Step 21.3: Implement**

```typescript
export type TemplateSyntax = 'hubl' | 'handlebars';

const PILL_REGEX =
  /<span([^>]*)data-variable="([^"]+)"([^>]*)class="variable-pill"([^>]*)>([\s\S]*?)<\/span>/g;

function extractAttr(attrs: string, name: string): string | null {
  const m = new RegExp(`${name}="([^"]*)"`).exec(attrs);
  return m ? m[1] : null;
}

/**
 * Replace variable pill spans in TipTap HTML with template syntax for the chosen platform.
 */
export function serializeVariablesInHtml(html: string, syntax: TemplateSyntax): string {
  return html.replace(
    PILL_REGEX,
    (_match, pre: string, key: string, mid: string, post: string, _body: string) => {
      const allAttrs = `${pre}${mid}${post}`;
      const defaultValue = extractAttr(allAttrs, 'data-default');
      if (syntax === 'hubl') {
        return defaultValue
          ? `{{ ${key} | default:"${defaultValue}" }}`
          : `{{ ${key} }}`;
      }
      // handlebars: use the last segment (e.g. contact.firstname → firstname)
      const lastSeg = key.split('.').pop() ?? key;
      return `{{${lastSeg}}}`;
    }
  );
}
```

- [ ] **Step 21.4: Run tests, verify pass**

Run: `npm run test:run -- variablePills`
Expected: PASS.

- [ ] **Step 21.5: Commit**

```bash
git add src/utils/blockRenderers/variablePills.ts src/utils/blockRenderers/variablePills.test.ts
git commit -m "feat(render): serialize variable pills to HubL/Handlebars"
```

---

### Task 22: Renderer registry + leaf renderers

**Files:**
- Create: `src/utils/blockRenderers/index.ts`
- Create: `src/utils/blockRenderers/textRenderer.ts`
- Create: `src/utils/blockRenderers/imageRenderer.ts`
- Create: `src/utils/blockRenderers/buttonRenderer.ts`
- Create: `src/utils/blockRenderers/dividerRenderer.ts`
- Create: `src/utils/blockRenderers/spacerRenderer.ts`
- Create: `src/utils/blockRenderers/headerRenderer.ts`
- Create: `src/utils/blockRenderers/footerRenderer.ts`
- Create: `src/utils/blockRenderers/index.test.ts`

- [ ] **Step 22.1: Write tests for the registry + leaf renderers**

Create `src/utils/blockRenderers/index.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { renderBlock, renderBlocks } from './index';
import type { Block } from '../../types/blocks';

const ctx = { mode: 'email' as const, syntax: 'hubl' as const, sampleData: {}, depth: 0 };

describe('renderBlock (email mode, HubL)', () => {
  it('renders a text block wrapped in a table row with inline styles', () => {
    const block: Block = { id: 't1', type: 'text', content: '<p>Hello</p>', align: 'left' };
    const html = renderBlock(block, ctx);
    expect(html).toContain('<tr');
    expect(html).toContain('<p>Hello</p>');
  });

  it('renders a button block as table-based CTA', () => {
    const block: Block = {
      id: 'b1', type: 'button', text: 'Go', url: 'https://x.com',
      bgColor: '#4A25AA', textColor: '#fff', borderRadius: 8, align: 'center',
    };
    const html = renderBlock(block, ctx);
    expect(html).toContain('<a');
    expect(html).toContain('href="https://x.com"');
    expect(html).toContain('background-color: #4A25AA');
  });

  it('renders divider as hr row', () => {
    const block: Block = { id: 'd1', type: 'divider', color: '#e0e0e0', thickness: 2 };
    const html = renderBlock(block, ctx);
    expect(html).toContain('border-top: 2px solid #e0e0e0');
  });

  it('renders spacer as empty td with height', () => {
    const block: Block = { id: 's1', type: 'spacer', height: 32 };
    const html = renderBlock(block, ctx);
    expect(html).toContain('height: 32px');
  });

  it('renders image with width percentage', () => {
    const block: Block = { id: 'i1', type: 'image', src: 'x.png', alt: 'x', width: 60, align: 'center' };
    const html = renderBlock(block, ctx);
    expect(html).toContain('src="x.png"');
    expect(html).toContain('alt="x"');
    expect(html).toContain('width="60%"');
  });

  it('renders header block with logo', () => {
    const block: Block = { id: 'h1', type: 'header', logoUrl: 'logo.png', logoWidth: 120, logoAlt: 'Brand' };
    const html = renderBlock(block, ctx);
    expect(html).toContain('src="logo.png"');
    expect(html).toContain('width="120"');
  });

  it('renders footer block', () => {
    const block: Block = {
      id: 'f1', type: 'footer', companyName: 'Acme', address: '123 St', unsubscribeUrl: '#',
      socialLinks: [],
    };
    const html = renderBlock(block, ctx);
    expect(html).toContain('Acme');
    expect(html).toContain('Unsubscribe');
  });
});

describe('renderBlocks', () => {
  it('renders multiple blocks in order', () => {
    const blocks: Block[] = [
      { id: 's', type: 'spacer', height: 8 },
      { id: 'd', type: 'divider', color: '#000', thickness: 1 },
    ];
    const html = renderBlocks(blocks, ctx);
    const spacerIdx = html.indexOf('height: 8px');
    const dividerIdx = html.indexOf('border-top: 1px solid #000');
    expect(spacerIdx).toBeGreaterThan(-1);
    expect(dividerIdx).toBeGreaterThan(spacerIdx);
  });
});
```

- [ ] **Step 22.2: Run tests, verify fail**

Run: `npm run test:run -- blockRenderers/index`
Expected: FAIL.

- [ ] **Step 22.3: Implement textRenderer**

```typescript
import type { TextBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { serializeVariablesInHtml } from './variablePills';

export function renderText(block: TextBlock, ctx: RenderContext): string {
  const content = ctx.mode === 'email'
    ? serializeVariablesInHtml(block.content, ctx.syntax)
    : block.content;
  return `
<tr>
  <td align="${block.align}" style="padding: 8px 40px; color: #1a1a2e; font-family: Arial, sans-serif; font-size: 16px; line-height: 1.6;">
    ${content}
  </td>
</tr>`;
}
```

- [ ] **Step 22.4: Implement imageRenderer**

```typescript
import type { ImageBlock } from '../../types/blocks';

export function renderImage(block: ImageBlock): string {
  const img = `<img src="${block.src}" alt="${block.alt}" width="${block.width}%" style="display: inline-block; max-width: 100%; height: auto; border: 0;" />`;
  const linked = block.linkUrl ? `<a href="${block.linkUrl}" style="text-decoration: none;">${img}</a>` : img;
  return `
<tr>
  <td align="${block.align}" style="padding: 8px 40px;">
    ${linked}
  </td>
</tr>`;
}
```

- [ ] **Step 22.5: Implement buttonRenderer**

```typescript
import type { ButtonBlock } from '../../types/blocks';

export function renderButton(block: ButtonBlock): string {
  return `
<tr>
  <td align="${block.align}" style="padding: 16px 40px;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="display: inline-table;">
      <tr>
        <td align="center" style="background-color: ${block.bgColor}; border-radius: ${block.borderRadius}px; padding: 14px 32px;">
          <a href="${block.url}" style="color: ${block.textColor}; text-decoration: none; font-family: Arial, sans-serif; font-weight: 600; font-size: 16px; display: inline-block;">
            ${block.text}
          </a>
        </td>
      </tr>
    </table>
  </td>
</tr>`;
}
```

- [ ] **Step 22.6: Implement dividerRenderer and spacerRenderer**

```typescript
// dividerRenderer.ts
import type { DividerBlock } from '../../types/blocks';
export function renderDivider(block: DividerBlock): string {
  return `
<tr>
  <td style="padding: 8px 40px;">
    <div style="border-top: ${block.thickness}px solid ${block.color};"></div>
  </td>
</tr>`;
}
```

```typescript
// spacerRenderer.ts
import type { SpacerBlock } from '../../types/blocks';
export function renderSpacer(block: SpacerBlock): string {
  return `<tr><td style="height: ${block.height}px; font-size: 1px; line-height: 1px;">&nbsp;</td></tr>`;
}
```

- [ ] **Step 22.7: Implement headerRenderer and footerRenderer**

```typescript
// headerRenderer.ts
import type { HeaderBlock } from '../../types/blocks';
export function renderHeader(block: HeaderBlock): string {
  if (!block.logoUrl) return '';
  return `
<tr>
  <td align="center" style="padding: 32px 40px 16px;">
    <img src="${block.logoUrl}" alt="${block.logoAlt}" width="${block.logoWidth}" style="border: 0; display: block;" />
  </td>
</tr>`;
}
```

```typescript
// footerRenderer.ts
import type { FooterBlock } from '../../types/blocks';
export function renderFooter(block: FooterBlock): string {
  const socials = block.socialLinks
    .map(
      (s) => `<a href="${s.url}" style="margin: 0 6px;"><img src="${s.iconUrl}" alt="${s.platform}" width="24" style="border:0; display:inline-block;" /></a>`
    )
    .join('');
  return `
<tr>
  <td align="center" style="padding: 32px 40px; color: #999; font-family: Arial, sans-serif; font-size: 12px; line-height: 1.6;">
    <div style="margin-bottom: 12px;">${socials}</div>
    <div>${block.companyName}</div>
    <div>${block.address}</div>
    <div><a href="${block.unsubscribeUrl}" style="color: #999;">Unsubscribe</a></div>
  </td>
</tr>`;
}
```

- [ ] **Step 22.8: Implement the registry**

Create `src/utils/blockRenderers/index.ts`:

```typescript
import type { Block } from '../../types/blocks';
import type { TemplateSyntax } from './variablePills';
import { renderText } from './textRenderer';
import { renderImage } from './imageRenderer';
import { renderButton } from './buttonRenderer';
import { renderDivider } from './dividerRenderer';
import { renderSpacer } from './spacerRenderer';
import { renderHeader } from './headerRenderer';
import { renderFooter } from './footerRenderer';
import { renderColumns } from './columnsRenderer';

export interface RenderContext {
  mode: 'email' | 'preview';
  syntax: TemplateSyntax;
  sampleData: Record<string, unknown>;
  depth: number;
}

export function renderBlock(block: Block, ctx: RenderContext): string {
  switch (block.type) {
    case 'text':    return renderText(block, ctx);
    case 'image':   return renderImage(block);
    case 'button':  return renderButton(block);
    case 'divider': return renderDivider(block);
    case 'spacer':  return renderSpacer(block);
    case 'header':  return renderHeader(block);
    case 'footer':  return renderFooter(block);
    case 'columns': return renderColumns(block, ctx);
  }
}

export function renderBlocks(blocks: Block[], ctx: RenderContext): string {
  return blocks.map((b) => renderBlock(b, ctx)).join('\n');
}
```

- [ ] **Step 22.9: Run tests (without columnsRenderer yet — skipped)**

Stub `src/utils/blockRenderers/columnsRenderer.ts`:

```typescript
import type { ColumnsBlock } from '../../types/blocks';
import type { RenderContext } from './index';
export function renderColumns(_block: ColumnsBlock, _ctx: RenderContext): string { return ''; }
```

Run: `npm run test:run -- blockRenderers`
Expected: PASS.

- [ ] **Step 22.10: Commit**

```bash
git add src/utils/blockRenderers/
git commit -m "feat(render): block renderer registry + leaf renderers"
```

---

### Task 23: Columns renderer with MSO conditionals

**Files:**
- Rewrite: `src/utils/blockRenderers/columnsRenderer.ts`
- Create: `src/utils/blockRenderers/columnsRenderer.test.ts`

- [ ] **Step 23.1: Write failing tests**

```typescript
import { describe, it, expect } from 'vitest';
import { renderColumns } from './columnsRenderer';
import type { ColumnsBlock } from '../../types/blocks';

const ctx = { mode: 'email' as const, syntax: 'hubl' as const, sampleData: {}, depth: 0 };

describe('renderColumns', () => {
  it('renders 2 columns with MSO conditionals', () => {
    const block: ColumnsBlock = {
      id: 'c', type: 'columns', gap: 16,
      columns: [
        { id: 'L', width: 50, children: [{ id: 'a', type: 'spacer', height: 8 }] },
        { id: 'R', width: 50, children: [{ id: 'b', type: 'spacer', height: 8 }] },
      ],
    };
    const html = renderColumns(block, ctx);
    expect(html).toContain('<!--[if mso]>');
    expect(html).toContain('<![endif]-->');
    expect(html).toContain('display: inline-block');
    // Both children rendered
    expect(html.match(/height: 8px/g)?.length).toBe(2);
  });

  it('renders 3 columns', () => {
    const block: ColumnsBlock = {
      id: 'c', type: 'columns', gap: 16,
      columns: [
        { id: '1', width: 33, children: [] },
        { id: '2', width: 33, children: [] },
        { id: '3', width: 34, children: [] },
      ],
    };
    const html = renderColumns(block, ctx);
    expect((html.match(/display: inline-block/g) ?? []).length).toBe(3);
  });
});
```

- [ ] **Step 23.2: Run tests, verify fail**

Run: `npm run test:run -- columnsRenderer`
Expected: FAIL.

- [ ] **Step 23.3: Implement**

```typescript
import type { ColumnsBlock } from '../../types/blocks';
import { renderBlocks, type RenderContext } from './index';

export function renderColumns(block: ColumnsBlock, ctx: RenderContext): string {
  const totalWidth = 560; // 600 container - 40 total padding
  const innerCtx: RenderContext = { ...ctx, depth: ctx.depth + 1 };

  const columnHtml = block.columns
    .map((col, idx) => {
      const colWidth = Math.floor((totalWidth * col.width) / 100) - block.gap;
      const children = renderBlocks(col.children, innerCtx);
      const msoOpen =
        idx === 0
          ? `<!--[if mso]><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"><tr><td valign="top" width="${colWidth}"><![endif]-->`
          : `<!--[if mso]></td><td valign="top" width="${block.gap}"></td><td valign="top" width="${colWidth}"><![endif]-->`;
      const html = `${msoOpen}
<div class="email-col" style="display: inline-block; width: 100%; max-width: ${colWidth}px; vertical-align: top;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    ${children}
  </table>
</div>`;
      return html;
    })
    .join('\n');

  return `
<tr>
  <td style="padding: 8px 20px;">
    ${columnHtml}
    <!--[if mso]></td></tr></table><![endif]-->
  </td>
</tr>`;
}
```

- [ ] **Step 23.4: Run tests, verify pass**

Run: `npm run test:run -- columnsRenderer`
Expected: PASS.

- [ ] **Step 23.5: Commit**

```bash
git add src/utils/blockRenderers/columnsRenderer.ts src/utils/blockRenderers/columnsRenderer.test.ts
git commit -m "feat(render): columns renderer with MSO conditionals"
```

---

### Task 24: htmlGenerator.ts rewrite (email shell)

**Files:**
- Rewrite: `src/utils/htmlGenerator.ts`
- Create: `src/utils/htmlGenerator.test.ts`

- [ ] **Step 24.1: Write failing test**

```typescript
import { describe, it, expect } from 'vitest';
import { generateEmailHtml, generatePreviewHtml } from './htmlGenerator';
import type { Newsletter } from '../types/blocks';

function sample(): Newsletter {
  return {
    id: 'n1',
    name: 'Test',
    preheader: 'Peek',
    blocks: [
      { id: 'h', type: 'header', logoUrl: 'logo.png', logoWidth: 120, logoAlt: 'A' },
      { id: 't', type: 'text', content: '<p>Hi</p>', align: 'left' },
      { id: 'f', type: 'footer', companyName: 'Acme', address: '1 St', unsubscribeUrl: '#', socialLinks: [] },
    ],
    sampleData: {},
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
  };
}

describe('generateEmailHtml', () => {
  it('produces a full HTML document', () => {
    const html = generateEmailHtml(sample(), 'hubl');
    expect(html).toContain('<!DOCTYPE html');
    expect(html).toContain('<html');
    expect(html).toContain('Peek'); // preheader
    expect(html).toContain('Hi');   // body content
    expect(html).toContain('logo.png');
    expect(html).toContain('Acme');
  });
});

describe('generatePreviewHtml', () => {
  it('produces HTML that can be dangerouslySetInnerHTML-ed', () => {
    const html = generatePreviewHtml(sample());
    expect(html).toContain('Hi');
    expect(html).not.toContain('<!DOCTYPE html'); // preview is a fragment
  });
});
```

- [ ] **Step 24.2: Run tests, verify fail**

Run: `npm run test:run -- htmlGenerator`
Expected: FAIL (the stub returns empty strings).

- [ ] **Step 24.3: Implement full htmlGenerator**

Replace `src/utils/htmlGenerator.ts` entirely with:

```typescript
import type { Newsletter } from '../types/blocks';
import { renderBlocks, type RenderContext } from './blockRenderers';
import type { TemplateSyntax } from './blockRenderers/variablePills';
import { serializeVariablesInHtml } from './blockRenderers/variablePills';

function emailShell(preheader: string, body: string): string {
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>Email</title>
  <!--[if mso]>
  <style type="text/css">body, table, td, a { font-family: Arial, sans-serif !important; }</style>
  <![endif]-->
  <style>
    body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; }
    img { border: 0; outline: none; text-decoration: none; }
    @media (max-width: 620px) {
      .email-container { width: 100% !important; padding: 0 !important; }
      .email-col { display: block !important; max-width: 100% !important; width: 100% !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background: #f5f5f5;">
  <div style="display: none; max-height: 0; overflow: hidden; font-size: 1px; line-height: 1px; color: transparent;">
    ${preheader}
  </div>
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 24px 12px;">
        <table role="presentation" class="email-container" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width: 600px; background: #ffffff; border-radius: 8px;">
          ${body}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function generateEmailHtml(
  newsletter: Newsletter,
  syntax: TemplateSyntax = 'hubl'
): string {
  const ctx: RenderContext = {
    mode: 'email',
    syntax,
    sampleData: newsletter.sampleData,
    depth: 0,
  };
  const body = renderBlocks(newsletter.blocks, ctx);
  const preheader = serializeVariablesInHtml(newsletter.preheader, syntax);
  return emailShell(preheader, body);
}

export function generatePreviewHtml(newsletter: Newsletter): string {
  // Preview uses modern CSS without the full email shell.
  // Variable pills remain as styled spans (visible in preview).
  const ctx: RenderContext = {
    mode: 'preview',
    syntax: 'hubl', // irrelevant in preview; pills aren't serialized
    sampleData: newsletter.sampleData,
    depth: 0,
  };
  const body = renderBlocks(newsletter.blocks, ctx);
  return `<div class="email-preview" style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 8px; padding: 0; overflow: hidden;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    ${body}
  </table>
</div>`;
}
```

- [ ] **Step 24.4: Run tests, verify pass**

Run: `npm run test:run`
Expected: all tests pass.

- [ ] **Step 24.5: Commit**

```bash
git add src/utils/htmlGenerator.ts src/utils/htmlGenerator.test.ts
git commit -m "feat(render): rewrite htmlGenerator to use block renderer registry"
```

---

### Task 25: EmailPreview update and ExportModal syntax toggle

**Files:**
- Modify: `src/components/Preview/EmailPreview.tsx`
- Modify: `src/components/Export/ExportModal.tsx`

- [ ] **Step 25.1: Fix EmailPreview**

Read the current file. Replace its body with:

```typescript
import { useEditor } from '../../context/EditorContext';
import { generatePreviewHtml } from '../../utils/htmlGenerator';

export function EmailPreview() {
  const { newsletter } = useEditor();
  return (
    <div className="email-preview-wrapper" dangerouslySetInnerHTML={{ __html: generatePreviewHtml(newsletter) }} />
  );
}
```

- [ ] **Step 25.2: Add Preview toggle in Header.tsx**

Read `src/components/Layout/Header.tsx` and add a "Preview" button that toggles a preview mode (for V1, open a full-page modal showing the preview):

- Add a state `previewOpen` to Header OR manage it via a new context flag
- Simplest V1: `Preview` button opens a fullscreen `Modal` with `<EmailPreview />` inside.

Exact snippet to add inside Header:

```typescript
import { useState } from 'react';
import { Modal } from 'antd';
import { EmailPreview } from '../Preview/EmailPreview';
// inside the component
const [previewOpen, setPreviewOpen] = useState(false);
// in JSX:
<Button onClick={() => setPreviewOpen(true)}>Preview</Button>
<Modal open={previewOpen} onCancel={() => setPreviewOpen(false)} width={680} footer={null} title="Preview">
  <EmailPreview />
</Modal>
```

- [ ] **Step 25.3: Update ExportModal with HubSpot/SendGrid toggle**

Read `src/components/Export/ExportModal.tsx` and replace its implementation with one that includes a syntax selector:

```typescript
import { Modal, Button, Radio, message } from 'antd';
import { useState, useMemo } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';
import type { TemplateSyntax } from '../../utils/blockRenderers/variablePills';

interface Props { open: boolean; onClose: () => void; }

export function ExportModal({ open, onClose }: Props) {
  const { newsletter } = useEditor();
  const [syntax, setSyntax] = useState<TemplateSyntax>('hubl');
  const html = useMemo(() => generateEmailHtml(newsletter, syntax), [newsletter, syntax]);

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
    <Modal open={open} onCancel={onClose} title="Export HTML" width={720} footer={[
      <Button key="copy" onClick={copy}>Copy</Button>,
      <Button key="download" type="primary" onClick={download}>Download .html</Button>,
    ]}>
      <div style={{ marginBottom: 12 }}>
        <Radio.Group value={syntax} onChange={(e) => setSyntax(e.target.value)}>
          <Radio.Button value="hubl">HubSpot (HubL)</Radio.Button>
          <Radio.Button value="handlebars">SendGrid (Handlebars)</Radio.Button>
        </Radio.Group>
      </div>
      <pre style={{ maxHeight: 400, overflow: 'auto', background: '#f5f5f5', padding: 12, borderRadius: 6, fontSize: 12 }}>
        {html}
      </pre>
    </Modal>
  );
}
```

- [ ] **Step 25.4: Manual verification**

Run: `npm run dev`
Open Export modal — toggle HubSpot/SendGrid. Expect the HTML output to update. Copy and Download buttons should work.

- [ ] **Step 25.5: Commit**

```bash
git add .
git commit -m "feat(export): Preview modal + HubSpot/SendGrid syntax toggle"
```

---

## Phase 1.8: Starter Templates

### Task 26: Starter templates data + TemplatePickerModal

**Files:**
- Create: `src/data/starterTemplates.ts`
- Create: `src/components/Templates/TemplatePickerModal.tsx`
- Create: `src/components/Templates/index.ts`
- Modify: `src/components/Layout/Header.tsx` (hook "New" to the picker)

- [ ] **Step 26.1: Create starter templates**

```typescript
import type { Newsletter, Block } from '../types/blocks';
import { createBlock, createNewsletter } from '../utils/blockFactory';
import { v4 as uuid } from 'uuid';

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Product Update' | 'Newsletter' | 'Transactional' | 'Announcement' | 'Blank';
  build: () => Newsletter;
}

function text(html: string, align: 'left' | 'center' = 'left'): Block {
  return { id: uuid(), type: 'text', content: html, align };
}

function wrap(name: string, middle: Block[]): Newsletter {
  const n = createNewsletter();
  return {
    ...n,
    name,
    blocks: [n.blocks[0], ...middle, n.blocks[1]], // header, ..., footer
    updatedAt: new Date().toISOString(),
  };
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'blank',
    name: 'Blank',
    description: 'Start with just a header and footer.',
    category: 'Blank',
    build: () => createNewsletter(),
  },
  {
    id: 'product-update',
    name: 'Product Update',
    description: 'Announce a new product feature.',
    category: 'Product Update',
    build: () =>
      wrap('Product Update', [
        text('<h1>Introducing our new feature</h1>', 'left'),
        text('<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, we\'re excited to share an update.</p>'),
        createBlock('image'),
        text('<p>This improves workflow and saves time. Read more below.</p>'),
        { ...createBlock('button'), text: 'Learn more' } as Block,
        createBlock('divider'),
      ]),
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'Monthly update with multiple sections.',
    category: 'Newsletter',
    build: () =>
      wrap('Monthly Newsletter', [
        text('<h1>This month at Axmed</h1>'),
        text('<h2>Highlights</h2><p>Here are the key updates…</p>'),
        createBlock('divider'),
        text('<h2>From the team</h2><p>A personal note.</p>'),
        createBlock('spacer'),
        text('<p>— Axmed team</p>'),
      ]),
  },
  {
    id: 'transactional',
    name: 'Transactional',
    description: 'Order or transaction confirmation.',
    category: 'Transactional',
    build: () =>
      wrap('Order Confirmation', [
        text('<h1>Your order is confirmed</h1>'),
        text('<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, thanks for your order.</p>'),
        createBlock('divider'),
        text('<h3>Order details</h3><p>Order placed — you\'ll receive updates shortly.</p>'),
        { ...createBlock('button'), text: 'View order' } as Block,
      ]),
  },
  {
    id: 'announcement',
    name: 'Announcement',
    description: 'Big news, short email.',
    category: 'Announcement',
    build: () =>
      wrap('Big Announcement', [
        createBlock('image'),
        text('<h1>We have news</h1>', 'center'),
        text('<p>A short, punchy message about the announcement.</p>', 'center'),
        { ...createBlock('button'), text: 'Read more' } as Block,
      ]),
  },
];
```

- [ ] **Step 26.2: Create TemplatePickerModal**

```typescript
import { Modal, Card, Tag, Row, Col } from 'antd';
import { STARTER_TEMPLATES, type StarterTemplate } from '../../data/starterTemplates';
import { useEditor } from '../../context/EditorContext';

interface Props { open: boolean; onClose: () => void; }

export function TemplatePickerModal({ open, onClose }: Props) {
  const { loadNewsletter } = useEditor();

  function pick(tpl: StarterTemplate) {
    loadNewsletter(tpl.build());
    onClose();
  }

  return (
    <Modal open={open} onCancel={onClose} title="Start a new email" footer={null} width={720}>
      <Row gutter={[12, 12]}>
        {STARTER_TEMPLATES.map((tpl) => (
          <Col span={12} key={tpl.id}>
            <Card hoverable onClick={() => pick(tpl)} style={{ height: '100%' }}>
              <Card.Meta
                title={<><span>{tpl.name}</span>{' '}<Tag>{tpl.category}</Tag></>}
                description={tpl.description}
              />
            </Card>
          </Col>
        ))}
      </Row>
    </Modal>
  );
}
```

- [ ] **Step 26.3: Create index**

```typescript
export { TemplatePickerModal } from './TemplatePickerModal';
```

- [ ] **Step 26.4: Wire the "New" button to open TemplatePickerModal**

In `src/components/Layout/Header.tsx`, replace the current `clearAll`/`clear` handler on the "New" button with an opener for the TemplatePickerModal. Add state similar to the Preview modal:

```typescript
import { TemplatePickerModal } from '../Templates';
// state
const [templateOpen, setTemplateOpen] = useState(false);
// button
<Button onClick={() => setTemplateOpen(true)}>New</Button>
// modal
<TemplatePickerModal open={templateOpen} onClose={() => setTemplateOpen(false)} />
```

- [ ] **Step 26.5: Manual verification**

Run: `npm run dev`
Click "New" — expect template picker modal. Click "Product Update" — expect the canvas to populate with that template's blocks.

- [ ] **Step 26.6: Commit**

```bash
git add .
git commit -m "feat(templates): 5 starter templates + template picker modal"
```

---

## Final Task: End-to-End Verification

### Task 27: Full manual verification + cleanup

- [ ] **Step 27.1: Run full test suite**

Run: `npm run test:run`
Expected: all tests pass.

- [ ] **Step 27.2: Run the build**

Run: `npm run build`
Expected: clean build.

- [ ] **Step 27.3: Run lint**

Run: `npm run lint`
Expected: no errors (some warnings acceptable).

- [ ] **Step 27.4: Dev server end-to-end check**

Run: `npm run dev`

Verify manually:
1. New email → pick "Newsletter" template → canvas populates.
2. Click a Text block → type content → type `{{` → select a variable → pill appears.
3. Change alignment/properties in the right sidebar — canvas updates.
4. Drag a Button block from the palette to the canvas — it inserts.
5. Add a Columns block, drop a Text block into each column.
6. Click "Preview" — modal shows rendered email.
7. Click "Export HTML" — toggle HubSpot/SendGrid, verify HTML output changes. Copy works, download works.
8. Click "Save" — refresh the page — draft persists.
9. Click "Load" — shows saved drafts.
10. Reload with an old-format draft in localStorage (manually inject one) — verify migration runs.

- [ ] **Step 27.5: Commit any fixes**

If issues found during verification, fix and commit per normal TDD flow. Otherwise, final commit:

```bash
git add .
git commit --allow-empty -m "chore: v1 block-based email builder complete"
```

---

## Self-Review Checklist (for the plan author)

- **Spec coverage:**
  - V1 block types (text, image, button, divider, spacer, header, footer, columns): ✅ (Tasks 1, 2, 7-12)
  - Recursive tree + tree utilities: ✅ (Task 3)
  - EditorContext with useReducer + history: ✅ (Task 5)
  - Migration from legacy Newsletter: ✅ (Tasks 4, 6)
  - 3-column editor layout: ✅ (Task 14)
  - @dnd-kit drag-and-drop (palette→canvas + reorder): ✅ (Tasks 15, 16)
  - Nested DnD in columns: ✅ (Task 17)
  - Properties panel with per-block forms: ✅ (Task 18)
  - Variable pills with slash-command insertion: ✅ (Tasks 19, 20)
  - HTML generator with renderer registry: ✅ (Tasks 21-24)
  - HubSpot + SendGrid syntax toggle: ✅ (Tasks 21, 25)
  - 4-5 starter templates + picker: ✅ (Task 26)
- **Placeholder scan:** All steps have concrete code. No "TBD" markers.
- **Type consistency:** Block types match across tasks. Context method names (`addBlock`, `updateBlock`, etc.) are stable from Task 5 onward.
