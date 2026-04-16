export type TemplateSyntax = 'hubl' | 'handlebars';

// Match <span ...> pills regardless of attribute order, as long as the span has
// BOTH class="variable-pill" somewhere AND data-variable="..." somewhere.
const PILL_REGEX = /<span\b([^>]*?\bclass="[^"]*\bvariable-pill\b[^"]*"[^>]*?)>([\s\S]*?)<\/span>/g;

function extractDataVariable(attrs: string): string | null {
  const m = /data-variable="([^"]+)"/.exec(attrs);
  return m ? m[1] : null;
}

function extractAttr(attrs: string, name: string): string | null {
  const m = new RegExp(`${name}="([^"]*)"`).exec(attrs);
  return m ? m[1] : null;
}

/**
 * Replace variable pill spans in TipTap HTML with template syntax for the chosen platform.
 */
export function serializeVariablesInHtml(html: string, syntax: TemplateSyntax): string {
  return html.replace(PILL_REGEX, (match, attrs: string) => {
    const key = extractDataVariable(attrs);
    if (!key) return match;
    const defaultValue = extractAttr(attrs, 'data-default');
    if (syntax === 'hubl') {
      return defaultValue ? `{{ ${key} | default:"${defaultValue}" }}` : `{{ ${key} }}`;
    }
    const lastSeg = key.split('.').pop() ?? key;
    return `{{${lastSeg}}}`;
  });
}

function resolvePath(path: string, data: Record<string, unknown>): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, data);
}

/**
 * Replace variable pill spans with their resolved values from sampleData (preview mode).
 * Falls back to the pill's data-default, then to a dim placeholder showing the key.
 */
export function resolveVariablesInHtml(html: string, data: Record<string, unknown>): string {
  return html.replace(PILL_REGEX, (match, attrs: string) => {
    const key = extractDataVariable(attrs);
    if (!key) return match;
    const defaultValue = extractAttr(attrs, 'data-default');
    const resolved = resolvePath(key, data);
    if (resolved !== undefined && resolved !== null && resolved !== '') {
      return String(resolved);
    }
    if (defaultValue) return defaultValue;
    return `<span style="background:#fef3c7;color:#92400e;padding:0 4px;border-radius:3px;font-size:0.9em;" title="No sample value for ${key}">${key}</span>`;
  });
}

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

/**
 * Resolve raw HubL/Handlebars-style tags in a plain string (e.g. footer companyName
 * containing "{{ site_settings.company_name }}") against sampleData for preview mode.
 * Supports both `{{ key }}` and `{{ key | default:"fallback" }}` forms.
 */
export function resolveTemplateString(text: string, data: Record<string, unknown>): string {
  return text.replace(/\{\{\s*([^}|\s]+)(?:\s*\|\s*default\s*:\s*"([^"]*)")?\s*\}\}/g, (_m, key: string, def?: string) => {
    const resolved = resolvePath(key, data);
    if (resolved !== undefined && resolved !== null && resolved !== '') return String(resolved);
    if (def) return def;
    return '';
  });
}
