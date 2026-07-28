# Dark Preview Contrast Design

## Problem

The preview’s dark-mode path removes light backgrounds from generated email
HTML, but the exported HTML no longer contains dark-mode CSS. Text and other
foreground colors therefore remain tuned for a light surface and become
illegible on the dark preview canvas.

Exported emails intentionally force a light color scheme and must remain
unchanged.

## Design

Move color-scheme preparation into a pure preview transformation that accepts
generated email HTML and a requested preview scheme.

- Light preview returns the generated light-only email unchanged.
- Dark preview injects a final, preview-only style block immediately before
  `</head>`.
- The dark stylesheet sets the body and email container surfaces, readable
  default text, heading, paragraph, list, link, divider, and table colors.
- CTA backgrounds and CTA text colors remain controlled by their block
  configuration.
- Images are not recolored. The header logo area receives a light surface in
  dark preview so dark brand assets remain legible without destructive image
  filters.
- Inline author-defined backgrounds remain intact. The preview stylesheet uses
  scoped overrides only for standard email surfaces and renderer hooks.

The iframe component will call this transformation before writing its document.
The existing regex that expects an exported `prefers-color-scheme` block and
the broad white-background replacement will be removed.

## Testing

Unit tests will exercise the pure transformation against representative email
HTML and verify:

- light mode does not inject dark-preview styles;
- dark mode injects the palette and changes the canvas surface;
- headings, paragraphs, lists, links, dividers, and table text receive readable
  colors;
- button-specific colors are not overridden;
- the logo region receives a contrasting surface;
- repeated transformations do not duplicate the injected stylesheet.

The full test suite and production build must pass.

## Scope

This change affects only the in-app preview. It does not enable dark-mode email
exports or attempt to emulate provider-specific automatic color inversion.
