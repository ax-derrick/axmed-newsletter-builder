export type PreviewColorScheme = 'light' | 'dark';

const DARK_THEME_PATTERN =
  /\s*<style data-preview-dark-theme>[\s\S]*?<\/style>/g;

const DARK_PREVIEW_THEME = `
  <style data-preview-dark-theme>
    html { color-scheme: dark; }
    body,
    body > table {
      background: #1a1a2e !important;
    }
    .email-container {
      background-color: #1e1e2e !important;
    }
    .email-container td {
      color: #d0d5dd !important;
    }
    .email-container h1,
    .email-container h2,
    .email-container h3 {
      color: #f8fafc !important;
    }
    .email-container p,
    .email-container li {
      color: #d0d5dd !important;
    }
    .email-container a:not(.email-cta) {
      color: #8b9cff !important;
    }
    .email-container .email-divider,
    .email-container td,
    .email-container th {
      border-color: #45455f !important;
    }
    .email-container th {
      background-color: #29293d !important;
      color: #f8fafc !important;
    }
    .email-container .email-logo-surface {
      background-color: #f8fafc !important;
      border-radius: 8px !important;
      padding: 12px 16px !important;
    }
  </style>`;

export function preparePreviewHtml(
  html: string,
  colorScheme: PreviewColorScheme,
): string {
  if (colorScheme === 'light') return html;

  const withoutExistingTheme = html.replace(DARK_THEME_PATTERN, '');
  return withoutExistingTheme.includes('</head>')
    ? withoutExistingTheme.replace('</head>', `${DARK_PREVIEW_THEME}\n</head>`)
    : `${DARK_PREVIEW_THEME}${withoutExistingTheme}`;
}
