export type AgentPlatform = 'hubspot' | 'sendgrid';

interface DetectedToken {
  namespace: string;
  path: string;
  defaultValue: string;
  suggestedFieldName: string;
}

interface DetectedLoop {
  dataSource: string;
  itemAlias: string;
}

/**
 * HubSpot-owned namespaces that don't need any user action — they resolve natively.
 * Anything outside these is "custom" and needs either module fields or server-side rendering.
 */
const HUBSPOT_OWNED_NAMESPACES = new Set(['contact', 'company', 'deal', 'ticket']);

const NATIVE_HUBL_TOKENS = new Set([
  'unsubscribe_link',
  'standard_header_includes',
  'standard_footer_includes',
  'hubspot_unsubscribe_section',
]);

function toSnakeCase(input: string): string {
  return input
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[.-]/g, '_')
    .toLowerCase();
}

function scanHubSpotTokens(html: string): DetectedToken[] {
  const seen = new Map<string, DetectedToken>();
  const pattern = /personalization_token\("([^"]+)",\s*"([^"]*)"\)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const key = match[1];
    const def = match[2];
    const namespace = key.includes('.') ? key.split('.')[0] : '';
    if (HUBSPOT_OWNED_NAMESPACES.has(namespace)) continue;
    if (NATIVE_HUBL_TOKENS.has(key)) continue;
    if (!seen.has(key)) {
      seen.set(key, {
        namespace,
        path: key,
        defaultValue: def,
        suggestedFieldName: toSnakeCase(key),
      });
    }
  }
  return [...seen.values()];
}

function scanSendGridTokens(html: string): DetectedToken[] {
  const seen = new Map<string, DetectedToken>();
  const pattern = /\{\{\s*([a-zA-Z_][\w.]*)\s*\}\}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html)) !== null) {
    const key = match[1];
    if (!seen.has(key)) {
      seen.set(key, {
        namespace: key.includes('.') ? key.split('.')[0] : '',
        path: key,
        defaultValue: '',
        suggestedFieldName: toSnakeCase(key),
      });
    }
  }
  return [...seen.values()];
}

function scanLoops(html: string, platform: AgentPlatform): DetectedLoop[] {
  const loops: DetectedLoop[] = [];
  if (platform === 'hubspot') {
    const pattern = /\{%\s*for\s+(\w+)\s+in\s+([\w.]+)\s*%\}/g;
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(html)) !== null) {
      loops.push({ itemAlias: m[1], dataSource: m[2] });
    }
  } else {
    const pattern = /\{\{#each\s+([\w.]+)\s*\}\}/g;
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(html)) !== null) {
      loops.push({ itemAlias: 'item', dataSource: m[1] });
    }
  }
  return loops;
}

function buildHubSpotPrompt(html: string): string {
  const tokens = scanHubSpotTokens(html);
  const loops = scanLoops(html, 'hubspot');

  const customTokensByNamespace = new Map<string, DetectedToken[]>();
  for (const t of tokens) {
    const arr = customTokensByNamespace.get(t.namespace || '_root') ?? [];
    arr.push(t);
    customTokensByNamespace.set(t.namespace || '_root', arr);
  }

  const fieldsBlock = tokens.length
    ? tokens
        .map(
          (t) =>
            `   - \`${t.suggestedFieldName}\` (text)  ← replaces \`personalization_token("${t.path}", "${t.defaultValue}")\`${t.defaultValue ? `  default: "${t.defaultValue}"` : ''}`,
        )
        .join('\n')
    : '   (none — only HubSpot-native tokens used)';

  const loopsBlock = loops.length
    ? loops
        .map(
          (l) =>
            `   - Loop over \`${l.dataSource}\` (alias \`${l.itemAlias}\`). In HubSpot, this likely needs to be a **HubDB table** or a **repeating module field group**. The HubL \`{% for %}\` syntax is already in place — you just need to make \`${l.dataSource}\` resolvable.`,
        )
        .join('\n')
    : '   (none)';

  return `I have an HTML email exported from the Axmed Newsletter Builder.
I want to deploy it as a **custom email module** in HubSpot (Marketing → Design Manager → New → Custom Module → Email type).

Please help me:

**1. Module fields to create**
Create these fields in the HubSpot custom module editor so the template resolves cleanly:
${fieldsBlock}

After creating each field, replace the corresponding \`personalization_token(...)\` call in the HTML with \`{{ module.<field_name> }}\`.

**2. Repeating sections**
${loopsBlock}

**3. Leave these unchanged (they're native HubL tokens — HubSpot resolves them automatically):**
   - \`personalization_token("contact.X", ...)\`  — HubSpot contact tokens
   - \`{{ site_settings.* }}\`  — site-wide settings
   - \`{{ unsubscribe_link }}\`  — HubSpot's built-in unsubscribe token

**4. General cleanup**
   - Verify the HTML still renders at 600px max-width
   - Check that all \`<table>\` elements have \`role="presentation"\` (accessibility)
   - Flag any remaining non-HubL syntax errors

Output the updated HTML as a single code block, followed by a checklist of HubSpot module fields to create.

---

HTML:

\`\`\`html
${html}
\`\`\`
`;
}

function buildSendGridPrompt(html: string): string {
  const tokens = scanSendGridTokens(html);
  const loops = scanLoops(html, 'sendgrid');

  const fieldsBlock = tokens.length
    ? tokens
        .map(
          (t) =>
            `   - \`${t.path}\` — passed as \`${t.path}\` in the dynamic template data JSON`,
        )
        .join('\n')
    : '   (none)';

  const loopsBlock = loops.length
    ? loops
        .map((l) => `   - \`{{#each ${l.dataSource}}}...{{/each}}\` — array of items`)
        .join('\n')
    : '   (none)';

  return `I have an HTML email exported from the Axmed Newsletter Builder.
I want to deploy it as a **SendGrid Dynamic Template** (https://mc.sendgrid.com → Email API → Dynamic Templates).

Please help me:

**1. Dynamic template data (JSON) the email expects**
When sending via SendGrid's \`/v3/mail/send\` API with a dynamic template, include these keys in \`personalizations[0].dynamic_template_data\`:
${fieldsBlock}

**2. Repeating sections**
Supply these as arrays in the template data:
${loopsBlock}

**3. General cleanup**
   - Verify the HTML still renders at 600px max-width
   - Check that all \`<table>\` elements have \`role="presentation"\`
   - Flag any Handlebars syntax that might not work in SendGrid

**4. Example**
Give me a runnable \`curl\` example calling \`POST https://api.sendgrid.com/v3/mail/send\` with this template and realistic sample data.

Output the HTML as-is (unless something is broken), followed by the example API call.

---

HTML:

\`\`\`html
${html}
\`\`\`
`;
}

export function buildAgentPrompt(html: string, platform: AgentPlatform): string {
  return platform === 'hubspot' ? buildHubSpotPrompt(html) : buildSendGridPrompt(html);
}
