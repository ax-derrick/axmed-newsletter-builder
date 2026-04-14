# Axmed Newsletter Builder - Project Context

## Overview

The Axmed Newsletter Builder is an internal tool that empowers the business/marketing team to create HTML email newsletter templates without developer assistance. Users can build newsletters using a drag-and-drop block editor, preview them in real-time, and export email-client-ready HTML.

### Problem Statement

The business team frequently requests HTML newsletter templates from developers. This tool eliminates that dependency by providing a self-service interface where non-technical users can:

1. Paste and format their content
2. Add images and call-to-action buttons
3. Preview how the email will look
4. Export production-ready HTML for use in HubSpot, Mailchimp, or other email platforms

### Target Users

- Internal business and marketing team members only
- Non-technical users who need to create branded email content

---

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.x | UI framework |
| TypeScript | 5.6+ | Type safety |
| Vite | 7.x | Build tool and dev server |
| Ant Design | 5.21+ | UI component library |
| @dnd-kit | 6.x | Drag-and-drop functionality |
| Tiptap | 2.x | Rich text editor |
| uuid | 9.x | Unique ID generation |

### Why These Choices?

- **Vite**: Lightweight, fast builds, no SSR needed for this tool
- **Ant Design**: Consistent with existing Axmed projects, comprehensive component library
- **@dnd-kit**: Modern, accessible drag-and-drop with React 19 support
- **Tiptap**: Headless rich text editor, highly customizable, React 19 compatible

---

## Architecture

### State Management

The app uses React Context (`EditorContext`) for global state management. No external state library is needed given the app's scope.

```
EditorProvider
├── newsletter: Newsletter          // Current newsletter being edited
├── selectedBlockId: string | null  // Currently selected block
├── addBlock(type)                  // Add new block
├── updateBlock(id, updates)        // Update block properties
├── deleteBlock(id)                 // Remove block
├── moveBlock(from, to)             // Reorder blocks
├── selectBlock(id)                 // Select a block
├── setNewsletterName(name)         // Rename newsletter
├── clearAll()                      // Start fresh
└── loadNewsletter(newsletter)      // Load saved draft
```

### Data Flow

```
User Action → EditorContext → State Update → Re-render
                                    ↓
                            localStorage (drafts)
```

### Block System

Blocks are the fundamental content units. Each block has:

- `id`: Unique identifier (UUID)
- `type`: 'text' | 'image' | 'button'
- `order`: Position in the newsletter
- Type-specific properties (content, src, url, colors, etc.)

---

## Project Structure

```
src/
├── types/
│   └── blocks.ts              # TypeScript interfaces for blocks and newsletter
│
├── context/
│   └── EditorContext.tsx      # Global state management
│
├── hooks/
│   └── useLocalStorage.ts     # Draft persistence to browser storage
│
├── utils/
│   └── htmlGenerator.ts       # Converts blocks to email-safe HTML
│
├── components/
│   ├── Layout/
│   │   ├── Header.tsx         # App header with save/load/export actions
│   │   └── index.ts
│   │
│   ├── Editor/
│   │   ├── BlockEditor.tsx    # Main editor with drag-drop container
│   │   ├── BlockToolbar.tsx   # "Add Block" buttons
│   │   ├── BlockWrapper.tsx   # Draggable wrapper for each block
│   │   └── index.ts
│   │
│   ├── Blocks/
│   │   ├── TextBlock.tsx      # Rich text editor (Tiptap)
│   │   ├── ImageBlock.tsx     # Image URL input + preview
│   │   ├── ButtonBlock.tsx    # CTA button with color pickers
│   │   └── index.ts
│   │
│   ├── Preview/
│   │   ├── EmailPreview.tsx   # Live preview of the newsletter
│   │   └── index.ts
│   │
│   └── Export/
│       ├── ExportModal.tsx    # Copy/download HTML modal
│       ├── LoadDraftsModal.tsx # Load saved drafts modal
│       └── index.ts
│
├── App.tsx                    # Main app component
├── main.tsx                   # Entry point with Ant Design theme
└── index.css                  # Global styles and CSS variables
```

---

## Features

### MVP (Current Implementation)

| Feature | Description |
|---------|-------------|
| **Block Editor** | Drag-and-drop interface for adding/removing/reordering blocks |
| **Text Block** | Rich text with headings, bold, italic, lists, links, alignment |
| **Image Block** | URL input, alt text, width slider, alignment |
| **Button Block** | Text, URL, background/text color pickers, border radius, alignment |
| **Side-by-side Preview** | Live preview of how the email will render |
| **Export HTML** | Copy to clipboard or download as .html file |
| **Save Drafts** | Persist work to browser localStorage |
| **Load Drafts** | Resume editing previously saved newsletters |

### Post-MVP (Planned)

| Feature | Priority |
|---------|----------|
| 2-3 starter templates | Phase 2 |
| Divider/Spacer blocks | Phase 2 |
| Multi-column layouts | Phase 2 |
| Social media links block | Phase 2 |
| Mobile preview toggle | Phase 2 |
| Template gallery | Phase 3 |

---

## Branding

The app uses fixed Axmed branding (not customizable by users).

### Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#261C7A` | Primary purple (buttons, selections) |
| `--color-primary-light` | `#F0EEFB` | Hover states, selection highlights |
| `--color-primary-dark` | `#130E3E` | Button hover states |
| `--color-text-primary` | `#0a1929` | Main text |
| `--color-text-secondary` | `#595959` | Secondary text |
| `--color-bg-primary` | `#fff` | Card backgrounds |
| `--color-bg-secondary` | `#f5f5f5` | Editor background |
| `--color-border` | `#f0f0f0` | Borders |

### Typography

- **Font**: Figtree (Google Fonts)
- **Fallbacks**: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif

---

## Key Components Deep Dive

### EditorContext.tsx

The central state manager. Provides:

- Newsletter state (name, blocks, timestamps)
- Block CRUD operations
- Selection state for highlighting active block

**Important**: The `updateBlock` function uses type assertions to maintain TypeScript's discriminated union types when spreading partial updates.

### BlockEditor.tsx

Uses `@dnd-kit` for drag-and-drop:

- `DndContext`: Provides drag-and-drop context
- `SortableContext`: Manages sortable items
- `useSensors`: Configures pointer and keyboard sensors

### TextBlock.tsx

Uses Tiptap editor with extensions:

- `StarterKit`: Basic formatting (bold, italic, lists)
- `TextAlign`: Paragraph/heading alignment
- `Link`: Hyperlink support

### htmlGenerator.ts

Converts blocks to email-safe HTML:

- Uses inline styles (email clients don't support external CSS)
- Includes email client resets and fixes
- Wraps content in table-based layout for Outlook compatibility
- Sanitizes content for cross-client rendering

---

## Data Persistence

### localStorage Schema

```typescript
// Key: 'axmed-newsletter-drafts'
{
  [newsletterId: string]: {
    id: string;
    name: string;
    blocks: Block[];
    createdAt: string;  // ISO timestamp
    updatedAt: string;  // ISO timestamp
  }
}
```

### Limitations

- Browser-only storage (no cloud sync)
- Data lost if browser storage is cleared
- No collaboration features

---

## Email HTML Output

The generated HTML is optimized for email clients:

### Compatibility Features

- **DOCTYPE**: HTML5 with email-safe structure
- **MSO conditionals**: Outlook-specific fixes
- **Table-based layout**: Maximum compatibility
- **Inline styles**: No external CSS dependencies
- **iOS link fix**: Prevents auto-styling of dates/addresses
- **Reset styles**: Normalizes rendering across clients

### Tested Clients

The HTML should work with:
- Gmail (web & mobile)
- Outlook (desktop & web)
- Apple Mail
- Yahoo Mail
- HubSpot
- Mailchimp

---

## Development

### Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npx tsc --noEmit
```

### Environment

- No environment variables required
- No backend dependencies
- Works entirely in the browser

---

## Design Decisions

### Why No Backend?

- Simplicity: No server to maintain
- Privacy: Content never leaves the user's browser
- Speed: Instant saves, no network latency
- Scope: MVP doesn't require collaboration or cloud storage

### Why Block-Based?

- Familiar pattern (similar to Notion, email builders)
- Constrains users to email-safe patterns
- Easier to generate consistent HTML output
- Prevents complex layouts that break in email clients

### Why Fixed Branding?

- All newsletters are Axmed communications
- Consistency across all email templates
- Reduces user decisions (faster content creation)
- Ensures brand compliance

---

## Known Limitations

1. **No undo/redo**: Users must be careful with deletions
2. **No image upload**: Images must be hosted elsewhere (URL only)
3. **No mobile editing**: Optimized for desktop use
4. **Single user**: No real-time collaboration
5. **Browser storage only**: Drafts don't sync across devices

---

## Future Considerations

### If User Accounts Are Added

- Migrate localStorage to database
- Add authentication (likely SSO with existing Axmed systems)
- Enable draft sharing between team members

### If Templates Are Expanded

- Create template schema separate from newsletters
- Add template categories (announcements, updates, etc.)
- Consider template versioning

### If Advanced Blocks Are Added

- Multi-column layouts need careful email client testing
- Video embeds typically become thumbnail+link in email
- Social icons should use standard image dimensions

---

## Related Projects

- **axmed-insights-web**: Main Axmed dashboard (shares design tokens)
- Uses same Ant Design theme configuration
- Same color palette and typography

---

## Contact

For questions about this project, contact the development team or refer to the main Axmed documentation.
