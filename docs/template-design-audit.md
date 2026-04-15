# Template Design Audit

Scope: compare the 3 full HTML reference templates in `src/data/sampleTemplates/` (01, 02, 03) against the builder output produced by `src/utils/blockRenderers/*` and `src/utils/htmlGenerator.ts`, plus the starters in `src/data/starterTemplates.ts`.

Note: `04-commercial-digest.html` and `05-tender-opportunity.html` are NOT full HTML — they are comment-only stubs (notes) describing intended structure. Only 01, 02, 03 contain usable reference markup.

---

## Section 1 — Design tokens observed in the HTML reference templates

All observations reference the "Klera" reference templates (01/02/03).

### Primary brand / accent color
- Button fill: `#1e40ff` (blue) — 01 line 375, 02 line 270, 03 line 372. Consistent across all three reference HTMLs.
- Note: this conflicts with `05-tender-opportunity.html` stub comment which calls out `#392AB0` (Axmed logo purple) and with the starter templates' `#4A25AA` (Axmed purple).

### Secondary / accent background colors
- Light neutral surface: `#f9f9fb` (pre-header "view in browser" strip) — 01:292, 02:168, 03:225.
- Footer / card surface: `#f5f5f7` — 02:337, 03:337, 03:285.
- Pale purple callout surface: `#ece9ff` — 03:424 (the "hit reply" callout card).
- Hero background (template 02 only): image-based purple hero via `OptIn_Hero.png` — 02:221.

### Page / body background
- `#ffffff` body — 01:280, 02:156, 03:213.
- 8px white border around the pre-header strip acting as container inset — 01:289, 02:165, 03:222.

### Text colors
- Heading / dark text: `#040b22` — 01:358 (H1), 01:296 (pre-header), 03:292 (H1), 03:321/355 (H2).
- Body / secondary text: `#4a4f5f` — 01:365, 02:259, 03:299, 03:344, and footer links.
- Heading on image hero: `#ffffff` — 02:229.
- Divider hairline: `#d9d9d9` — 03:311, 03:345.

### Font family
- `'Inter','Helvetica'` everywhere (plus Google Fonts link for Inter) — consistent across 01, 02, 03.

### Font sizes
- Preheader body: 14px / 400 — 01:296.
- H1 large (template 01): **44px** / 600 / letter-spacing `-1px` / line-height 1.2 — 01:358.
- H1 standard (templates 02, 03): **32px** / 600 / letter-spacing `-1px` / line-height 1.2 — 02:229, 03:292.
- H2: **24px** / 600 / letter-spacing `-1px` / line-height 1.2 — 03:321, 03:355. Mobile drops to 20px.
- Subtitle-ish "label" headings (col cards in 01 mobile): 17px / 600 — 01:221.
- Body paragraph: **16px** / weight **300** / line-height 1.2–1.3 — 01:365 (1.3), 02:259 (1.2), 03:299 (1.2).
- Footer text: 14px / 400 / line-height 1.6 — 02:344, 03:480.
- List items: 16px / 300 — 03:325.

### Button style
- Background: `#1e40ff` • Text: `#ffffff` • Font: Inter 16px / 400 • Padding: `5px 24px` (with a 32px line-height inside) = ~42px tall • **Border-radius: 32px (pill)** via `arcsize="77%"` on VML and 32px CSS — 01:380, 02:275, 03:377.
- No border. Alignment varies: center on 01/02, **left** on 03 (terms CTA).

### Container max-width
- All three: `width="700"` / `max-width: 700px` — 01:289, 02:165, 03:222. Mobile breakpoint at 720px.

### Section padding (content area)
- Outer container: 8px white border.
- Pre-header bar: `padding: 10px` (mobile `10px`).
- Logo row: `padding: 24px 0 32px` vertical — 01:320, 02:196, 03:253.
- Hero heading block (01): 8px top, 30px bottom; inner H1 has 32px lr padding.
- Card inner (03 row-3): `padding: 40px 32px 32px` — 03:288.
- Narrow card side-gutter via transparent 16px border + 60px col padding — 03:278 ("border-left: 16px solid transparent; … padding-left: 60px").
- Footer card: `padding: 44px 10px` top/bottom, border-radius `24px 24px 0 0` — 02:337, 03:473.
- Section spacer row: `height: 80px` desktop, `24px` mobile — 02:324, 03:460.

### Dividers
- Hairline: `1px solid #d9d9d9` — 03:311, 03:345.
- Vertical padding around divider: `24px` top and bottom — 03:307.

### Corner radius
- Pre-header strip: `border-radius: 8px` — 01:292.
- Card panels: `border-radius: 24px` — 03:285, 03:424.
- Footer card: `border-radius: 24px 24px 0 0` — 02:337, 03:473.
- Buttons: pill (~32px) — see above.

---

## Section 2 — Design tokens the builder currently emits

Refs: `src/utils/blockRenderers/*.ts`, `src/utils/blockFactory.ts`, `src/utils/htmlGenerator.ts`.

| Token | Builder value | Source |
|---|---|---|
| Container max-width | **600px** | `htmlGenerator.ts:45` |
| Body background | `#f5f5f5` | `htmlGenerator.ts:38,42` |
| Card background | `#ffffff` | `htmlGenerator.ts:45` |
| Card radius | `8px` | `htmlGenerator.ts:45` |
| Font family | `Inter, Arial, sans-serif` | multiple renderers |
| Text color (body) | `#1a1a2e` | `textRenderer.ts:11` |
| Text font size | 16px / line-height 1.6 | `textRenderer.ts:11` |
| Text padding | `8px 40px` | `textRenderer.ts:11` |
| Image padding | `8px 40px` | `imageRenderer.ts:8` |
| Divider padding | `8px 40px` | `dividerRenderer.ts:5` |
| Divider default | `1px` `#e0e0e0` | `blockFactory.ts:51` |
| Spacer default height | 24px | `blockFactory.ts:53` |
| Button bg | `#4A25AA` (Axmed purple) | `blockFactory.ts:45` |
| Button text | `#ffffff` | `blockFactory.ts:46` |
| Button border-radius | **8px** | `blockFactory.ts:47` |
| Button padding | `14px 32px` | `buttonRenderer.ts:9` |
| Button font | Inter 16px **600** | `buttonRenderer.ts:10` |
| Button wrapper padding | `16px 40px` | `buttonRenderer.ts:6` |
| Header logo padding | `32px 40px 16px` | `headerRenderer.ts:6` |
| Header logo default width | 120px | `blockFactory.ts:59` |
| Footer padding | `32px 40px 24px` + `1px solid #e8e8e8` top border | `footerRenderer.ts:31` |
| Footer text color | `#4a4f5f` | `footerRenderer.ts:31,42` |
| Footer text sizes | 14 / 12 | `footerRenderer.ts:42-43` |
| Smart table header bg | `#4A25AA` (factory) — starter overrides to `#F5F3FB` | `blockFactory.ts:130`, `starterTemplates.ts:211` |
| Smart table header text | `#ffffff` (factory) or `#4A25AA` (starter) | same |
| Smart table cell border | `1px solid #eee` | `smartTableRenderer.ts:16` |
| Columns wrapper padding | `8px 20px` | `columnsRenderer.ts:28` |
| Heading responsive sizes | H1 24, H2 20, H3 18 (mobile) | `htmlGenerator.ts:32-34` |

No dedicated renderer enforces H1/H2/H3 desktop sizes, letter-spacing, or weight — those only appear if the user (or a starter) inlines them in the text block's HTML.

---

## Section 3 — Inconsistencies

### A. Builder vs HTML references

| # | Token | HTML refs | Builder | Recommended fix |
|---|---|---|---|---|
| 1 | **Container width** | 700px | 600px (`htmlGenerator.ts:45`) | Change to `700px` (or add config) to match references. Update mobile breakpoint from 620 to 720. |
| 2 | **Primary button color** | `#1e40ff` blue | `#4A25AA` purple (`blockFactory.ts:45`) | Pick one brand direction. Reference stub 05 says `#392AB0` (Axmed logo purple) — HTMLs use blue. Recommend aligning refs + factory on the Axmed purple `#4A25AA` (brand system), and treat the "Klera blue" as legacy demo color. Decision needed. |
| 3 | **Button border-radius** | 32px pill | 8px rounded | Change factory default to `32` (pill) OR expose a style preset. |
| 4 | **Button font weight** | 400 | 600 (`buttonRenderer.ts:10`) | Change renderer to weight 400 to match references. |
| 5 | **Button padding** | `5px 24px` with 32px line-height | `14px 32px` (no explicit line-height) | Match refs: `padding: 5px 24px` + `line-height: 32px` so pill proportions look right. |
| 6 | **Body text color** | `#4a4f5f` (secondary copy) / `#040b22` (headings) | `#1a1a2e` (`textRenderer.ts:11`) | Use `#040b22` for default text in renderer; provide `#4a4f5f` as secondary preset. |
| 7 | **Body text weight** | 300 | default (400) | Refs use light weight body — consider 400 default but offer 300 via starter HTML. (Cautious: 300 weight can render thin on Outlook.) |
| 8 | **Body line-height** | 1.2–1.3 | 1.6 (`textRenderer.ts:11`) | Lower default to ~1.3–1.4 to match references. |
| 9 | **Horizontal padding inside card** | 32px (card) or up to 60px (inset card) | 40px | Align on 32px as the canonical gutter. |
| 10 | **Card radius** | 24px (content cards), 8px (preheader), 24/24/0/0 (footer) | flat 8px (email container) | Introduce a card/section block with `24px` radius. No equivalent today. |
| 11 | **Footer background** | `#f5f5f7` light-grey card with `24px 24px 0 0` radius | plain — only a `1px #e8e8e8` top border | Update `footerRenderer` to wrap content in a `#f5f5f7` card with top radius. |
| 12 | **Header logo width** | 70px (refs), **122px in stub 05** | 120px default | References use a noticeably smaller logo (70px). Accept discrepancy as spec: Axmed brand uses 120–122px; Klera refs use 70. Lock on Axmed convention (120) but make sure starters that want the refs' look override it. |
| 13 | **Header padding** | `24px 0 32px` (centered, narrow) | `32px 40px 16px` (left) | References center the logo with symmetrical vertical padding. Align header renderer to center by default or respect a prop. |
| 14 | **Divider color** | `#d9d9d9` | `#e0e0e0` | Match on `#d9d9d9`. |
| 15 | **Divider padding** | 24px top/bottom | 8px top/bottom | Increase default or expose margin control. |
| 16 | **H1 defaults** | 32px/600/-1px lsp/1.2 lh (44px on hero variant) | no renderer-enforced defaults | Add baseline H1/H2/H3 styles in `htmlGenerator.ts` `<style>` block or text renderer (font-family Inter, letter-spacing `-1px`, weight 600). |
| 17 | **Mobile H1/H2** | H1 32 → 32 (02/03) or 44 → 32 (01); H2 24 → 20 | H1 → 24, H2 → 20 (`htmlGenerator.ts:32-33`) | Bump mobile H1 to 32 (currently 24 is too small). |
| 18 | **Pre-header "view in browser" strip** | Present as `#f9f9fb` pill with `border-radius:8px` | Not generated | Add to header block (optional) or a new "browser view" block. |
| 19 | **Smart table header colors** | No direct ref (stubs only); purple palette implied | Factory: `#4A25AA` bg / white text; starter override `#F5F3FB` / `#4A25AA` | Pick one default. Starter's soft bg + purple text reads better and matches the "subtle card" aesthetic of the references. Change factory default. |
| 20 | **Column gap** | 16–60px depending on template | factory default 16; starter uses 48 | Acceptable range, no fix. |

### B. Inconsistencies within the HTML refs themselves

- **H1 size**: template 01 uses `44px`; templates 02 and 03 use `32px`. (01:358 vs 02:229, 03:292.)
- **H1 alignment**: 01 center (body copy also center), 03 left. 02 center on hero image.
- **H1 color**: 02 uses white `#ffffff` over a hero image; 01/03 use `#040b22` on white.
- **Button alignment**: 01 + 02 center; 03 left-aligned (terms CTA).
- **Card radius**: 03 uses 24px for its content card; 01 uses flat layout (no inner card).
- **Intro body alignment**: 01 centers body copy; 02 left; 03 left.
- **Hero treatment**: 02 has a full-width `OptIn_Hero.png` background with white heading; 01 and 03 do not.
- **Mobile padding recipes**: each template ships its own bespoke `@media` overrides (01 is by far the most complex, 02 simplest). No shared partial.
- **Pre-header visual**: identical across 01/02/03 (`#f9f9fb` with 8px radius and white 8px border).
- **Footer**: 02 and 03 have an identical footer block with `#f5f5f7` card, rounded top, and "Logo_Large.png" hero image; template 01 has no footer in the provided excerpt (may be truncated — only 3 sections rendered).
- **Referenced brand color drift**: refs use `#1e40ff`; stub 05 comment claims Axmed logo is `#392AB0`; starters use `#4A25AA`. Three different "primary" values floating around the project.

### C. Issues in the starter templates (also section 4)

- Starter `commercial-digest` uses colors outside the Klera palette (`#4A25AA`, `#101828`, `#1D2939`, `#344054`, `#98A2B3`, `#667085`, `#F5F3FB`, `#EF4444`, `#F79009`, `#12B76A`) — these look like an Untitled UI / Axmed internal palette, not the Klera references.
- `feedback-survey` starter inlines the 44px H1 and 17px labels from template 01 verbatim — but the button it creates still has the factory purple `#4A25AA` / 8px radius, not the `#1e40ff` pill.

---

## Section 4 — Starter templates review

File: `src/data/starterTemplates.ts` (10 starters).

**Content realism**
- `blank`, `product-update`, `newsletter`, `transactional`, `announcement` use generic lorem-ish copy ("This improves workflow and saves time", "A personal note", "A short, punchy message"). Placeholder-grade.
- `feedback-survey`, `confirm-subscription`, `terms-update` have polished, realistic copy lifted from the Klera HTML refs.
- `tender-opportunity`, `commercial-digest` use realistic Axmed-specific domain content and variable pills (`supplier.name`, `tender.skuCount`, `digest.orders`). Best-in-class.

**Variety**
- Heights: short (announcement ~4 blocks) to long (feedback-survey ~12 blocks, commercial-digest ~9 blocks + smart-table). Good spread.
- Layouts: only `feedback-survey` uses `twoCols`; only `commercial-digest` uses `smart-table`. No starter uses `conditional`. No starter demonstrates an image hero (like template 02).
- Purposes: marketing (announcement), lifecycle (confirm-subscription, terms-update), feedback (survey), transactional (tender, order confirm), digest (commercial). Reasonable coverage.

**Structural consistency**
- All starters wrap blocks inside `wrap(name, middle)` which injects header + footer — good consistency.
- Inline style usage is uneven:
  - Polished starters inline `font-size`, `font-weight`, `letter-spacing`, `color` on every text block (reproducing ref styling).
  - Early starters (`product-update`, `newsletter`, `transactional`, `announcement`) use bare `<h1>` / `<h2>` with no inline styles, so they fall back to browser defaults (rendered via the renderer's 16px/1.6 shell only).
- Result: visual inconsistency between polished and early starters — same builder output can produce two different design languages depending on which starter is picked.
- Button styling relies on factory defaults (`#4A25AA`, 8px radius). None of the starters override `bgColor`/`borderRadius` to match the Klera pill look.

---

## Section 5 — Recommendations (prioritized)

### P1 — Align core design tokens so any output matches the reference aesthetic
1. **Pick one brand primary.** Decide between `#4A25AA` (current Axmed purple, used by starters & factory) and `#1e40ff` (Klera blue in refs). Recommendation: stay on `#4A25AA`. Update references mentally as "style reference, not color reference" and update `buttonRenderer`/factory docs. `blockFactory.ts:45`, `blockFactory.ts:130`.
2. **Button = pill.** Change `createBlock('button').borderRadius` default from `8` → `32`. Change `buttonRenderer.ts:10` font-weight from `600` → `400`. Change padding from `14px 32px` → `padding: 5px 24px; line-height: 32px;`.
3. **Container width 700px.** Update `htmlGenerator.ts:45` `width="600"`/`max-width: 600px` → 700. Update mobile breakpoint `:max-width: 620px` → `720px` in `htmlGenerator.ts:27`.
4. **Default text color + line-height.** In `textRenderer.ts:11` change `color: #1a1a2e` → `#040b22` and `line-height: 1.6` → `1.4`.
5. **Heading defaults in the shell.** Add to the `<style>` in `htmlGenerator.ts`: `h1,h2,h3 { font-family: Inter, Helvetica, Arial, sans-serif; color: #040b22; letter-spacing: -1px; font-weight: 600; line-height: 1.2; margin: 0; }` and explicit desktop sizes (H1 32, H2 24, H3 18). Update mobile overrides to H1 32 / H2 20 / H3 18.
6. **Footer as a card.** In `footerRenderer.ts` replace the `border-top: 1px solid #e8e8e8` strip with a `#f5f5f7` background and `border-radius: 24px 24px 0 0`. Increase vertical padding to `44px 40px`.
7. **Divider color.** `blockFactory.ts:51`: `#e0e0e0` → `#d9d9d9`. Consider bumping default renderer padding from `8px 40px` to `24px 40px` (`dividerRenderer.ts:5`).

### P2 — Fill missing block types & options to cover the reference layouts
8. **Add a "card/section" container block** with configurable bg color + `border-radius` (defaults `#f5f5f7`, 24px). This is how 03's content area and callout are built.
9. **Add pre-header "View in browser" block or a header prop** that renders the `#f9f9fb` pill at the top.
10. **Add hero-image heading variant** (image background + centered white heading) to match template 02.
11. **Smart table defaults.** Change `blockFactory.ts:130` `headerBg` from `#4A25AA` → `#F5F3FB` and `headerText` → `#4A25AA` (matches the commercial-digest starter and reads closer to the ref card aesthetic). Cell border `#eee` → `#d9d9d9` in `smartTableRenderer.ts:16`.
12. **Header renderer alignment.** Make `headerRenderer.ts` accept an `align` prop (default center) and reduce horizontal padding to 0 so it matches refs (small centered logo).

### P3 — Starter template content polish
13. **Rewrite the "early" starters** (`product-update`, `newsletter`, `transactional`, `announcement`) with realistic, on-brand copy the way `feedback-survey`/`confirm-subscription`/`terms-update` do.
14. **Consistent heading styles via helper.** Introduce a `heading(level, text, opts)` helper in `starterTemplates.ts` that inlines the reference tokens (32px / 600 / -1px / `#040b22`). Replace ad-hoc inline-styled `text('<h1 style="...">…</h1>')` calls so every starter uses the same scale.
15. **Button overrides in polished starters.** Where a starter explicitly mimics the Klera refs, pass `bgColor`/`borderRadius` overrides if the team decides to ship that exact pill look; otherwise update factory as per P1.
16. **Normalize commercial-digest palette.** Either embrace the Untitled UI palette as an Axmed system and document it, or re-color the digest to match `#040b22`/`#4a4f5f`/`#4A25AA` system.
17. **Demo coverage.** Add one starter that uses a `conditional` block (e.g., "Order Confirmation with optional shipping CTA") so users see all block types represented in starters.

---

### Appendix — files reviewed

- `src/data/sampleTemplates/01-feedback-survey.html` (full HTML)
- `src/data/sampleTemplates/02-confirm-subscription.html` (full HTML)
- `src/data/sampleTemplates/03-terms-update.html` (full HTML)
- `src/data/sampleTemplates/04-commercial-digest.html` (notes only — 14 lines)
- `src/data/sampleTemplates/05-tender-opportunity.html` (notes only — 13 lines)
- `src/data/starterTemplates.ts`
- `src/utils/blockFactory.ts`
- `src/utils/htmlGenerator.ts`
- `src/utils/blockRenderers/{text,button,header,footer,divider,image,spacer,columns,smartTable}Renderer.ts`
