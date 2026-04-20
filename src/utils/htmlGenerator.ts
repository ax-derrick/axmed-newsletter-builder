import type { Newsletter } from '../types/blocks';
import { renderBlocks, type RenderContext } from './blockRenderers';
import type { TemplateSyntax } from './blockRenderers/variablePills';
import { serializeVariablesInHtml } from './blockRenderers/variablePills';
import { DEFAULT_SAMPLE_DATA } from '../data/defaultSampleData';

function emailShell(preheader: string, body: string): string {
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>Email</title>
  <!--[if mso]>
  <style type="text/css">body, table, td, a { font-family: Arial, sans-serif !important; }</style>
  <![endif]-->
  <!--[if !mso]><!-->
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" type="text/css" />
  <!--<![endif]-->
  <style>
    body { margin: 0; padding: 0; -webkit-text-size-adjust: 100%; font-family: Inter, Helvetica, Arial, sans-serif; }
    img { border: 0; outline: none; text-decoration: none; max-width: 100%; height: auto; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: inherit !important; }
    table { border-collapse: collapse; }

    /* Heading defaults — Klera reference. mso-line-height-rule forces Outlook to honor literal line-height. */
    h1, h2, h3 { font-family: Inter, Helvetica, Arial, sans-serif; color: #040b22; letter-spacing: -1px; line-height: 1.2; margin: 0; mso-line-height-rule: exactly; }
    h1 { font-size: 32px; font-weight: 700; }
    h2 { font-size: 24px; font-weight: 700; letter-spacing: -1px; line-height: 1.25; }
    h3 { font-size: 20px; font-weight: 600; letter-spacing: -0.5px; line-height: 1.3; }
    p  { font-family: Inter, Helvetica, Arial, sans-serif; color: #040b22; font-size: 16px; line-height: 1.3; margin: 0 0 12px 0; mso-line-height-rule: exactly; }

    a { text-decoration: underline; color: #302AB0; }

    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; max-width: 100% !important; border-radius: 0 !important; }
      .email-col { display: block !important; max-width: 100% !important; width: 100% !important; }
      .email-stack td { padding-left: 20px !important; padding-right: 20px !important; }
      .email-btn a { display: block !important; width: 100% !important; box-sizing: border-box !important; }
      h1 { font-size: 24px !important; line-height: 1.2 !important; }
      h2 { font-size: 20px !important; line-height: 1.25 !important; }
      h3 { font-size: 18px !important; }
    }

    @media (prefers-color-scheme: dark) {
      body { background-color: #1a1a2e !important; }
      .email-container { background-color: #1a1a2e !important; box-shadow: none !important; border: none !important; }
      .email-container td { color: #e0e0e0 !important; }
      .email-container h1, .email-container h2, .email-container h3 { color: #ffffff !important; }
      .email-container p { color: #d0d0d0 !important; }
      .email-container a { color: #7b8aff !important; }
      .email-container .email-footer-card { background-color: #252538 !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background: #f5f5f5;">
  <div style="display: none; max-height: 0; overflow: hidden; font-size: 1px; line-height: 1px; color: transparent;">
    ${preheader}
    ${'&zwnj;&nbsp;'.repeat(80)}
  </div>
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 24px 12px;">
        <table role="presentation" class="email-container email-stack" cellspacing="0" cellpadding="0" border="0" width="600" style="width: 100%; max-width: 600px; table-layout: fixed; background: #ffffff; border-radius: 8px;">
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

function mergeDeep<T extends Record<string, unknown>>(base: T, override: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    const existing = out[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && existing && typeof existing === 'object' && !Array.isArray(existing)) {
      out[k] = mergeDeep(existing as Record<string, unknown>, v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

export function generatePreviewHtml(newsletter: Newsletter): string {
  // Merge default sample data with user sample data so the preview always has values
  // for every common variable. User data wins on conflicts.
  const mergedSample = mergeDeep(DEFAULT_SAMPLE_DATA, newsletter.sampleData ?? {});
  const ctx: RenderContext = {
    mode: 'preview',
    syntax: 'hubl',
    sampleData: mergedSample,
    depth: 0,
  };
  const body = renderBlocks(newsletter.blocks, ctx);
  return `<div class="email-preview" style="max-width: 700px; margin: 0 auto; background: #fff; border-radius: 8px; padding: 0; overflow: hidden;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    ${body}
  </table>
</div>`;
}
