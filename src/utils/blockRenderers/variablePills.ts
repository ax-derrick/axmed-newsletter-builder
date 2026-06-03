export type TemplateSyntax = 'hubl' | 'handlebars' | 'mailchimp';

const MAILCHIMP_MERGE_TAGS: Record<string, string> = {
  'contact.firstname': 'FNAME',
  'contact.lastname': 'LNAME',
  'contact.email': 'EMAIL',
  'contact.company': 'COMPANY',
  'contact.phone': 'PHONE',
  'contact.product_type': 'PRODUCT_TYPE',
  'contact.region': 'REGION',
  'unsubscribe_link': 'UNSUB',
};

export function toMailchimpMergeTag(key: string): string {
  if (key in MAILCHIMP_MERGE_TAGS) return MAILCHIMP_MERGE_TAGS[key];
  const last = key.split('.').pop() ?? key;
  return last.toUpperCase().replace(/[^A-Z0-9]/g, '_');
}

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
    if (syntax === 'mailchimp') {
      return `*|${toMailchimpMergeTag(key)}|*`;
    }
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
 * HubSpot-native tokens that HubL understands directly without needing
 * personalization_token(). These must pass through as bare {{ X }}.
 * Source: https://developers.hubspot.com/docs/cms/hubl/variables
 */
const HUBSPOT_NATIVE_TOKENS = new Set([
  'unsubscribe_link',
  'hs_content_name',
  'email_body_padding',
  'email_body_background_color',
  'email_subscription_section',
  'hubspot_unsubscribe_section',
  'hubspot_subscription_section',
  'hubspot_view_as_webpage_link',
  'hs_manage_preferences_link',
  'hs_unsubscribe_link',
  'language_switcher',
  'standard_header_includes',
  'standard_footer_includes',
  'content.subject',
  'content.from_name',
  'content.reply_to',
  'content.absolute_url',
  'content.physical_mailing_address',
  'content.created',
  'content.publish_date',
]);

function isHubSpotNativeNamespace(key: string): boolean {
  if (HUBSPOT_NATIVE_TOKENS.has(key)) return true;
  // Namespaces HubL resolves directly
  return (
    key.startsWith('site_settings.') ||
    key.startsWith('hs_') ||
    key.startsWith('content.') ||
    key.startsWith('module.') ||
    key.startsWith('request_') ||
    key.startsWith('local_dt')
  );
}

/**
 * Rewrite HubL variable tokens to personalization_token() syntax.
 * - HubSpot-native tokens (unsubscribe_link, site_settings.*, hs_*, content.*, module.*)
 *   pass through unchanged (but switch `|default:"x"` → `|default("x")` for HubL compliance)
 * - All other tokens → personalization_token("key", "default")
 * - {% %} block tags → pass through unchanged
 */
export function toHubSpotTokens(html: string): string {
  return html.replace(
    /\{\{\s*([^}|\s]+)(?:\s*\|\s*default\s*:\s*"([^"]*)")?\s*\}\}/g,
    (_match, key: string, def?: string) => {
      if (isHubSpotNativeNamespace(key)) {
        return def ? `{{ ${key}|default("${def}") }}` : `{{ ${key} }}`;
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
